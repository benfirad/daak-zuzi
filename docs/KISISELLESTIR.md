# Echo'nu kişiselleştir

Alexa uygulamasındaki "Cihazınızı kişiselleştirin" ekranının Zuzi karşılığı. Her ayar tek bir dosyada, tek bir yerde durur.

| Ne değiştirmek istiyorsun | Dosya | Nerede |
|---|---|---|
| Radyo istasyonları | kart + cümleler | `STATIONS` ve `lists.radyo` |
| Paneldeki ışıklar | kart | `LIGHTS` |
| Sahne dock'u | kart | `SCENES` |
| Oda adları | cümleler | `lists.oda` |
| TV uygulamaları | cümleler + köprü | `lists.uygulama` |
| Uyandırma kelimesi | VACA / install | `install_zuzi_wakeword.sh` |
| AI kişiliği ve araçlar | `ai/zuzi-agent.json` | `prompt`, `functions` |
| Ana ekran, panel zamanlaması | `automations.echo.yaml` | hareket otomasyonları |
| Gece/gündüz ekran parlaklığı | `automations.echo.yaml` | parlaklık otomasyonları |
| Renkler ve cam görünümü | kart | `CSS` içindeki değişkenler |

---

## 1. Radyo istasyonları
İstasyonu iki yere eklemen gerekir.

**Ekrandaki düğmeler:** `homeassistant/www/daak-glass/daak-glass-card.js`
```js
const STATIONS = [
  ["Power Türk", "https://listen.powerapp.com.tr/powerturk/mpeg/icecast.audio"],
  // ["Görünen ad", "akış URL'si (mp3 / aac / m3u8)"],
];
```

**Sesli komut:** `homeassistant/custom_sentences/tr/zuzi.yaml` → `lists.radyo`
```yaml
- in: "(power türk|pavır türk|power turk)"   # söylenebilecek tüm biçimler
  out: "https://listen.powerapp.com.tr/powerturk/mpeg/icecast.audio"
```
Çalan istasyonun adı `input_text.zuzi_radyo` içinde tutulur. Müzik ekranı başlığı ve "ne çalıyor" cevabı buradan gelir.

> Not: Echo'nun ExoPlayer'ı HLS (`.m3u8`) ve icecast akışlarını çalar. `streamtheworld` için `livestream-redirect/<KOD>.mp3` biçimini kullan.

## 2. Işıklar ve paneller
```js
const LIGHTS = [
  ["light.salon_salon", "Tüm Salon", "mdi:sofa-outline"],   // [entity_id, ad, mdi ikon]
  ...
];
```
- Panel 2×4 ızgaradır; 8 karta kadar en iyi görünür.
- Bir karta dokunmak ışığı açar/kapatır. Yatay kaydırmak parlaklığı ayarlar.
- İkonları [Material Design Icons](https://pictogrammers.com/library/mdi/) sitesinden seçebilirsin.

## 3. Sahne dock'u
```js
const SCENES = [
  ["Sinema", "mdi:movie-open-outline", "rest_command", "daak_hue_cinema"],  // [ad, ikon, domain, servis]
];
```
Herhangi bir HA servisi çalışır, örneğin `["Film", "mdi:movie", "scene", "turn_on"]`. Sahnenin sesli karşılığı `zuzi.yaml` içindeki `ZuziSinemaModu` / `ZuziGeceModu` gibi intent'lerdir.

## 4. Oda adları
`lists.oda` içinde Türkçe çekimli biçimler bir oda anahtarına eşlenir (`out: salon`). Paket bu anahtarı `light.<out>_*` biçiminde HA alanına çevirir. Yeni oda eklemek için yeni bir `in/out` satırı yeterlidir.

## 5. Uyandırma kelimesi
- Varsayılan: **Alexa**. Echo üzerinde microWakeWord ile çalışır; hafiftir ve sunucuya ses gitmez.
- Kendi kelimeni kullanmak için:
  ```bash
  install/install_zuzi_wakeword.sh /yol/zuzi.tflite   # openWakeWord modeli
  ```
  Ardından VACA cihaz ayarlarında `openwakeword_rt → zuzi` seç.
- Echo yeniden bağlandığında seçilen kelime otomasyonla geri yüklenir. Bunu `automations.echo.yaml` içindeki "Uyandırma Kelimesini Koru" otomasyonu yapar.

## 6. AI kişiliği
`ai/zuzi-agent.json` → `prompt`:
- Dil, hitap ve cevap uzunluğu burada tanımlıdır ("kısa, sesli okunacak, Türkçe").
- Ev konumu, saat dilimi ve AI'a gösterilen cihaz listesi de prompt içindedir.
- Kural: AI, araç çağırmadan "açtım" diyemez. Bu kural bir test hatası sonucu eklendi.

Araçlar `functions` içindedir:

| Araç | Ne yapar |
|---|---|
| `execute_services` | HA servisi çağırır (ışık, medya, ekran) |
| `web_ara` | `bridge /web/ara` → DuckDuckGo lite + Google News RSS + ECB kurları + Vikipedi |
| `hava_durumu` | `weather.get_forecasts` |
| `rmos_ara` | Kişisel bilgi tabanında salt okunur arama (gizli klasörleri hiç taramaz) |

Model `chat_model` alanında belirlenir. OpenAI uyumlu her uç nokta çalışır; API anahtarı HA arayüzünden girilir.

## 7. Ekran davranışı
- **Yaklaşınca panel:** kamera hareketi algılanınca `/daak-kontrol/ev` açılır.
- **Saate dönüş:** 60 sn hareket ya da dokunma yoksa ekran saate döner. Süre "Hareketsiz Kalınca Saate Dön" otomasyonundaki `for: seconds: 60` ve `total_seconds() > 60` değerleridir.
- **Parlaklık:** gece yumuşak, sabah tam parlaklık. Saatler parlaklık otomasyonlarındadır.
- **View Assist ekranları** (müzik, hava, alarm, liste, info, intent) `view_timeout` dolunca ana ekrana (`HOME`) döner.

## 8. Renkler
Kartın `CSS` bloğundaki değişkenler: `--glass` (cam dolgusu), `--glass-hi` (iç parlama), `--edge` (ince kenar), `--warm` (sıcak vurgu), `--r` (köşe yarıçapı). Arka plan statik bir degradedir; görsel indirilmez, bu da Echo'nun RAM'ini korur. Duvar kâğıdı eklemek istersen küçük bir WebP (< 100 KB) kullan.

## 9. Varlık adlarını uyarlama
Kartın başındaki sabitler kendi kurulumuna göre değiştirilmelidir:
```js
const PLAYER = "media_player.<vaca>_media_player";
const MVOL   = "number.<vaca>_music_volume";
const VA     = "sensor.<view_assist_cihazın>";
const TODO   = "todo.shopping_list";
const WEATHER = "weather.<hava>";
const HOME   = "/daak-kontrol/saat";
```
