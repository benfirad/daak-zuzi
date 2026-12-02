/* DAAK Glass — Echo Show 5 (960x480) için glassOS / visionOS tarzı saat + ev kontrol kartı.
 * Tek dosya, bağımlılık yok. Performans: backdrop-filter YOK (Echo GPU'su zayıf); cam görünümü
 * yarı saydam katman + ince kenar + iç parlama ile sahte. Arka plan statik degrade (görsel indirme yok).
 * Kullanım (Lovelace, panel görünüm):  type: custom:daak-glass-card  mode: clock | panel
 */
const LIGHTS = [
  ["light.salon_salon", "Tüm Salon", "mdi:sofa-outline"],
  ["light.salon_somine_sag", "Şömine Sağ", "mdi:fireplace"],
  ["light.salon_somine_sol", "Şömine Sol", "mdi:fireplace"],
  ["light.salon_tv_unitesi", "TV Ünitesi", "mdi:television-ambient-light"],
  ["light.salon_lambader", "Lambader", "mdi:floor-lamp-outline"],
  ["light.salon_kitaplik", "Kitaplık", "mdi:bookshelf"],
  ["light.merdiven_merdiven", "Merdiven", "mdi:stairs"],
  ["light.yatak_odasi_yatak_odasi", "Yatak Odası", "mdi:bed-outline"],
];
const SCENES = [
  ["Sinema", "mdi:movie-open-outline", "rest_command", "daak_hue_cinema"],
  ["Rahat", "mdi:sofa-single-outline", "rest_command", "daak_hue_cozy"],
  ["Okuma", "mdi:book-open-variant-outline", "rest_command", "daak_hue_reading"],
  ["Gece", "mdi:weather-night", "rest_command", "daak_hue_night"],
  ["Kapat", "mdi:power", "rest_command", "daak_lights_off"],
];
const WEATHER = "weather.ev_hava";
const ECHO_WAKE = "button.vaca_amzn_echo_show_5_6132_wake";
const COND = {
  "clear-night": ["Açık", "mdi:weather-night"], cloudy: ["Bulutlu", "mdi:weather-cloudy"],
  exceptional: ["Olağandışı", "mdi:alert-circle-outline"], fog: ["Sisli", "mdi:weather-fog"],
  hail: ["Dolu", "mdi:weather-hail"], lightning: ["Şimşekli", "mdi:weather-lightning"],
  "lightning-rainy": ["Fırtınalı", "mdi:weather-lightning-rainy"], partlycloudy: ["Parçalı bulutlu", "mdi:weather-partly-cloudy"],
  pouring: ["Sağanak", "mdi:weather-pouring"], rainy: ["Yağmurlu", "mdi:weather-rainy"],
  snowy: ["Karlı", "mdi:weather-snowy"], "snowy-rainy": ["Karla karışık", "mdi:weather-snowy-rainy"],
  sunny: ["Güneşli", "mdi:weather-sunny"], windy: ["Rüzgârlı", "mdi:weather-windy"],
  "windy-variant": ["Rüzgârlı", "mdi:weather-windy-variant"],
};
const GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

const CSS = `
:host{display:block;height:100vh;width:100vw;overflow:hidden;position:relative;
  font-family:Roboto,"Helvetica Neue",Arial,sans-serif;color:#fff;-webkit-font-smoothing:antialiased;
  -webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;
  --glass:rgba(255,255,255,.11);--glass-hi:rgba(255,255,255,.2);--edge:rgba(255,255,255,.22);
  --ink2:rgba(255,255,255,.66);--warm:#ffcf8a;--r:22px}
.bg{position:absolute;inset:0;z-index:0;transition:opacity 1.2s}
.bg.day{background:
  radial-gradient(60% 80% at 12% 18%,#3b6fd8 0%,transparent 60%),
  radial-gradient(55% 75% at 88% 12%,#c86d8a 0%,transparent 62%),
  radial-gradient(70% 90% at 75% 100%,#e59a5a 0%,transparent 60%),
  radial-gradient(60% 80% at 10% 100%,#1f8a8a 0%,transparent 65%),#1c2140}
.bg.night{background:
  radial-gradient(60% 80% at 15% 15%,#26346e 0%,transparent 62%),
  radial-gradient(55% 75% at 90% 10%,#4a2a63 0%,transparent 62%),
  radial-gradient(70% 90% at 80% 105%,#123f52 0%,transparent 60%),
  radial-gradient(60% 80% at 5% 105%,#2b1d48 0%,transparent 65%),#0b0e1d}
.bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 40%,rgba(0,0,0,.28) 100%)}
.wrap{position:relative;z-index:1;height:100%;box-sizing:border-box;padding:4.2vh 3.2vw}
.glass{background:linear-gradient(145deg,var(--glass-hi),var(--glass) 45%,rgba(255,255,255,.06));
  border:1px solid var(--edge);border-radius:var(--r);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 10px 30px rgba(0,0,0,.22)}
.press{transition:transform .14s cubic-bezier(.3,.7,.4,1),background .2s}
.press:active{transform:scale(.94)}
ha-icon{--mdc-icon-size:100%;display:block}

/* ---------- SAAT ---------- */
.clock{display:grid;grid-template-columns:1fr 31vw;grid-template-rows:1fr auto;gap:3vh 2.4vw;height:100%}
.time{grid-column:1;grid-row:1;align-self:center;padding-left:.6vw}
.hm{font-size:39vh;font-weight:200;letter-spacing:-.045em;line-height:.9;font-variant-numeric:tabular-nums}
.date{font-size:5.6vh;font-weight:400;color:var(--ink2);margin-top:2.2vh;padding-left:1.1vw;letter-spacing:.01em}
.side{grid-column:2;grid-row:1;display:flex;flex-direction:column;gap:2.6vh;justify-content:center}
.wcard{padding:2.6vh 1.8vw;display:flex;align-items:center;gap:1.4vw}
.wcard .ic{width:9.5vh;height:9.5vh;flex:none;color:var(--warm)}
.wt{font-size:8.6vh;font-weight:300;line-height:1}
.ws{font-size:3.5vh;color:var(--ink2);margin-top:.8vh;white-space:nowrap}
.hcard{padding:2.4vh 1.8vw;display:flex;align-items:center;gap:1.4vw}
.hcard .ic{width:7.4vh;height:7.4vh;flex:none;padding:1.4vh;border-radius:50%;background:rgba(255,255,255,.14)}
.hcard.on .ic{background:var(--warm);color:#3a2408}
.ht{font-size:4.4vh;font-weight:500}
.hs{font-size:3.3vh;color:var(--ink2);margin-top:.5vh}
.dock{grid-column:1 / span 2;grid-row:2;justify-self:center;display:flex;gap:1.6vw;padding:1.6vh 1.6vw;border-radius:999px}
.dk{width:11vh;height:11vh;border-radius:50%;display:flex;align-items:center;justify-content:center;
  background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.16)}
.dk ha-icon{width:5.4vh;height:5.4vh}
.dk.hot{background:rgba(255,255,255,.92);color:#1b1d2a}

/* ---------- PANEL ---------- */
.top{display:flex;align-items:center;justify-content:space-between;height:9vh}
.ttl{font-size:6.4vh;font-weight:600;letter-spacing:-.01em}
.ttl small{font-size:4vh;font-weight:300;color:var(--ink2);margin-left:1.2vw;font-variant-numeric:tabular-nums}
.chips{display:flex;gap:1vw}
.chip{height:8.4vh;padding:0 1.6vw;border-radius:999px;display:flex;align-items:center;gap:.8vw;font-size:3.5vh;font-weight:500}
.chip ha-icon{width:4.4vh;height:4.4vh}
.chip.round{width:8.4vh;padding:0;justify-content:center}
.grid{display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:1fr 1fr;gap:2.4vh 1.4vw;height:calc(100% - 9vh - 3.4vh);margin-top:3.4vh}
.tile{position:relative;overflow:hidden;padding:2.4vh 1.3vw;display:flex;flex-direction:column;justify-content:space-between;touch-action:none}
.fill{position:absolute;inset:0;width:0;background:linear-gradient(90deg,rgba(255,214,150,.55),rgba(255,236,200,.78));
  transition:width .35s cubic-bezier(.3,.7,.4,1);pointer-events:none;border-radius:inherit}
.tile.drag .fill{transition:none}
.tile .ic{position:relative;width:7vh;height:7vh;padding:1.3vh;box-sizing:border-box;border-radius:50%;background:rgba(255,255,255,.16)}
.tile.on .ic{background:#fff;color:#c27a1c}
.tile .nm{position:relative;font-size:3.7vh;font-weight:500;line-height:1.15}
.tile .pc{position:relative;font-size:3.1vh;color:var(--ink2);margin-top:.4vh;font-variant-numeric:tabular-nums}
.tile.on .nm,.tile.on .pc{color:#2b1a05}
.tile.na{opacity:.45}
`;

class DaakGlassCard extends HTMLElement {
  setConfig(c) { this._cfg = Object.assign({ mode: "clock" }, c || {}); this._built = false; }
  getCardSize() { return 8; }

  connectedCallback() {
    this._tick = setInterval(() => this._clock(), 1000);
    this._clock();
  }
  disconnectedCallback() {
    clearInterval(this._tick);
    if (this._unsubF) { this._unsubF.then((u) => u && u()).catch(() => {}); this._unsubF = null; }
  }

  set hass(h) {
    this._hass = h;
    if (!this._built) this._build();
    this._update();
    if (this._cfg.mode === "clock" && !this._unsubF && h.connection) {
      try {
        this._unsubF = h.connection.subscribeMessage((m) => { this._fc = (m.forecast || [])[0]; this._update(true); },
          { type: "weather/subscribe_forecast", forecast_type: "daily", entity_id: WEATHER });
      } catch (e) { /* tahmin yoksa sadece anlık */ }
    }
  }

  _build() {
    const r = this.shadowRoot || this.attachShadow({ mode: "open" });
    const m = this._cfg.mode;
    r.innerHTML = `<style>${CSS}</style><div class="bg"></div><div class="wrap">${m === "panel" ? this._panelHTML() : this._clockHTML()}</div>`;
    this._built = true;
    this._last = {};
    r.querySelectorAll("[data-scene]").forEach((el) => el.addEventListener("click", () => this._scene(+el.dataset.scene, el)));
    r.querySelectorAll("[data-go]").forEach((el) => el.addEventListener("click", () => this._go(el.dataset.go)));
    const mic = r.querySelector("[data-mic]");
    if (mic) mic.addEventListener("click", () => this._hass.callService("button", "press", { entity_id: ECHO_WAKE }));
    r.querySelectorAll(".tile").forEach((el) => this._bindTile(el));
    this._clock();
  }

  _clockHTML() {
    const dock = SCENES.map((s, i) => `<div class="dk press" data-scene="${i}"><ha-icon icon="${s[1]}"></ha-icon></div>`).join("");
    return `<div class="clock">
      <div class="time"><div class="hm" id="hm">--:--</div><div class="date" id="date"></div></div>
      <div class="side">
        <div class="glass wcard"><ha-icon class="ic" id="wic" icon="mdi:weather-partly-cloudy"></ha-icon>
          <div><div class="wt" id="wt">--°</div><div class="ws" id="ws"></div></div></div>
        <div class="glass hcard press" id="hc" data-go="/daak-kontrol/ev"><ha-icon class="ic" icon="mdi:lightbulb-group-outline"></ha-icon>
          <div><div class="ht" id="ht">Ev</div><div class="hs" id="hs">Kontrol paneli</div></div></div>
      </div>
      <div class="glass dock">${dock}<div class="dk press" data-go="/daak-kontrol/ev"><ha-icon icon="mdi:view-grid-outline"></ha-icon></div></div>
    </div>`;
  }

  _panelHTML() {
    const chips = SCENES.map((s, i) => `<div class="glass chip press" data-scene="${i}"><ha-icon icon="${s[1]}"></ha-icon>${s[0]}</div>`).join("");
    const tiles = LIGHTS.map((l, i) => `<div class="glass tile press" data-i="${i}"><div class="fill"></div>
      <ha-icon class="ic" icon="${l[2]}"></ha-icon><div><div class="nm">${l[1]}</div><div class="pc">Kapalı</div></div></div>`).join("");
    return `<div class="top"><div class="ttl">Ev<small id="hm">--:--</small></div>
      <div class="chips">${chips}<div class="glass chip round press" data-mic="1"><ha-icon icon="mdi:microphone-outline"></ha-icon></div>
      <div class="glass chip round press" data-go="/daak-kontrol/saat"><ha-icon icon="mdi:clock-outline"></ha-icon></div></div></div>
      <div class="grid">${tiles}</div>`;
  }

  _clock() {
    const r = this.shadowRoot; if (!r) return;
    const d = new Date();
    const hm = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    const a = r.getElementById("hm"); if (a && a.textContent !== hm) a.textContent = hm;
    const ds = `${GUN[d.getDay()]}, ${d.getDate()} ${AY[d.getMonth()]}`;
    const b = r.getElementById("date"); if (b && b.textContent !== ds) b.textContent = ds;
  }

  _night() {
    const s = this._hass && this._hass.states["sun.sun"];
    return s ? s.state === "below_horizon" : (new Date().getHours() < 7 || new Date().getHours() >= 19);
  }

  _update(force) {
    const r = this.shadowRoot, h = this._hass; if (!r || !h) return;
    const bg = r.querySelector(".bg"); const mode = this._night() ? "night" : "day";
    if (bg.className !== "bg " + mode) bg.className = "bg " + mode;
    if (this._cfg.mode === "panel") return this._updPanel();
    const w = h.states[WEATHER];
    if (w) {
      const c = COND[w.state] || [w.state, "mdi:weather-partly-cloudy"];
      const t = Math.round(w.attributes.temperature);
      const hl = this._fc ? ` · ${Math.round(this._fc.temperature)}° / ${Math.round(this._fc.templow)}°` : "";
      r.getElementById("wt").textContent = `${t}°`;
      r.getElementById("ws").textContent = c[0] + hl;
      r.getElementById("wic").setAttribute("icon", this._night() && w.state === "sunny" ? "mdi:weather-night" : c[1]);
    }
    const on = LIGHTS.slice(1).filter((l) => h.states[l[0]] && h.states[l[0]].state === "on").length;
    r.getElementById("ht").textContent = on ? `${on} ışık açık` : "Işıklar kapalı";
    r.getElementById("hs").textContent = "Kontrol paneli ›";
    r.getElementById("hc").classList.toggle("on", on > 0);
  }

  _updPanel() {
    const r = this.shadowRoot, h = this._hass;
    r.querySelectorAll(".tile").forEach((el) => {
      if (el.classList.contains("drag")) return;
      const s = h.states[LIGHTS[+el.dataset.i][0]];
      const key = s ? s.state + (s.attributes.brightness || 0) : "na";
      if (this._last[el.dataset.i] === key) return;
      this._last[el.dataset.i] = key;
      el.classList.toggle("na", !s || s.state === "unavailable");
      const on = s && s.state === "on";
      const pct = on ? Math.max(1, Math.round((s.attributes.brightness || 255) / 2.55)) : 0;
      this._paint(el, on, pct);
    });
  }

  _paint(el, on, pct) {
    el.classList.toggle("on", on);
    el.querySelector(".fill").style.width = (on ? pct : 0) + "%";
    el.querySelector(".pc").textContent = on ? `%${pct}` : "Kapalı";
  }

  _bindTile(el) {
    const ent = LIGHTS[+el.dataset.i][0];
    let x0 = 0, moved = false, pct = 0, w = 1, left = 0;
    el.addEventListener("pointerdown", (e) => {
      x0 = e.clientX; moved = false; const rc = el.getBoundingClientRect(); w = rc.width; left = rc.left;
      el.setPointerCapture && el.setPointerCapture(e.pointerId);
    });
    el.addEventListener("pointermove", (e) => {
      if (!x0) return;
      if (!moved && Math.abs(e.clientX - x0) < 10) return;
      moved = true; el.classList.add("drag");
      pct = Math.min(100, Math.max(0, Math.round(((e.clientX - left) / w) * 100)));
      this._paint(el, pct > 0, pct);
    });
    const end = () => {
      if (!x0) return; x0 = 0;
      if (moved) {
        el.classList.remove("drag");
        this._last[el.dataset.i] = null;
        if (pct <= 0) this._hass.callService("light", "turn_off", { entity_id: ent });
        else this._hass.callService("light", "turn_on", { entity_id: ent, brightness_pct: pct });
      } else {
        const s = this._hass.states[ent]; const on = s && s.state === "on";
        this._paint(el, !on, on ? 0 : Math.round(((s && s.attributes.brightness) || 255) / 2.55)); // anında geri bildirim
        this._last[el.dataset.i] = null;
        this._hass.callService("light", "toggle", { entity_id: ent });
      }
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  }

  _scene(i, el) {
    const s = SCENES[i];
    el.classList.add("hot"); setTimeout(() => el.classList.remove("hot"), 700);
    const [domain, service] = [s[2], s[3]];
    this._hass.callService(domain, service, {});
  }

  _go(path) {
    // Echo'da View Assist yolu takip etsin (otomasyonlar current_path'e bakıyor)
    if (/; wv\)/.test(navigator.userAgent)) {
      this._hass.callService("view_assist", "navigate", { device: "sensor.echo_show_5", path, revert_timeout: 0 }).catch(() => {});
    }
    history.pushState(null, "", path);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  }
}

if (!customElements.get("daak-glass-card")) customElements.define("daak-glass-card", DaakGlassCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "daak-glass-card", name: "DAAK Glass", description: "glassOS tarzı saat + ev kontrolü" });
