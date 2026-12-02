/* DAAK Glass — Echo Show 5 (960x480) için glassOS / visionOS tarzı saat + ev kontrol kartı.
 * Tek dosya, bağımlılık yok. Performans: backdrop-filter YOK (Echo GPU'su zayıf); cam görünümü
 * yarı saydam katman + ince kenar + iç parlama ile sahte. Arka plan statik degrade (görsel indirme yok).
 * Kullanım (Lovelace, panel görünüm):  type: custom:daak-glass-card  mode: clock | panel | music | weather | list | timers | info | intent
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
const STATIONS = [
  ["Power Türk", "https://listen.powerapp.com.tr/powerturk/mpeg/icecast.audio"],
  ["Fenomen Türk", "https://stream.radyofenomen.com/fenomenturk/128/icecast.audio"],
  ["Radyo Fenomen", "https://stream.radyofenomen.com/fenomen/128/icecast.audio"],
  ["Kafa Radyo", "https://moondigitaledge.radyotvonline.net/kafaradyo/playlist.m3u8"],
  ["TRT FM", "https://radio-trtfm.live.trt.com.tr/master.m3u8"],
  ["Joy Türk", "https://playerservices.streamtheworld.com/api/livestream-redirect/JOY_TURK.mp3"],
  ["Cadena SER", "https://playerservices.streamtheworld.com/api/livestream-redirect/CADENASER.mp3"],
  ["Los 40", "https://playerservices.streamtheworld.com/api/livestream-redirect/LOS40.mp3"],
];
const PLAYER = "media_player.vaca_amzn_echo_show_5_6132_media_player";
const MVOL = "number.vaca_amzn_echo_show_5_6132_music_volume";
const NOW = "input_text.zuzi_radyo";
const VA = "sensor.echo_show_5";
const TODO = "todo.shopping_list";
const HOME = "/daak-kontrol/saat";
const TITLES = { music: "Müzik", weather: "Hava", list: "Alışveriş listesi", timers: "Zamanlayıcılar", info: "Zuzi", intent: "Tamam" };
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
const GUN_K = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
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
ha-icon{--mdc-icon-size:100%;display:flex;align-items:center;justify-content:center}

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
.tpill{display:none;margin:2.4vh 0 0 1.1vw;padding:1.2vh 1.4vw;border-radius:999px;font-size:4.2vh;font-weight:500;
  align-items:center;gap:.8vw;width:max-content;font-variant-numeric:tabular-nums}
.tpill.show{display:inline-flex}
.tpill ha-icon{width:4.6vh;height:4.6vh;color:var(--warm)}

/* ---------- ORTAK SAYFA ---------- */
.page{display:flex;flex-direction:column;height:100%}
.body{flex:1;min-height:0;margin-top:3.2vh;display:flex;gap:1.6vw}
.muted{color:var(--ink2)}
.empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2vh;text-align:center}
.empty ha-icon{width:13vh;height:13vh;opacity:.7}
.empty .e1{font-size:5.4vh;font-weight:500}.empty .e2{font-size:3.6vh;color:var(--ink2)}

/* ---------- MÜZİK ---------- */
.np{flex:0 0 44%;padding:3vh 2vw;display:flex;flex-direction:column;justify-content:space-between;box-sizing:border-box}
.np .art{width:15vh;height:15vh;border-radius:18px;display:flex;align-items:center;justify-content:center;
  background:linear-gradient(135deg,#ff9a62,#e0558f);box-shadow:0 8px 24px rgba(0,0,0,.3)}
.np .art ha-icon{width:8vh;height:8vh}
.np.playing .art{animation:pulse 2.4s ease-in-out infinite}
@keyframes pulse{50%{transform:scale(1.04)}}
.np .st{font-size:6vh;font-weight:600;margin-top:2vh;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.np .ss{font-size:3.6vh;color:var(--ink2);margin-top:.6vh}
.ctl{display:flex;align-items:center;gap:1.2vw}
.cb{width:11vh;height:11vh;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.18)}
.cb ha-icon{width:5.6vh;height:5.6vh}
.cb.big{width:14vh;height:14vh;background:rgba(255,255,255,.92);color:#1b1d2a}
.cb.big ha-icon{width:7vh;height:7vh}
.vol{flex:1;height:1.4vh;border-radius:9px;background:rgba(255,255,255,.18);overflow:hidden}
.vol i{display:block;height:100%;background:#fff;border-radius:9px;transition:width .3s}
.sts{flex:1;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:1.8vh 1.2vw}
.stn{display:flex;align-items:center;gap:1vw;padding:0 1.4vw;font-size:3.8vh;font-weight:500;white-space:nowrap;overflow:hidden}
.stn ha-icon{width:4.6vh;height:4.6vh;flex:none;opacity:.8;display:flex}
.stn.on{background:rgba(255,255,255,.9);color:#1b1d2a}

/* ---------- HAVA ---------- */
.wnow{flex:0 0 36%;padding:3vh 2vw;display:flex;flex-direction:column;justify-content:center;box-sizing:border-box}
.wnow .ic{width:15vh;height:15vh;color:var(--warm)}
.wnow .t{font-size:17vh;font-weight:200;line-height:1;letter-spacing:-.03em}
.wnow .c{font-size:4.6vh;font-weight:500;margin-top:1vh}
.wnow .d{font-size:3.3vh;color:var(--ink2);margin-top:1.2vh;line-height:1.5}
.wcol{flex:1;display:flex;flex-direction:column;gap:1.8vh;min-width:0}
.strip{flex:1;display:flex;gap:.8vw;padding:1.8vh 1vw;box-sizing:border-box}
.cell{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;font-size:3.3vh;min-width:0}
.cell ha-icon{width:6vh;height:6vh}
.cell b{font-size:4vh;font-weight:500}.cell span{color:var(--ink2)}

/* ---------- LİSTE ---------- */
.items{flex:1;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:10.4vh;gap:1.6vh 1.2vw;align-content:start;overflow:hidden}
.it{display:flex;align-items:center;gap:1.2vw;padding:0 1.4vw;font-size:4vh;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.it .bx{width:4.6vh;height:4.6vh;flex:none;border-radius:50%;border:2px solid rgba(255,255,255,.7);box-sizing:border-box}
.it.done{opacity:.45;text-decoration:line-through}.it.done .bx{background:#fff}
.more{font-size:3.4vh;color:var(--ink2);align-self:center}

/* ---------- ZAMANLAYICI ---------- */
.tms{flex:1;display:flex;gap:1.6vw;align-items:stretch}
.qk{flex:0 0 19vw;display:flex;flex-direction:column;gap:1.8vh}
.qk .chip{flex:1;height:auto;justify-content:center;font-size:4vh}
.qk .chip.hot{background:rgba(255,255,255,.9);color:#1b1d2a}
.tm{flex:1;padding:3vh 2vw;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden;box-sizing:border-box}
.tm .nm{font-size:4vh;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tm .nm ha-icon{width:4vh;height:4vh;display:inline-flex;vertical-align:-0.6vh;margin-right:1vh;color:#ffb86b}
.tm .more{margin-left:1.4vh;font-size:3vh;padding:.3vh 1.4vh;border-radius:99px;background:rgba(255,255,255,.12);color:var(--ink)}
.tm.al .bar{opacity:0}
.tm .left{font-size:15vh;font-weight:200;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-.03em}
.tm .at{font-size:3.4vh;color:var(--ink2)}
.tm .bar{position:absolute;left:0;bottom:0;height:1vh;background:var(--warm);transition:width 1s linear}
.tm .x{position:absolute;top:2.4vh;right:1.4vw;width:9vh;height:9vh;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,90,90,.85)}
.tm .x ha-icon{width:5vh;height:5vh}
.tm.ring{animation:ring 1s ease-in-out infinite}
@keyframes ring{50%{background:rgba(255,160,90,.45)}}

/* ---------- BİLGİ / KOMUT ---------- */
.msg{flex:1;padding:4vh 3vw;display:flex;flex-direction:column;justify-content:center;box-sizing:border-box;overflow:hidden}
.msg .q{font-size:3.6vh;color:var(--ink2);margin-bottom:2vh;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.msg .a{font-weight:400;line-height:1.25;overflow:hidden}
.ents{flex:1;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:1fr;gap:2.4vh 1.4vw}
`;

class DaakGlassCard extends HTMLElement {
  setConfig(c) { this._cfg = Object.assign({ mode: "clock" }, c || {}); this._built = false; }
  getCardSize() { return 8; }

  connectedCallback() {
    this._tick = setInterval(() => { this._clock(); this._tickTimers(); }, 1000);
    this._clock();
  }
  disconnectedCallback() {
    clearInterval(this._tick);
    for (const k of ["_unsubF", "_unsubH"]) if (this[k]) { this[k].then((u) => u && u()).catch(() => {}); this[k] = null; }
  }

  set hass(h) {
    this._hass = h;
    if (!this._built) this._build();
    this._update();
    const m = this._cfg.mode;
    if ((m === "clock" || m === "weather") && !this._unsubF && h.connection) {
      try {
        this._unsubF = h.connection.subscribeMessage((x) => { this._fcd = x.forecast || []; this._fc = this._fcd[0]; this._update(true); },
          { type: "weather/subscribe_forecast", forecast_type: "daily", entity_id: WEATHER });
        if (m === "weather") this._unsubH = h.connection.subscribeMessage((x) => { this._fch = x.forecast || []; this._update(true); },
          { type: "weather/subscribe_forecast", forecast_type: "hourly", entity_id: WEATHER });
      } catch (e) { /* tahmin yoksa sadece anlık */ }
    }
  }

  _build() {
    const r = this.shadowRoot || this.attachShadow({ mode: "open" });
    const m = this._cfg.mode;
    const html = m === "panel" ? this._panelHTML() : m === "clock" ? this._clockHTML() : this._pageHTML(m);
    r.innerHTML = `<style>${CSS}</style><div class="bg"></div><div class="wrap">${html}</div>`;
    this._built = true;
    this._last = {};
    r.querySelectorAll("[data-scene]").forEach((el) => el.addEventListener("click", () => this._scene(+el.dataset.scene, el)));
    r.querySelectorAll("[data-go]").forEach((el) => el.addEventListener("click", () => this._go(el.dataset.go)));
    const mic = r.querySelector("[data-mic]");
    if (mic) mic.addEventListener("click", () => this._hass.callService("button", "press", { entity_id: ECHO_WAKE }));
    r.querySelectorAll(".tile[data-i]").forEach((el) => this._bindTile(el));
    if (m === "music") this._bindMusic();
    r.querySelectorAll("[data-q]").forEach((el) => el.addEventListener("click", () => {
      el.classList.add("hot"); setTimeout(() => el.classList.remove("hot"), 700);
      this._hass.callService("view_assist", "set_timer", { entity_id: VA, type: "Timer", time: `${el.dataset.q} minutes` });
    }));
    this._clock();
  }

  /* ---------- yeni sayfalar: ortak üst bar ---------- */
  _pageHTML(m) {
    const top = `<div class="top"><div class="ttl" id="ttl">${TITLES[m] || ""}<small id="hm">--:--</small></div>
      <div class="chips"><div class="glass chip round press" data-mic="1"><ha-icon icon="mdi:microphone-outline"></ha-icon></div>
      ${m === "music" ? "" : `<div class="glass chip round press" data-go="/view-assist/music"><ha-icon icon="mdi:music-note-outline"></ha-icon></div>`}
      <div class="glass chip round press" data-go="/daak-kontrol/ev"><ha-icon icon="mdi:view-grid-outline"></ha-icon></div>
      <div class="glass chip round press" data-go="${HOME}"><ha-icon icon="mdi:clock-outline"></ha-icon></div></div></div>`;
    let body = "";
    if (m === "music") {
      body = `<div class="glass np" id="np"><div style="display:flex;gap:1.6vw;align-items:center">
          <div class="art"><ha-icon icon="mdi:radio"></ha-icon></div>
          <div style="min-width:0"><div class="st" id="st">Radyo</div><div class="ss" id="ss">Durdu</div></div></div>
        <div class="ctl"><div class="cb big press" id="pp"><ha-icon id="ppi" icon="mdi:play"></ha-icon></div>
          <div class="cb press" id="vd"><ha-icon icon="mdi:volume-minus"></ha-icon></div>
          <div class="vol"><i id="vb"></i></div>
          <div class="cb press" id="vu"><ha-icon icon="mdi:volume-plus"></ha-icon></div></div></div>
        <div class="sts">${STATIONS.map((s, i) => `<div class="glass stn press" data-st="${i}"><ha-icon icon="mdi:radio-tower"></ha-icon>${s[0]}</div>`).join("")}</div>`;
    } else if (m === "weather") {
      body = `<div class="glass wnow"><ha-icon class="ic" id="wic" icon="mdi:weather-partly-cloudy"></ha-icon>
          <div class="t" id="wt">--°</div><div class="c" id="wc"></div><div class="d" id="wd"></div></div>
        <div class="wcol"><div class="glass strip" id="hr"></div><div class="glass strip" id="dy"></div></div>`;
    } else if (m === "list") {
      body = `<div class="items" id="items"></div>`;
    } else if (m === "timers") {
      body = `<div class="tms" id="tms"></div><div class="qk">${[5, 10, 15, 30].map((n) =>
        `<div class="glass chip press" data-q="${n}"><ha-icon icon="mdi:timer-plus-outline"></ha-icon>${n} dk</div>`).join("")}</div>`;
    } else if (m === "intent") {
      body = `<div class="ents" id="ents"></div>`;
    } else {
      body = `<div class="glass msg"><div class="q" id="q"></div><div class="a" id="a"></div></div>`;
    }
    return `<div class="page">${top}<div class="body">${body}</div></div>`;
  }

  _bindMusic() {
    const r = this.shadowRoot, h = () => this._hass;
    r.querySelectorAll("[data-st]").forEach((el) => el.addEventListener("click", () => {
      const s = STATIONS[+el.dataset.st];
      h().callService("media_player", "play_media", { entity_id: PLAYER, media_content_id: s[1], media_content_type: "music" });
      if (h().states[NOW]) h().callService("input_text", "set_value", { entity_id: NOW, value: s[0] });
      this._optimistic = { name: s[0], until: Date.now() + 6000 }; this._update(true);
    }));
    r.getElementById("pp").addEventListener("click", () => {
      const st = h().states[PLAYER];
      if (st && st.state === "playing") h().callService("media_player", "media_stop", { entity_id: PLAYER });
      else {
        const nm = h().states[NOW] && h().states[NOW].state;
        const s = STATIONS.find((x) => x[0] === nm) || STATIONS[0];
        h().callService("media_player", "play_media", { entity_id: PLAYER, media_content_id: s[1], media_content_type: "music" });
      }
    });
    const vol = (d) => {
      const n = h().states[MVOL]; if (!n) return;
      const v = Math.min(10, Math.max(0, Math.round(+n.state + d)));
      h().callService("number", "set_value", { entity_id: MVOL, value: v });
    };
    r.getElementById("vd").addEventListener("click", () => vol(-1));
    r.getElementById("vu").addEventListener("click", () => vol(1));
  }

  _updMusic() {
    const r = this.shadowRoot, h = this._hass;
    const p = h.states[PLAYER], n = h.states[NOW], v = h.states[MVOL];
    const playing = p && p.state === "playing";
    const opt = this._optimistic && this._optimistic.until > Date.now() ? this._optimistic : null;
    const name = (opt && opt.name) || (p && p.attributes.media_title) || (n && n.state && n.state !== "unknown" ? n.state : "Radyo");
    r.getElementById("st").textContent = name;
    r.getElementById("ss").textContent = !p || p.state === "unavailable" ? "Echo çevrimdışı" : playing ? "Çalıyor" : opt ? "Bağlanıyor…" : "Durdu";
    r.getElementById("ppi").setAttribute("icon", playing ? "mdi:stop" : "mdi:play");
    r.getElementById("np").classList.toggle("playing", !!playing);
    r.getElementById("vb").style.width = (v ? +v.state * 10 : 0) + "%";
    r.querySelectorAll("[data-st]").forEach((el) => el.classList.toggle("on", STATIONS[+el.dataset.st][0] === name && (playing || !!opt)));
  }

  _wIcon(c) { return (COND[c] || [c, "mdi:weather-partly-cloudy"])[1]; }

  _updWeather() {
    const r = this.shadowRoot, w = this._hass.states[WEATHER]; if (!w) return;
    const c = COND[w.state] || [w.state, "mdi:weather-partly-cloudy"], a = w.attributes;
    r.getElementById("wic").setAttribute("icon", this._night() && w.state === "sunny" ? "mdi:weather-night" : c[1]);
    r.getElementById("wt").textContent = `${Math.round(a.temperature)}°`;
    r.getElementById("wc").textContent = c[0] + (this._fc ? ` · ${Math.round(this._fc.temperature)}° / ${Math.round(this._fc.templow)}°` : "");
    r.getElementById("wd").innerHTML = `Nem %${Math.round(a.humidity || 0)} · Rüzgâr ${Math.round(a.wind_speed || 0)} km/s` +
      (this._fc && this._fc.precipitation != null ? `<br>Yağış ${this._fc.precipitation} mm` : "");
    const hr = (this._fch || []).slice(1, 7);
    const hk = JSON.stringify(hr.map((x) => [x.datetime, x.temperature, x.condition]));
    if (hr.length && hk !== this._last.hr) {
      this._last.hr = hk;
      r.getElementById("hr").innerHTML = hr.map((x) => `<div class="cell"><span>${String(new Date(x.datetime).getHours()).padStart(2, "0")}:00</span>
        <ha-icon icon="${this._wIcon(x.condition)}"></ha-icon><b>${Math.round(x.temperature)}°</b></div>`).join("");
    }
    const dy = (this._fcd || []).slice(0, 6);
    const dk = JSON.stringify(dy.map((x) => [x.datetime, x.temperature, x.templow, x.condition]));
    if (dy.length && dk !== this._last.dy) {
      this._last.dy = dk;
      r.getElementById("dy").innerHTML = dy.map((x, i) => `<div class="cell"><span>${this._dayLbl(x.datetime, i)}</span>
        <ha-icon icon="${this._wIcon(x.condition)}"></ha-icon><b>${Math.round(x.temperature)}°</b><span>${x.templow != null ? Math.round(x.templow) + "°" : ""}</span></div>`).join("");
    }
  }

  _updList() {
    const h = this._hass, va = h.states[VA];
    const ent = (va && typeof va.attributes.list === "string" && va.attributes.list.startsWith("todo.")) ? va.attributes.list : TODO;
    const st = h.states[ent];
    const key = ent + (st ? st.state + st.last_updated : "");
    if (key === this._last.list) return;
    this._last.list = key;
    const nm = st && st.attributes.friendly_name;
    this.shadowRoot.getElementById("ttl").firstChild.textContent = ent === TODO ? TITLES.list : (nm || "Liste");
    h.callWS({ type: "todo/item/list", entity_id: ent }).then((res) => this._drawList(ent, res.items || [])).catch(() => this._drawList(ent, []));
  }

  _drawList(ent, all) {
    const box = this.shadowRoot.getElementById("items");
    const open = all.filter((x) => x.status === "needs_action"), done = all.filter((x) => x.status !== "needs_action");
    if (!open.length) {
      box.style.display = "none";
      let e = this.shadowRoot.querySelector(".empty");
      if (!e) { e = document.createElement("div"); e.className = "empty"; box.after(e); }
      e.innerHTML = `<ha-icon icon="mdi:cart-check"></ha-icon><div class="e1">Liste boş</div><div class="e2">“Zuzi, listeye süt ekle” diyebilirsin</div>`;
      return;
    }
    box.style.display = "";
    const e = this.shadowRoot.querySelector(".empty"); if (e) e.remove();
    const show = open.concat(done.slice(0, 2)).slice(0, 12);
    const extra = open.length > 12 ? open.length - 11 : 0;
    const rows = (extra ? show.slice(0, 11) : show).map((x) => `<div class="glass it press ${x.status === "needs_action" ? "" : "done"}" data-uid="${x.uid}" data-done="${x.status !== "needs_action" ? 1 : 0}">
      <div class="bx"></div><span>${this._esc(x.summary)}</span></div>`).join("");
    box.innerHTML = rows + (extra ? `<div class="more">+${extra} ürün daha</div>` : "");
    box.querySelectorAll("[data-uid]").forEach((el) => el.addEventListener("click", () => {
      const d = el.dataset.done === "1";
      el.classList.toggle("done", !d); el.dataset.done = d ? "0" : "1";
      this._hass.callService("todo", "update_item", { entity_id: ent, item: el.dataset.uid, status: d ? "needs_action" : "completed" });
    }));
  }

  _timers() {
    const va = this._hass && this._hass.states[VA];
    const t = (va && va.attributes.timers) || [];
    return t.filter((x) => x && x.expires);
  }

  _fmt(sec) {
    sec = Math.max(0, Math.round(sec));
    const hh = Math.floor(sec / 3600), mm = Math.floor((sec % 3600) / 60), ss = sec % 60;
    return (hh ? hh + ":" + String(mm).padStart(2, "0") : String(mm)) + ":" + String(ss).padStart(2, "0");
  }

  _updTimers() {
    const all = this._timers().sort((a, b) => new Date(a.expires) - new Date(b.expires));
    const box = this.shadowRoot.getElementById("tms"), ts = all.slice(0, 2), more = all.length - ts.length;
    const key = ts.map((x) => x.id + x.expires + x.status).join("|") + "+" + more;
    if (key !== this._last.tm) {
      this._last.tm = key;
      if (!ts.length) {
        box.innerHTML = `<div class="empty"><ha-icon icon="mdi:timer-sand-empty"></ha-icon><div class="e1">Aktif zamanlayıcı yok</div>
          <div class="e2">“Zuzi, 10 dakikalık zamanlayıcı kur” diyebilirsin</div></div>`;
      } else {
        box.innerHTML = ts.map((x, i) => {
          const nm = x.name || (x.timer_class === "alarm" ? "Alarm" : x.timer_class === "reminder" ? "Hatırlatıcı" : "Zamanlayıcı");
          const at = new Date(x.expires), hm = `${String(at.getHours()).padStart(2, "0")}:${String(at.getMinutes()).padStart(2, "0")}`;
          const al = x.timer_class === "alarm" || x.timer_class === "reminder";
          const extra = i === ts.length - 1 && more > 0 ? `<span class="more">+${more} daha</span>` : "";
          return `<div class="glass tm${al ? " al" : ""}" data-tid="${x.id}" data-hm="${hm}" data-exp="${at.getTime()}" data-orig="${new Date(x.original_expiry || x.created_at || x.expires).getTime()}" data-cr="${new Date(x.created_at || Date.now()).getTime()}">
            <div class="press x" data-cancel="${x.id}"><ha-icon icon="mdi:close"></ha-icon></div>
            <div class="nm">${al ? '<ha-icon icon="mdi:alarm"></ha-icon>' : ""}${this._esc(nm)}${extra}</div><div class="left">${al ? hm : "--:--"}</div>
            <div class="at">${hm}'de bitiyor</div><div class="bar"></div></div>`;
        }).join("");
        box.querySelectorAll("[data-cancel]").forEach((el) => el.addEventListener("click", () =>
          this._hass.callService("view_assist", "cancel_timer", { timer_id: el.dataset.cancel })));
      }
    }
    this._tickTimers();
  }

  _tickTimers() {
    const r = this.shadowRoot; if (!r) return;
    const now = Date.now();
    r.querySelectorAll(".tm[data-exp]").forEach((el) => {
      const exp = +el.dataset.exp, cr = +el.dataset.cr, left = (exp - now) / 1000;
      if (el.classList.contains("al")) {
        const d = new Date(exp), t0 = new Date(); t0.setHours(0, 0, 0, 0);
        const day = Math.floor((d - t0) / 86400000), h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60);
        el.querySelector(".at").textContent = left > 0
          ? `${day === 0 ? "Bugün" : day === 1 ? "Yarın" : d.toLocaleDateString("tr-TR", { weekday: "long" })} · ${h ? h + " sa " : ""}${m} dk sonra`
          : "Çalıyor";
        if (left <= 0) el.querySelector(".left").textContent = el.dataset.hm;
      } else el.querySelector(".left").textContent = left > 0 ? this._fmt(left) : "Bitti";
      el.classList.toggle("ring", left <= 0);
      const tot = Math.max(1, exp - cr);
      el.querySelector(".bar").style.width = Math.min(100, Math.max(0, ((now - cr) / tot) * 100)) + "%";
    });
    const pill = r.getElementById("tp");
    if (pill) {
      // pill: en yakın zamanlayıcı geri sayımı; yalnız alarm varsa çalma saati
      const up = this._timers().map((x) => ({ t: new Date(x.expires).getTime(), al: x.timer_class !== "timer" && x.timer_class != null }))
        .filter((x) => x.t > now).sort((a, b) => a.t - b.t);
      const tmr = up.find((x) => !x.al), first = tmr || up[0];
      pill.classList.toggle("show", !!first);
      if (first) {
        const d = new Date(first.t);
        pill.lastChild.textContent = first.al ? `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}` : this._fmt((first.t - now) / 1000);
        const ic = pill.querySelector("ha-icon"); if (ic) ic.setAttribute("icon", first.al ? "mdi:alarm" : "mdi:timer-outline");
      }
    }
  }

  // Gün etiketi tarih metninden (YYYY-MM-DD); "Cuma/Cumartesi" ilk 3 harfte çakıştığı için resmi kısaltmalar
  _dayLbl(dt, i) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dt || ""));
    const t0 = new Date(); t0.setHours(0, 0, 0, 0);
    const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(t0.getTime() + i * 86400000);
    const diff = Math.round((d - t0) / 86400000);
    return diff === 0 ? "Bugün" : diff === 1 ? "Yarın" : GUN_K[d.getDay()];
  }

  _updInfo() {
    const va = this._hass.states[VA]; if (!va) return;
    const a = va.attributes, msg = String(a.message || ""), key = msg + a.title;
    if (key === this._last.info) return;
    this._last.info = key;
    const t = a.title && a.title !== "AI Response" ? a.title : TITLES.info;
    this.shadowRoot.getElementById("ttl").firstChild.textContent = t;
    const q = this.shadowRoot.getElementById("q");
    q.textContent = ""; // soru bilgisi VA'da yok; boş bırak
    q.style.display = "none";
    const n = msg.length;
    const fs = n < 40 ? 9 : n < 90 ? 7 : n < 160 ? 5.6 : n < 260 ? 4.6 : 3.8;
    const el = this.shadowRoot.getElementById("a");
    el.style.fontSize = fs + "vh"; el.textContent = msg || "…";
  }

  _updIntent() {
    const h = this._hass, va = h.states[VA];
    const ents = ((va && va.attributes.intent_entities) || []).map((x) => (typeof x === "string" ? x : x.entity)).filter(Boolean).slice(0, 8);
    const key = ents.map((e) => e + (h.states[e] ? h.states[e].state + (h.states[e].attributes.brightness || "") : "")).join("|");
    if (key === this._last.int) return;
    const box = this.shadowRoot.getElementById("ents");
    if (ents.join() !== this._last.intE) {
      this._last.intE = ents.join();
      box.style.gridTemplateColumns = `repeat(${Math.min(4, Math.max(1, ents.length))},1fr)`;
      if (!ents.length) { box.innerHTML = `<div class="empty" style="grid-column:1/-1"><ha-icon icon="mdi:check-circle-outline"></ha-icon><div class="e1">Tamam</div></div>`; }
      else box.innerHTML = ents.map((e) => `<div class="glass tile press" data-e="${e}"><div class="fill"></div>
        <ha-icon class="ic" icon="${this._icon(e)}"></ha-icon><div><div class="nm">${this._esc(this._name(e))}</div><div class="pc"></div></div></div>`).join("");
      box.querySelectorAll("[data-e]").forEach((el) => el.addEventListener("click", () => {
        const e = el.dataset.e, d = e.split(".")[0];
        this._hass.callService(["light", "switch", "fan", "input_boolean", "cover"].includes(d) ? d : "homeassistant", "toggle", { entity_id: e });
      }));
    }
    this._last.int = key;
    box.querySelectorAll("[data-e]").forEach((el) => {
      const s = h.states[el.dataset.e], on = s && ["on", "open", "playing"].includes(s.state);
      const pct = on && s.attributes.brightness ? Math.round(s.attributes.brightness / 2.55) : on ? 100 : 0;
      el.classList.toggle("on", !!on); el.classList.toggle("na", !s || s.state === "unavailable");
      el.querySelector(".fill").style.width = pct + "%";
      el.querySelector(".pc").textContent = !s ? "Yok" : on ? (s.attributes.brightness ? `%${pct}` : "Açık") : s.state === "off" ? "Kapalı" : ({ unavailable: "Ulaşılamıyor", unknown: "Bilinmiyor", closed: "Kapalı", paused: "Duraklatıldı", idle: "Boşta" }[s.state] || s.state);
    });
  }

  _name(e) {
    const l = LIGHTS.find((x) => x[0] === e); if (l) return l[1];
    const s = this._hass.states[e]; return (s && s.attributes.friendly_name) || e;
  }
  _icon(e) {
    const l = LIGHTS.find((x) => x[0] === e); if (l) return l[2];
    const s = this._hass.states[e]; if (s && s.attributes.icon) return s.attributes.icon;
    return { light: "mdi:lightbulb-outline", switch: "mdi:toggle-switch-outline", fan: "mdi:fan", cover: "mdi:window-shutter", media_player: "mdi:speaker" }[e.split(".")[0]] || "mdi:circle-outline";
  }
  _esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

  _clockHTML() {
    const dock = SCENES.map((s, i) => `<div class="dk press" data-scene="${i}"><ha-icon icon="${s[1]}"></ha-icon></div>`).join("");
    return `<div class="clock">
      <div class="time"><div class="hm" id="hm">--:--</div><div class="date" id="date"></div>
        <div class="glass tpill press" id="tp" data-go="/view-assist/alarm"><ha-icon icon="mdi:timer-outline"></ha-icon><span></span></div></div>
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
    const md = this._cfg.mode;
    if (md === "panel") return this._updPanel();
    if (md === "music") return this._updMusic();
    if (md === "weather") return this._updWeather();
    if (md === "list") return this._updList();
    if (md === "timers") return this._updTimers();
    if (md === "info") return this._updInfo();
    if (md === "intent") return this._updIntent();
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
window.customCards.push({ type: "daak-glass-card", name: "DAAK Glass", description: "glassOS tarzı saat, ev kontrolü, müzik, hava, liste, zamanlayıcı, Zuzi cevabı" });
