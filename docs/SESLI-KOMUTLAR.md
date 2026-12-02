# Sesli komutlar

Önce "Alexa" de (ya da kendi uyandırma kelimeni), sonra komutu söyle. Baştaki "Zuzi" isteğe bağlıdır. Köşeli parantez `[ ]` içindekiler söylenmese de olur.

Önce yerel komutlar çalışır. Bunlar anında, internetsiz ve AI'sızdır. Eşleşmeyen her cümle AI'a (Mistral) gider. AI web'de arar, hava servisini sorgular ve cihazları da kontrol edebilir.

## Işıklar
| Söyle | Ne olur |
|---|---|
| "salonun ışıklarını aç" / "yatak odası lambasını kapat" | Odadaki ışıklar açılır ya da kapanır |
| "ışıkları aç" / "tüm ışıkları kapat" | Bütün ışıklar |
| "salon ışıklarını yüzde 40 yap" | Parlaklık ayarlanır |
| "ışıkları kıs" / "ışıkları biraz aç" | Parlaklık ±%30 |
| "sinema modunu aç", "gece modu", "okuma modu", "rahat mod" | Hue sahneleri |
| "kitaplık ışığının parlaklığını yüzde 90 yap" | AI `execute_services` ile yapar |

Odalar: salon / oturma odası, yatak odası, merdiven, çalışma odası (ofis).

## Müzik ve radyo
| Söyle | Ne olur |
|---|---|
| "Power Türk aç", "TRT FM çal", "Kafa Radyo aç" | İstasyon çalar ve müzik ekranı açılır |
| "radyo aç" | Son çalınan istasyon ya da varsayılan |
| "ne çalıyor" | İstasyon adını söyler |
| "müziği durdur" / "sus" / "yeter" | Durur |
| "müzik ekranını göster" | Müzik ekranını açar |
| "sesi 6 yap", "sesi aç", "sesi kıs" | Echo ses seviyesi (1–10) |

İstasyonlar: Power Türk, Fenomen Türk, Radyo Fenomen, Kafa Radyo, TRT FM, Joy Türk, Cadena SER, Los 40.

## Alarm ve zamanlayıcı
| Söyle | Ne olur |
|---|---|
| "10 dakika zamanlayıcı kur", "2 saatlik sayaç başlat" | Zamanlayıcı kurulur (1–180 sn/dk/saat) |
| "saat 7 30 alarm kur", "beni saat 7'de uyandır" | Alarm kurulur; saat geçtiyse ertesi güne kurar |
| "yarın sabah 9'a alarm kur", "saat 22 alarm kur" | 24 saat biçimi desteklenir |
| "ne kadar kaldı" / "alarma ne kadar var" | "Alarm 07:30 için kurulu, 9 saat 12 dakika kaldı" |
| "zamanlayıcıyı iptal et" / "alarmları sil" | Hepsini iptal eder |

## Bilgi
| Söyle | Ne olur |
|---|---|
| "hava nasıl", "yarın yağmur yağacak mı" | Yerel hava servisi |
| "hava durumunu göster" | 5 günlük hava ekranı |
| "günaydın" / "günün özeti" | Brifing: saat, hava, takvim, kota |
| "saat kaç", "bugün ayın kaçı" | Yerel cevap |
| "güneş ne zaman batacak" | Gün doğumu ve batımı |
| "neredeyiz" | Ev konumu |
| "son cevabı göster" / "ne dedin" | Son AI cevabı ekranda gösterilir |
| her şey ("Galatasaray dün kazandı mı", "euro kaç TL") | AI → `web_ara` |

## TV
| Söyle | Ne olur |
|---|---|
| "televizyonu aç/kapat" | TV uyandırma / uyku |
| "televizyonda YouTube aç" (Stremio, Disney, Nuvio, TOD, TV+) | Uygulama başlar |
| "televizyonun sesini 20 yap", "televizyonu sessize al" | TV sesi |
| "filmi durdur" / "filme devam et" | Oynat / duraklat |

## Liste ve ev
| Söyle | Ne olur |
|---|---|
| "listesine süt ekle" | Alışveriş listesine eklenir |
| "alışveriş listemi oku" | Okur ve liste ekranını gösterir |
| "eve geldim" / "ben çıkıyorum" | Rahat sahne, ya da her şeyi kapatır |
| "kontrol panelini aç", "saati aç" | Ekran geçişi |
| "ekranı kapat/aç" | Echo ekranı |
| "kotamız ne durumda" | Mobil modem kota takibi (aylık 1 TB) |
| "evde kim var", "ağda kim bağlı", "sunucu durumu", "flip şarjı kaç" | Ev ağı ve cihaz telemetrisi |
| "neler yapabilirsin" | Kısa yardım |

---
Tam cümle listesi: [`homeassistant/custom_sentences/tr/zuzi.yaml`](../homeassistant/custom_sentences/tr/zuzi.yaml). Komutların yaptığı işler: [`homeassistant/packages/zuzi.yaml`](../homeassistant/packages/zuzi.yaml).
