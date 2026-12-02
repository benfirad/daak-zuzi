# Yol haritası

Yeni ekranlar aynı glass dilini kullanacak: yarı saydam kart, ince kenar, büyük tipografi ve `backdrop-filter` yok. Her biri `daak-glass-card` içinde yeni bir `mode` olarak eklenir; ayrı bir kart yazılmaz.

| Öncelik | Ekran (`mode`) | Fikir | Sesli tetikleyici |
|---|---|---|---|
| 1 | `brief` | Sabah brifingi ekranı: saat, hava, bugünkü etkinlikler, kota çubuğu. "Günaydın" denince 30 sn gösterilir. | "günaydın" |
| 2 | `calendar` | Bugün ve yarın için zaman çizelgesi; sıradaki etkinliğe geri sayım | "bugün neler var" |
| 3 | `nowplaying` | TV'de ne oynuyor: uygulama ikonu, başlık, oynat/durdur ve TV sesi | "televizyonda ne var" |
| 4 | `color` | Hue renk ve sıcaklık seçici: halka ve önceden ayarlı renk düğmeleri | "salonu mavi yap" |
| 5 | `quota` | Aylık 1 TB modem kotası: halka grafik, günlük ortalama, ay sonu tahmini | "kotayı göster" |
| 6 | `door` | Kapı ya da kamera anlık görüntüsü (hareket olunca 15 sn) | otomatik |
| 7 | `sports` | Takım skorları ve sıradaki maç (web_ara + önbellek) | "maç kaç kaç" |
| 8 | `settings` | Echo üzerinde dokunmatik ayarlar: uyandırma kelimesi, ekran süresi, gece parlaklığı, varsayılan istasyon | "ayarları aç" |

## Teknik borç
- View Assist `cancel_timer` hatası için upstream'e PR açılmalı.
- `STATIONS` ve `lists.radyo` tek bir kaynaktan üretilmeli; şu an iki yerde tutuluyor.
- Kart için birim testleri yazılmalı: mock hass ve ekran görüntüsü karşılaştırması.
