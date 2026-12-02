# DAAK Zuzi

Turkish voice assistant and glassOS-style smart display for a rooted **Amazon Echo Show 5** (LineageOS), running [Home Assistant](https://www.home-assistant.io/), [View Assist](https://github.com/dinki/View-Assist) and VACA.

Echo Show 5'i (LineageOS) Home Assistant'a bağlı, Türkçe konuşan, cam görünümlü bir ev ekranına çeviren kurulum. Saati gösterir, yaklaşınca ışık paneline geçer, radyo çalar, alarm kurar, hava durumunu ve haberleri söyler, bilmediği soruları web'de arar.

| Saat + zamanlayıcı | Kontrol paneli | Müzik |
|---|---|---|
| ![clock](docs/screens/clock-timer.png) | ![panel](docs/panel.png) | ![music](docs/screens/music.png) |
| **Hava** | **Zamanlayıcılar / alarm** | **Alışveriş listesi** |
| ![weather](docs/screens/weather.png) | ![timers](docs/screens/timers.png) | ![list](docs/screens/list.png) |

## İçindekiler

| Doküman | Ne anlatır |
|---|---|
| [Echo'nu kişiselleştir](docs/KISISELLESTIR.md) | Radyo istasyonları, ışıklar, sahneler, uyandırma kelimesi, AI kişiliği, renkler, ekran süreleri. Alexa uygulamasındaki "Cihazınızı kişiselleştirin" menüsünün karşılığı. |
| [Sesli komutlar](docs/SESLI-KOMUTLAR.md) | Bütün Türkçe komutlar, kategori kategori ve örneklerle. |
| [Ekranlar](docs/EKRANLAR.md) | Glass kartın 8 modu: clock, panel, music, weather, list, timers, info, intent. |
| [Mimari](docs/MIMARI.md) | Echo, HA, köprü, AI ve ses motorları arasındaki akış (diyagramlı). |
| [Test raporu](docs/TEST-RAPORU.md) | Denenen senaryolar, bulunan hatalar ve çözümleri. |
| [Yol haritası](docs/YOL-HARITASI.md) | Aynı tarzda sırada bekleyen yeni ekranlar. |
| [Değişiklikler](CHANGELOG.md) | Sürüm notları. |

## Neler var
- **Glass arayüz** (`homeassistant/www/daak-glass/daak-glass-card.js`): tek dosyalık özel Lovelace kartı, 8 mod. `backdrop-filter` kullanmaz, bu yüzden Echo'nun zayıf GPU'sunda bile hafif çalışır.
- **Yaklaşınca panel:** Echo kamerası hareket görünce saatten ışık paneline geçer. 60 sn hareket ya da dokunma olmazsa saate döner.
- **Türkçe yerel komutlar:** 55'ten fazla intent var. Işık, oda, parlaklık, sahne, TV, radyo, alarm, zamanlayıcı, liste, hava, brifing, kota ve ağ durumunu kapsar. Bunlar internetsiz ve AI'sız, anında çalışır.
- **AI yedeği:** `extended_openai_conversation` üzerinden Mistral. Yerel komutun anlamadığı her şey buraya gider. Kullandığı araçlar:
  - `execute_services`: cihaz kontrolü
  - `web_ara`: haber, skor, döviz, Vikipedi
  - `hava_durumu`
  - `rmos_ara`: kişisel bilgi tabanında salt okunur arama
- **Yerel köprü** (`bridge/daak_ha_bridge.py`, :8124): HA'nın Docker içinden ev CLI'larına, web aramaya ve kota takibine ulaştığı HTTP köprüsü. Anahtar tutmaz.
- **CLI** (`bin/daak-zuzi`): `say`, `ask [--ai]`, `log`, `status` ve `json`.

## Hızlı kurulum
1. Dosyaları HA `config/` yapısına göre kopyala. `configuration.snippet.yaml` içeriğini kendi `configuration.yaml` dosyana ekle.
2. Kartı kaynak olarak ekle: `/local/daak-glass/daak-glass-card.js?v=7` (type: module).
3. View Assist görünümlerini `dashboards/view-assist-glass-views.json` ile değiştir.
4. Varlık adlarını (`light.salon_*`, `*_vaca_amzn_echo_show_5_*`) ve yer tutucuları kendi kurulumuna göre değiştir. Yer tutucular:
   - `ECHO_IP`, `PHONE_LAN_IP`, `TAILSCALE_IP`
   - `HOME_TOWN`, `HOME_REGION`, `HOME_COUNTRY`, `HOME_TZ`
   - `OWNER`
   - `zuzi_*_CHANGE_ME` (webhook id'lerini rastgele seç)
5. Ayrıntılar için: [KISISELLESTIR.md](docs/KISISELLESTIR.md).

> Köprü, bu repoda olmayan harici CLI'lara (`daak-hue`, `daak-tv`) bağlıdır. Kendi Hue/TV entegrasyonunla değiştirebilirsin.

## Lisans
MIT
