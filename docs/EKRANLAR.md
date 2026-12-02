# Ekranlar

Bütün ekranlar tek bir kart (`custom:daak-glass-card`) tarafından çizilir; hangi ekranın gösterileceğini `mode` belirler. Ekran çözünürlüğü 960×480. Cam görünümü sahtedir: yarı saydam katman, ince kenar ve iç parlama. `backdrop-filter` kullanılmaz, çünkü Echo GPU'su bunu kaldıramaz.

| Mod | Nerede | Ne gösterir |
|---|---|---|
| `clock` | `/daak-kontrol/saat`, VA `clock` | Büyük saat, Türkçe tarih, hava. En yakın zamanlayıcı ya da alarm saat hapında görünür. |
| `panel` | `/daak-kontrol/ev` | 8 ışık kartı (dokun = aç/kapa, kaydır = parlaklık), sahne dock'u |
| `music` | VA `music` | İstasyon adı, oynat/durdur, ses kaydırıcısı, 8 istasyon düğmesi |
| `weather` | VA `weather` | Şu anki durum ve 5 gün (Bugün, Yarın, Cmt, Paz…) |
| `timers` | VA `alarm` | En yakın 2 zamanlayıcı/alarm ve "+N daha" rozeti. Alarm kartı: büyük HH:MM, "Yarın · 9 sa 12 dk sonra" |
| `list` | VA `list` | Alışveriş listesi (12'den fazla öğe kayar, boşsa "Liste boş") |
| `info` | VA `info` | Son AI cevabı (uzun metin kayar) |
| `intent` | VA `intent` | Komuttan etkilenen cihazların durum kutucukları (1–4 sütun) |

| | |
|---|---|
| ![saat](screens/clock-timer.png) | ![müzik](screens/music.png) |
| ![hava](screens/weather.png) | ![zamanlayıcı](screens/timers.png) |
| ![liste](screens/list.png) | ![info](screens/info.png) |

## Davranış ayrıntıları
- **Saat hapı:** zamanlayıcı varsa geri sayım gösterir (`mdi:timer-outline`). Yalnızca alarm varsa alarm saatini gösterir (`mdi:alarm`).
- **Zamanlayıcı kartı:** bir ilerleme çubuğu vardır. Alarm kartlarında çubuk gizlenir; süresi dolan alarm "Çalıyor" yazar.
- **Intent kutucukları:** durumlar Türkçeye çevrilir: açık, kapalı, Ulaşılamıyor, Bilinmiyor, Duraklatıldı, Boşta.
- **Hava günleri:** `GUN_K = Paz Pzt Sal Çar Per Cum Cmt`. İlk 3 harf kullanılmaz, çünkü "Cum/Cum" ve "Paz/Paz" çakışır.
- **Geri dönüş:** View Assist ekranları `view_timeout` dolunca saate döner. Panel 60 sn hareketsizlikte saate döner.

## Performans
- Kart tek dosyadır, bağımlılığı yoktur ve görsel indirmez.
- Yalnızca ilgili varlıklar değiştiğinde yeniden çizer; saat her saniye sadece kendi düğümünü günceller.
- Ölçüm: VACA %40–45 CPU, Echo RAM ~926/973 MB. Bu, Android'in normal dolu bellek davranışıdır.
