# DAAK Zuzi

Turkish voice assistant and glassOS-style smart display for a rooted **Amazon Echo Show 5** (LineageOS) running [Home Assistant](https://www.home-assistant.io/) + [View Assist](https://github.com/dinki/View-Assist) + VACA.

Echo Show 5 (LineageOS) üzerinde Home Assistant ile çalışan Türkçe sesli asistan ve cam görünümlü ekran.

| Saat | Kontrol paneli |
|---|---|
| ![clock](docs/clock.png) | ![panel](docs/panel.png) |

## Neler var
- **Glass arayüz** (`homeassistant/www/daak-glass/daak-glass-card.js`): tek dosyalık özel Lovelace kartı, `mode: clock | panel`. Büyük saat, Türkçe tarih, hava, sahne dock'u; ışık kartlarında dokun = aç/kapa, yatay kaydır = parlaklık. `backdrop-filter` kullanmaz, zayıf Echo GPU'sunda hafif (VACA ~%43 CPU).
- **Yaklaşınca panel**: Echo kamerası hareket görünce saatten panele geçer, 60 sn hareket/dokunma yoksa saate döner (`automations.echo.yaml`).
- **Türkçe yerel komutlar** (`packages/zuzi.yaml`, `custom_sentences/tr/zuzi.yaml`): ışık/oda/parlaklık, sahneler, TV uygulamaları ve ses, radyo, hava, brifing, alışveriş listesi, ekran, internet kotası.
- **AI yedek** (`ai/zuzi-agent.json`): `extended_openai_conversation` + Mistral. Araçlar: `web_ara` (haber, skor, döviz, Vikipedi), `hava_durumu`, `rmos_ara` (kişisel bilgi tabanında salt okunur arama).
- **Yerel köprü** (`bridge/daak_ha_bridge.py`, port 8124): HA'nın Docker içinden Hue/TV CLI'larını, web aramayı ve kota takibini çağırdığı HTTP köprüsü. API anahtarı tutmaz.
- **Yardımcılar**: `scripts/daak_web_voice.py` (anahtarsız web arama), `scripts/daak_data_quota.py` (mobil modem kota takibi), `bin/daak-zuzi` (CLI: say / ask / status).

## Kurulum notları
- Dosyalar HA `config/` yapısına göre dizildi. `configuration.snippet.yaml` içeriğini kendi `configuration.yaml`'ına ekle.
- Kart kaynağı: `/local/daak-glass/daak-glass-card.js` (module). Dashboard örneği `dashboards/daak-kontrol.json`.
- Varlık adları (`light.salon_*`, `*_vaca_amzn_echo_show_5_*`) kendi kurulumuna göre değiştirilmeli.
- Yer tutucular: `ECHO_IP`, `PHONE_LAN_IP`, `TAILSCALE_IP`, `HOME_TOWN`, `HOME_REGION`, `HOME_COUNTRY`, `OWNER`, `zuzi_*_CHANGE_ME` (webhook id'leri rastgele seç).
- Köprü harici CLI'lara (`daak-hue`, `daak-tv`) bağlıdır; bunlar bu repoda yok.

## Lisans
MIT
