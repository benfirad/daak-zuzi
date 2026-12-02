#!/usr/bin/env python3
"""Zuzi (Echo) için salt-okunur RM-OS arama.

Ev asistanının yapay zekâsı bunu `rmos_ara` aracı olarak çağırır (HA -> daak_ha_bridge :8124/rmos/ara).
Güvenlik: yalnızca okuma; PRIVATE/SECURITY/ACCOUNTING/kimlik/eğitim-göç klasörleri ve
sensitivity != normal ya da retracted olan FACTS kayıtları hiç taranmaz; şifre/token benzeri satırlar atılır.
Kullanım: daak_rmos_voice.py "<sorgu>"
"""
import json
import math
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path("~/.hermes/rm-os/RM-OS")
FACTS = ROOT / "KNOWLEDGE" / "FACTS.jsonl"
DOCS = [ROOT / "STATE.md", ROOT / "00_CORE" / "STATE.md", ROOT / "USER.md",
        ROOT / "SHARED_WITH_AI" / "CURRENT_SYSTEMS.md", ROOT / "SHARED_WITH_AI" / "READ_FIRST.md"]
DOC_DIRS = [ROOT / "DEVICES", ROOT / "PROJECTS", ROOT / "04_PROJECTS", ROOT / "VEHICLES"]
SECRET = re.compile(r"(şifre|sifre|parola|password|passwd|token|api[_ -]?key|secret|bearer|iban|kart no|private key|pin\b)", re.I)
STOP = {"ve", "ile", "bir", "bu", "şu", "ne", "nedir", "nasıl", "neler", "mi", "mı", "mu", "mü", "için",
        "hakkında", "olan", "var", "kaç", "hangi", "the", "rmos", "rm-os"}
MAX_CHARS = 1800
IPV4 = re.compile(r"\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b")
QLOG = Path("~/.hermes/logs/zuzi-rmos.log")
# Konuşma dili -> kayıtlarda geçen teknik karşılık
SYN = {"islem": ["cpu", "m1", "m3", "m5", "i9", "cip"], "bilgi": ["mac", "laptop"], "telef": ["s9", "flip"],
       "televi": ["tv", "tcl"], "isik": ["hue"], "lamba": ["hue"], "inter": ["modem", "kota"], "adres": ["#ipv4"], "kopru": ["bridge"], "yazic": ["printer"], "arab": ["vehicle", "car", "arac"],
       "sifre": [], "sunuc": ["server", "mailserver"], "posta": ["mail", "stalwart"]}


def fold(s: str) -> str:
    s = s.replace("İ", "i").replace("I", "ı").lower()
    s = s.translate(str.maketrans("ıöüşçğâî", "iouscgai"))
    return unicodedata.normalize("NFKD", s)


def terms(q: str):
    out = []
    for w in re.findall(r"[\wçğıöşüâî.-]+", q, re.I):
        f = fold(w)
        if len(f) < 2 or f in STOP:
            continue
        out.append("#ipv4" if f == "ip" else (f[:5] if len(f) > 6 else f))  # kaba Türkçe kök: ek almış kelimeleri de yakala
    return out


def _hit(y: str, t: str) -> bool:
    # kısa terimler (tv, ip, m1) kelime başında aranır; yoksa "tipi"/"activity" gibi yanlış eşleşir
    if y == "#ipv4":
        return IPV4.search(t) is not None
    if len(y) <= 3:
        return re.search(r"(?<![a-z0-9])" + re.escape(y), t) is not None
    return y in t


def score(text: str, ts):
    t = fold(text)
    return sum(1 for x in ts if any(_hit(y, t) for y in x.split("|")))


def snippet(st: str, folded: str, hits, idf, width=260) -> str:
    """Uzun kaydın sadece en nadir terimin geçtiği bölümünü ver (LLM'e gürültü gitmesin)."""
    if len(st) <= width:
        return st
    best = max(hits, key=lambda x: idf[x])
    pos = 0
    for y in best.split("|"):
        if y == "#ipv4":
            m = IPV4.search(folded)
        else:
            m = re.search(re.escape(y), folded)
        if m:
            pos = m.start()
            break
    a = max(0, pos - width // 2)
    b = min(len(st), a + width)
    return ("…" if a else "") + st[a:b] + ("…" if b < len(st) else "")


def search(q: str) -> str:
    ts = terms(q)
    if not ts:
        return "Arama için anahtar kelime yok."
    for x in list(ts):
        for k, v in SYN.items():
            if x.startswith(k):
                ts.append("|".join(v))
    need = 1 if len(ts) <= 2 else 2
    pool = []
    if FACTS.exists():
        for line in FACTS.read_text(encoding="utf-8-sig").splitlines():
            try:
                j = json.loads(line)
            except Exception:
                continue
            if j.get("sensitivity") != "normal" or j.get("status") == "retracted":
                continue
            st = j.get("statement", "")
            if SECRET.search(st):
                continue
            f = fold(st + " " + j.get("domain", ""))
            pool.append((f, j.get("effective_date") or "", j.get("id", ""), st))
    # Nadir terim daha değerli (IDF): "laptop"/"mac" her yerde geçer, "m1|cpu" geçmez
    n_all = max(len(pool), 1)
    ts = [x for x in ts if x]
    hitmap = [(row, [x for x in ts if any(_hit(y, row[0]) for y in x.split("|"))]) for row in pool]
    idf = {x: math.log((n_all + 1) / (sum(1 for _, h in hitmap if x in h) + 1)) + 0.5 for x in ts}
    facts = []
    for (f, date, fid, st), hits in hitmap:
        if len(hits) >= need:
            facts.append((round(sum(idf[x] for x in hits), 1), date, fid, snippet(st, f, hits, idf)))
    # en alakalı, sonra en yeni (eski IP/ayarlar yenisiyle geçersizleşir), sonra odaklı (kısa) kayıt
    facts.sort(key=lambda x: (x[0], x[1], -(len(x[3]) // 250), x[2]), reverse=True)

    files = [p for p in DOCS if p.exists()]
    for d in DOC_DIRS:
        if d.is_dir():
            files += sorted(d.glob("*.md"))
    docs = []
    for p in files:
        try:
            lines = p.read_text(encoding="utf-8", errors="ignore").splitlines()
        except Exception:
            continue
        for ln in lines:
            ln = ln.strip(" -*#|")
            if len(ln) < 15 or SECRET.search(ln):
                continue
            sc = score(ln, ts)
            if sc >= need:
                docs.append((sc, p.name, ln[:300]))
    docs.sort(key=lambda x: x[0], reverse=True)

    out, n = [], 0
    for _, date, fid, st in facts[:7]:
        s = f"[{fid} {date}] {st}"
        out.append(s); n += len(s)
        if n > MAX_CHARS:
            break
    for _, name, ln in docs[:8]:
        if n > MAX_CHARS:
            break
        s = f"[{name}] {ln}"
        out.append(s); n += len(s)
    if not out:
        return "RM-OS'ta bununla ilgili kayıt bulunamadı."
    return "\n".join(out)[:MAX_CHARS + 300]


if __name__ == "__main__":
    q = " ".join(sys.argv[1:])
    res = search(q)
    try:
        import datetime as dt
        with QLOG.open("a", encoding="utf-8") as f:
            f.write(f"{dt.datetime.now():%Y-%m-%d %H:%M:%S} q={q!r} -> {len(res)} karakter\n")
    except Exception:
        pass
    print(res)
