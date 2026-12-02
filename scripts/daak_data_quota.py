#!/usr/bin/env python3
"""DAAK mobil veri kota takipçisi (Flip 5 modem, 1 TB adil kullanım).

MYA-L11'den 5 dakikada bir ADB ile Flip 5'in çekirdek sayaçlarını
(/proc/net/dev, tüm rmnet_data* arayüzleri = hücresel hat, tethering + BPF offload dahil)
okur, delta biriktirir. Telefon yeniden başlarsa sayaç sıfırlanır; yeni değer delta sayılır.

Komutlar: poll | status | json | set-used <GB> (operatör uygulamasındaki değere eşitle)
"""
import datetime as dt
import json
import os
import subprocess
import sys

ADB = "~/.local/bin/adb"
SERIALS = ["PHONE_LAN_IP:5555", "TAILSCALE_IP:5555"]
STATE = "~/.hermes/state/data-quota.json"
LOG = "~/.hermes/logs/data-quota.log"
QUOTA_GB = 1000.0           # 1 TB adil kullanım (operatör 1000 GB sayar varsayımı)
CYCLE_DAY = 1               # Fatura dönemi her ayın 1'i (varsayım)
ALERTS = [50, 75, 90, 100]  # Yüzde eşikleri: Echo'dan bir kez duyurulur
ZUZI = "~/bin/daak-zuzi"
GB = 1000 ** 3              # Operatörler ondalık GB kullanır


def log(msg):
    os.makedirs(os.path.dirname(LOG), exist_ok=True)
    with open(LOG, "a") as f:
        f.write(f"{dt.datetime.now():%Y-%m-%d %H:%M:%S} {msg}\n")


def cycle_start(now):
    start = now.replace(day=CYCLE_DAY, hour=0, minute=0, second=0, microsecond=0)
    if now < start:
        m = start.month - 1 or 12
        y = start.year - (1 if start.month == 1 else 0)
        start = start.replace(year=y, month=m)
    return start


def next_cycle(start):
    y, m = (start.year + 1, 1) if start.month == 12 else (start.year, start.month + 1)
    return start.replace(year=y, month=m)


def load():
    try:
        with open(STATE) as f:
            return json.load(f)
    except Exception:
        return {}


def save(s):
    os.makedirs(os.path.dirname(STATE), exist_ok=True)
    tmp = STATE + ".tmp"
    with open(tmp, "w") as f:
        json.dump(s, f, indent=2)
    os.replace(tmp, STATE)


def read_counters():
    def online(x):
        try:
            return subprocess.run([ADB, "-s", x, "get-state"], capture_output=True, timeout=8).returncode == 0
        except Exception:
            return False
    ready = [x for x in SERIALS if online(x)]
    if not ready:
        for x in SERIALS:
            try:
                subprocess.run([ADB, "connect", x], capture_output=True, timeout=8)
            except Exception:
                pass
        ready = [x for x in SERIALS if online(x)]
    for serial in ready:
        try:
            out = subprocess.run(
                [ADB, "-s", serial, "shell", "cat /proc/net/dev; cat /proc/sys/kernel/random/boot_id"],
                capture_output=True, text=True, timeout=15,
            )
            if out.returncode != 0 or "rmnet" not in out.stdout:
                continue
            rx = tx = 0
            lines = out.stdout.strip().splitlines()
            for line in lines:
                if ":" not in line:
                    continue
                name, data = line.split(":", 1)
                if name.strip().startswith("rmnet_data"):
                    f = data.split()
                    rx += int(f[0])
                    tx += int(f[8])
            return {"rx": rx, "tx": tx, "boot_id": lines[-1].strip(), "serial": serial}
        except Exception:
            continue
    return None


def poll():
    now = dt.datetime.now()
    s = load()
    cs = cycle_start(now).isoformat()
    if s.get("cycle_start") != cs:
        if s.get("cycle_start"):
            log(f"Yeni dönem. Önceki dönem toplam {s.get('used', 0) / GB:.1f} GB")
            s.setdefault("history", {})[s["cycle_start"][:7]] = round(s.get("used", 0) / GB, 2)
        s.update(cycle_start=cs, used=0, alerted=[])
    c = read_counters()
    if not c:
        s["last_error"] = now.isoformat(timespec="seconds")
        save(s)
        return s
    total = c["rx"] + c["tx"]
    last = s.get("last")
    if last and last.get("boot_id") == c["boot_id"] and total >= last["total"]:
        delta = total - last["total"]
    elif last:
        delta = total  # telefon yeniden başladı: sayaç sıfırdan
        log(f"Sayaç sıfırlandı (reboot), yeni taban {total / GB:.2f} GB")
    else:
        delta = total  # ilk çalıştırma: açılıştan beri kullanılanı say
        log(f"İlk taban: açılıştan beri {total / GB:.2f} GB")
    s["used"] = s.get("used", 0) + delta
    s["last"] = {"total": total, "rx": c["rx"], "boot_id": c["boot_id"], "at": now.isoformat(timespec="seconds")}
    s.pop("last_error", None)
    # Günlük kayıt
    day = now.strftime("%Y-%m-%d")
    s.setdefault("daily", {})
    s["daily"][day] = s["daily"].get(day, 0) + delta
    for k in sorted(s["daily"])[:-40]:
        del s["daily"][k]
    save(s)
    check_alerts(s, now)
    return s


def summary(s, now=None):
    now = now or dt.datetime.now()
    start = dt.datetime.fromisoformat(s["cycle_start"])
    end = next_cycle(start)
    used = s.get("used", 0) / GB
    elapsed = max((now - start).total_seconds() / 86400, 0.25)
    days_total = (end - start).total_seconds() / 86400
    days_left = max((end - now).total_seconds() / 86400, 0)
    pace = used / elapsed
    projected = pace * days_total
    budget_left = max(QUOTA_GB - used, 0)
    safe_daily = budget_left / days_left if days_left > 0 else 0
    today = s.get("daily", {}).get(now.strftime("%Y-%m-%d"), 0) / GB
    return {
        "used_gb": round(used, 2), "quota_gb": QUOTA_GB, "percent": round(used / QUOTA_GB * 100, 1),
        "today_gb": round(today, 2), "pace_gb_day": round(pace, 1), "projected_gb": round(projected),
        "safe_gb_day": round(safe_daily, 1), "days_left": round(days_left, 1),
        "cycle": f"{start:%d.%m} - {end:%d.%m}", "last_poll": (s.get("last") or {}).get("at"),
        "last_error": s.get("last_error"),
    }


def check_alerts(s, now):
    info = summary(s, now)
    for th in ALERTS:
        if info["percent"] >= th and th not in s.get("alerted", []):
            if not (9 <= now.hour < 22):
                return  # gece duyuru yapma; gündüz ilk pollda yapılır
            msg = (f"Dikkat, internet kotasının yüzde {th}'i doldu. {info['used_gb']:.0f} gigabayt kullanıldı, "
                   f"günde en fazla {info['safe_gb_day']:.0f} gigabayt kullanırsak ay sonuna yeter.")
            subprocess.run([ZUZI, "say", msg], capture_output=True, timeout=30)
            s.setdefault("alerted", []).append(th)
            save(s)
            log(f"Uyarı duyuruldu: %{th}")
    # Hız uyarısı: gidişat kotayı aşıyorsa günde bir kez söyle
    if info["projected_gb"] > QUOTA_GB * 1.05 and 10 <= now.hour < 21 and s.get("pace_alert_day") != now.strftime("%Y-%m-%d") and info["used_gb"] > 50:
        msg = (f"İnternet kullanımı hızlı gidiyor. Bu gidişle ay sonunda {info['projected_gb']} gigabayt olur, "
               f"kota bin gigabayt. Günde {info['safe_gb_day']:.0f} gigabaytın altında kalmalıyız.")
        subprocess.run([ZUZI, "say", msg], capture_output=True, timeout=30)
        s["pace_alert_day"] = now.strftime("%Y-%m-%d")
        save(s)
        log("Hız uyarısı duyuruldu")


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "status"
    if cmd == "poll":
        poll()
        return
    if cmd == "set-used":
        s = poll()
        s["used"] = float(sys.argv[2]) * GB
        save(s)
        log(f"Elle eşitlendi: {sys.argv[2]} GB")
    s = load()
    if not s.get("cycle_start"):
        s = poll()
    info = summary(s)
    if cmd == "json":
        print(json.dumps(info, ensure_ascii=False))
        return
    if cmd == "speech":
        print(f"Bu ay {info['used_gb']:.0f} gigabayt kullandık, kotanın yüzde {info['percent']:.0f}'i. "
              + (f"Bugün {info['today_gb']:.1f} gigabayt. " if info['today_gb'] >= 0.1 else "")
              + f"Bu gidişle ay sonunda {info['projected_gb']} gigabayt olur; "
              f"günde {info['safe_gb_day']:.0f} gigabayta kadar rahatız.")
        return
    bar = int(min(info["percent"], 100) / 5)
    print(f"  [Kota / Adil Kullanım] : {info['used_gb']:.2f} / {QUOTA_GB:.0f} GB  (%{info['percent']})  [{'#' * bar}{'.' * (20 - bar)}]")
    print(f"  [Dönem]                : {info['cycle']}  ({info['days_left']} gün kaldı)")
    print(f"  [Bugün / Ortalama]     : {info['today_gb']:.2f} GB bugün · {info['pace_gb_day']} GB/gün ortalama")
    print(f"  [Tahmin / Güvenli]     : Ay sonu ~{info['projected_gb']} GB · güvenli limit {info['safe_gb_day']} GB/gün")
    print(f"  [Son okuma]            : {info['last_poll']}" + (f"  (UYARI: son deneme başarısız {info['last_error']})" if info['last_error'] else ""))


if __name__ == "__main__":
    main()
