# Test raporu — 2026-12-02

Testler gerçek Echo Show 5 üzerinde ve mock HA ortamında yapıldı:
- **Echo:** `daak-zuzi ask` ile komut gönderildi, `adb screencap` ile ekran görüntüsü alındı.
- **Mock:** iframe içinde sahte `hass` nesnesi ve `ha-icon` taklidiyle kart render edildi. Bu yöntemle uç durumlar (boş liste, uzun metin, 12'den fazla öğe) zorlandı.

## Senaryolar
| # | Senaryo | Ortam | Sonuç |
|---|---|---|---|
| 1 | Radyo aç / durdur / "ne çalıyor", müzik ekranı | Echo | ✅ |
| 2 | Müzik ekranı ikon hizası | Echo | ✅ (düzeltildi) |
| 3 | "saat 7 30 alarm kur" | Echo | ✅ (düzeltildi) |
| 4 | "beni saat 7'de uyandır", "8de", "saat 22", "yarın sabah 9'a" | Echo | ✅ (yeni cümleler) |
| 5 | 10 sn ve 2 saat zamanlayıcı, geri sayım hapı | Echo | ✅ |
| 6 | Birden fazla zamanlayıcı ve alarm, "+1 daha" rozeti | Echo | ✅ |
| 7 | "ne kadar kaldı" (alarm + zamanlayıcı) | Echo | ✅ (düzeltildi) |
| 8 | "zamanlayıcıyı iptal et" (birden fazla) | Echo | ✅ (düzeltildi) |
| 9 | Hava ekranı 5 gün | Echo | ✅ (düzeltildi) |
| 10 | "son cevabı göster" → info ekranı | Echo | ✅ (yeni) |
| 11 | AI ile cihaz kontrolü ("kitaplık %90") | Echo | ✅ (düzeltildi) |
| 12 | Intent ekranı 4 ve 2 kutucuk, ulaşılamayan cihaz | Mock | ✅ (düzeltildi) |
| 13 | Info: uzun ve kısa mesaj | Mock | ✅ |
| 14 | Liste: 12'den fazla öğe ve boş liste | Mock | ✅ |
| 15 | Zamanlayıcı ekranı boşken | Mock | ✅ |
| 16 | Web soruları (haber, skor, döviz) | Echo | ✅ |
| 17 | Sağlık: HA, köprü, whisper/piper/openwakeword | Sunucu | ✅ |

## Bulunan ve düzeltilen hatalar
| Hata | Neden | Çözüm |
|---|---|---|
| "7 30 alarm" 19:30'a kuruldu | View Assist am/pm olmayan saati bir sonraki 12 saatlik dilime kaydırıyor | Saat her zaman `HH:MM am/pm` biçiminde gönderiliyor; geçmiş saat için "yarın" deniyor |
| İptal komutu tek zamanlayıcıyı siliyordu | View Assist `cancel_timer(entity_id)` ilk eşleşmede dönüyor (upstream hatası) | Bütün zamanlayıcılar id ile tek tek iptal ediliyor (`repeat for_each`) |
| İptal sonrası "zamanlayıcı yoktu" dedi | Cevap metni, eylemlerden sonra render ediliyor | Sabit cevap metni kullanılıyor |
| AI "ışıkları kapatıyorum" dedi ama bir şey yapmadı | AI'ın cihaz aracı yoktu | `execute_services` aracı eklendi, cihaz listesi prompt'a kondu, "araçsız yaptım deme" kuralı eklendi |
| Hava günleri "Cum, Cum, Paz, Paz" | İlk 3 harf alınıyordu: Cuma/Cumartesi, Pazar/Pazartesi aynı | `GUN_K` kısaltma tablosu ve Bugün/Yarın etiketi |
| Intent kutucuğunda ham "unavailable" | Çeviri eksikti | Durumlar Türkçeye çevriliyor |
| Müzik ikonları kayık | `ha-icon` satır içi hizalanıyordu | Flex ile ortalandı |
| Kalan süre "0 saat 5 dakika" | Biçim kaba | Saat/dakika/saniye ayrımı; alarm için "HH:MM için kurulu" |

## Operasyon dersi
- **Çalışan HA'nın SQLite DB'sine host tarafından erişme.** Docker bind-mount'ta WAL kilitleri paylaşılmaz; host'taki `sqlite3` okuması recorder DB'sini bozdu. Recorder sıfır bir DB ile yeniden başlatıldı ve yaklaşık 1,5 günlük geçmiş kayboldu.
- Doğru yöntem: konteyner içinden okumak, `docker exec <ha> sqlite3 "file:/config/home-assistant_v2.db?mode=ro"`.
- `.storage` dosyaları yalnızca HA durdurulmuşken düzenlenir.
