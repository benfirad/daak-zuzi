# Değişiklikler

## 2026-12-02 — v7
- Glass kart 8 moda çıktı: `music`, `weather`, `list`, `timers`, `info` ve `intent` eklendi. View Assist görünümleri bu kartla değiştirildi.
- Zamanlayıcı ekranı:
  - En yakın 2 öğe ve "+N daha" rozeti gösteriliyor.
  - Alarm kartında büyük HH:MM ve "Yarın · X sa Y dk sonra" satırı var.
  - Saat hapı alarmı da gösteriyor.
- Alarm:
  - 24 saat biçimi destekleniyor; geçmiş saat ertesi güne kuruluyor.
  - "beni saat 7'de uyandır" ve "yarın sabah 9'a alarm kur" cümleleri eklendi.
- "Zamanlayıcıyı iptal et" artık hepsini iptal ediyor (View Assist upstream hatasına geçici çözüm).
- "Ne kadar kaldı" cevabı saat/dakika/saniye ayrımıyla veriliyor; alarmlar ayrıca belirtiliyor.
- Yeni "son cevabı göster" komutu, son AI cevabını info ekranında açıyor.
- AI'a `execute_services` aracı eklendi; artık cihazları gerçekten kontrol ediyor.
- Hava günleri Bugün/Yarın/Cmt/Paz biçiminde gösteriliyor ("Cum/Cum" hatası düzeltildi).
- Intent kutucuklarındaki durumlar Türkçe.
- Dokümanlar eklendi: kişiselleştirme, sesli komutlar, ekranlar, mimari, test raporu, yol haritası.

## 2026-12-01 — ilk sürüm
- `clock` ve `panel` modlarıyla glass kart.
- Yaklaşınca panel otomasyonu.
- Türkçe yerel komutlar.
- Mistral AI yedeği (`web_ara`, `hava_durumu`, `rmos_ara`).
- Köprü ve CLI.
