#!/usr/bin/env python3
"""Minimal local HTTP bridge for Home Assistant -> daak-hue / daak-tv + Mistral OpenAI-compat sanitizer."""

import datetime as dt
import json
import os
import re
import subprocess
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HUE = "~/bin/daak-hue"
TV = "~/bin/daak-tv"

ROUTES = {
    "/scene/cinema": [[HUE, "scene", "cinema"]],
    "/scene/night": [[HUE, "scene", "night"]],
    "/scene/reading": [[HUE, "scene", "reading"]],
    "/scene/full": [[HUE, "scene", "full"]],
    "/scene/cozy": [[HUE, "scene", "cozy"]],
    "/lights/on": [[HUE, "all-on"]],
    "/lights/off": [[HUE, "all-off"]],
    "/tv/wake": [[TV, "wake"]],
    "/tv/sleep": [[TV, "sleep"]],
    "/mode/leaving": [[HUE, "all-off"], [TV, "sleep"]],
    "/mode/arriving": [[HUE, "scene", "cozy"]],
    "/mode/cinema_full": [[HUE, "scene", "cinema"], [TV, "wake"]],
}

TV_APPS = {"stremio", "nuvio", "youtube", "disney", "tod", "tvplus"}
TV_KEYS = {"MEDIA_PLAY_PAUSE", "MEDIA_PLAY", "MEDIA_PAUSE", "MEDIA_STOP", "MEDIA_NEXT",
           "MEDIA_PREVIOUS", "VOLUME_UP", "VOLUME_DOWN", "VOLUME_MUTE", "HOME", "BACK"}
ZUZI_LOG = "~/.hermes/homeassistant/zuzi.log"
GCAL = "~/.hermes/scripts/google_calendar.py"


def dynamic_route(path: str):
    """Parametreli rotalar: /tv/launch/<app>, /tv/volume/<0-100>, /tv/key/<KEY>."""
    m = re.fullmatch(r"/tv/launch/([a-z]+)", path)
    if m and m.group(1) in TV_APPS:
        return [[TV, "launch", m.group(1)]]
    m = re.fullmatch(r"/tv/volume/(\d{1,3})", path)
    if m and 0 <= int(m.group(1)) <= 100:
        return [[TV, "volume", m.group(1)]]
    m = re.fullmatch(r"/tv/key/([A-Z_]+)", path)
    if m and m.group(1) in TV_KEYS:
        return [[TV, "key", "KEYCODE_" + m.group(1)]]
    return None


def today_agenda() -> str:
    """Bugünün takvim etkinlikleri (CalDAV). Hata olursa sessizce boş döner."""
    try:
        p = subprocess.run(["/usr/bin/python3", GCAL, "list", "--days", "1"],
                           capture_output=True, text=True, timeout=25)
        if p.returncode != 0:
            return "Takvime şu an ulaşamıyorum."
        today = dt.date.today().isoformat()
        items = []
        for ev in json.loads(p.stdout).get("events", []):
            start = ev.get("start", "")
            if not start.startswith(today):
                continue
            hour = start[11:16] if len(start) > 10 else ""
            items.append(("saat " + hour + " " if hour else "") + ev.get("title", "").strip())
        if not items:
            return "Bugün takviminde etkinlik yok."
        return "Bugün takviminde %d etkinlik var: %s." % (len(items), "; ".join(items[:4]))
    except Exception:
        return "Takvime şu an ulaşamıyorum."


MISTRAL_ALLOWED_KEYS = {
    "model", "messages", "temperature", "top_p", "max_tokens",
    "stream", "stop", "random_seed", "response_format", "tools", "tool_choice",
}


class Handler(BaseHTTPRequestHandler):
    def _send(self, code: int, payload: dict):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _proxy_mistral(self, method: str):
        url = "https://api.mistral.ai" + self.path
        headers = {}
        if "Authorization" in self.headers:
            headers["Authorization"] = self.headers["Authorization"]
        body = None
        if method == "POST":
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length) if length > 0 else b"{}"
            try:
                data = json.loads(raw.decode("utf-8"))
                if self.path.startswith("/v1/chat/completions"):
                    data = {k: v for k, v in data.items() if k in MISTRAL_ALLOWED_KEYS}
                body = json.dumps(data, ensure_ascii=False).encode("utf-8")
            except Exception:
                body = raw
            headers["Content-Type"] = "application/json"
        req = urllib.request.Request(url, data=body, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                out = resp.read()
                self.send_response(resp.status)
                self.send_header("Content-Type", resp.headers.get("Content-Type", "application/json"))
                self.send_header("Content-Length", str(len(out)))
                self.end_headers()
                self.wfile.write(out)
        except urllib.error.HTTPError as e:
            out = e.read()
            self.send_response(e.code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(out)))
            self.end_headers()
            self.wfile.write(out)
        except Exception as e:
            self._send(502, {"error": str(e)})

    def do_GET(self):
        if self.path == "/zuzi/brief":
            self._send(200, {"agenda": today_agenda()})
            return
        if self.path == "/zuzi/kota":
            try:
                r = subprocess.run(["/usr/bin/python3", "~/.hermes/scripts/daak_data_quota.py", "speech"], capture_output=True, text=True, timeout=20)
                self._send(200, {"speech": r.stdout.strip() or "Kota bilgisine şu an ulaşamıyorum."})
            except Exception:
                self._send(200, {"speech": "Kota bilgisine şu an ulaşamıyorum."})
            return
        if self.path.startswith("/rmos/ara"):
            import urllib.parse
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query).get("q", [""])[0][:200]
            try:
                r = subprocess.run(["/usr/bin/python3", "~/.hermes/scripts/daak_rmos_voice.py", q], capture_output=True, text=True, timeout=15)
                self._send(200, {"result": r.stdout.strip() or "RM-OS'ta kayıt bulunamadı."})
            except Exception:
                self._send(200, {"result": "RM-OS'a şu an ulaşamıyorum."})
            return
        if self.path.startswith("/web/ara"):
            import urllib.parse
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query).get("q", [""])[0][:200]
            try:
                r = subprocess.run(["/usr/bin/python3", "~/.hermes/scripts/daak_web_voice.py", q], capture_output=True, text=True, timeout=25)
                self._send(200, {"result": r.stdout.strip() or "İnternette sonuç bulunamadı."})
            except Exception:
                self._send(200, {"result": "İnternete şu an ulaşamıyorum."})
            return
        if self.path == "/agent/telemetry":
            try:
                p = subprocess.run(["~/bin/daak-home-agent", "json"], capture_output=True, text=True, timeout=10)
                data = json.loads(p.stdout) if p.returncode == 0 and p.stdout.strip() else {}
                b = data.get("zflip_battery") or {}
                devs = data.get("router_devices") or []
                mya = data.get("mya") or {}
                vis = data.get("vision") or {}
                self._send(200, {
                    "ok": True,
                    "vision_summary": vis.get("summary", "Boş"),
                    "zflip_battery": b.get("level", -1),
                    "zflip_charging": b.get("charging", False),
                    "network_count": len(devs),
                    "network_names": ", ".join(d.get("name", "") for d in devs[:8]),
                    "mya_containers": mya.get("containers_up", 0),
                    "mya_load": mya.get("load", "?"),
                })
            except Exception as e:
                self._send(500, {"ok": False, "error": str(e)})
            return
        if self.path == "/health":
            self._send(200, {"ok": True, "routes": sorted(ROUTES.keys()), "mistral_proxy": True})
            return
        if self.path.startswith("/v1/"):
            self._proxy_mistral("GET")
            return
        self._send(404, {"ok": False, "error": "not_found"})

    def do_POST(self):
        if self.path.startswith("/v1/"):
            self._proxy_mistral("POST")
            return
        if self.path == "/zuzi/log":
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(min(length, 65536)) if length > 0 else b"{}"
            try:
                entry = json.loads(raw.decode("utf-8"))
            except Exception:
                entry = {"raw": raw.decode("utf-8", "replace")}
            entry["ts"] = dt.datetime.now().isoformat(timespec="seconds")
            with open(ZUZI_LOG, "a", encoding="utf-8") as f:
                f.write(json.dumps(entry, ensure_ascii=False) + "\n")
            self._send(200, {"ok": True})
            return
        cmds = ROUTES.get(self.path) or dynamic_route(self.path)
        if not cmds:
            self._send(404, {"ok": False, "error": "unknown_route"})
            return
        results = []
        all_ok = True
        for cmd in cmds:
            try:
                p = subprocess.run(cmd, capture_output=True, text=True, timeout=15)
                ok = p.returncode == 0
                if not ok:
                    all_ok = False
                results.append({"cmd": cmd[0].split("/")[-1], "rc": p.returncode})
            except Exception as e:
                all_ok = False
                results.append({"cmd": cmd[0].split("/")[-1], "error": str(e)})
        self._send(200 if all_ok else 500, {"ok": all_ok, "results": results})

    def log_message(self, fmt, *args):
        pass


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", 8124), Handler)
    server.serve_forever()
