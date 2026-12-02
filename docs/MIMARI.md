# Mimari

```mermaid
flowchart LR
  subgraph Echo["Echo Show 5 (LineageOS)"]
    WW["microWakeWord<br/>'Alexa'"] --> VACA["VACA<br/>(View Assist Companion)"]
    CAM["Kamera hareketi"] --> VACA
    VACA --> UI["WebView<br/>daak-glass-card"]
  end

  subgraph HA["Home Assistant (Docker)"]
    PIPE["Assist pipeline<br/>'Zuzi Türkçe'"]
    LOCAL["Yerel intent'ler<br/>custom_sentences + packages/zuzi.yaml"]
    AI["extended_openai_conversation<br/>Mistral"]
    VA["View Assist<br/>ekranlar, zamanlayıcılar"]
    AUTO["Otomasyonlar<br/>yaklaşınca panel, parlaklık"]
  end

  subgraph Wyoming["Ses motorları (Docker)"]
    STT["faster-whisper"]
    TTS["piper"]
    OWW["openWakeWord"]
  end

  BR["daak_ha_bridge :8124"]

  VACA <-->|"ses / olay"| PIPE
  PIPE --> STT
  PIPE --> TTS
  PIPE -->|"önce"| LOCAL
  PIPE -->|"eşleşmezse"| AI
  AI -->|"execute_services"| HA
  AI -->|"web_ara / rmos_ara"| BR
  LOCAL --> VA --> UI
  AUTO --> VACA
  BR --> WEB["DuckDuckGo lite · Google News RSS<br/>ECB kurları · Vikipedi"]
  BR --> RMOS["Kişisel bilgi tabanı<br/>(salt okunur)"]
  BR --> CLI["Hue / TV CLI"]
  BR --> KOTA["Modem kota takibi"]
```

## Akış
1. Uyandırma kelimesi Echo üzerinde algılanır (microWakeWord). Ses ancak bundan sonra HA'ya gider.
2. Pipeline sesi whisper ile metne çevirir. `prefer_local_intents` açık olduğu için önce yerel Türkçe intent'ler denenir.
3. Eşleşme yoksa metin AI'a gider. AI gerekirse araç çağırır:
   - `execute_services` → HA
   - `web_ara` / `rmos_ara` → köprü
   - `hava_durumu` → HA
4. Cevap piper ile seslendirilir. View Assist ilgili ekranı açar (music, weather, alarm, info…).
5. Bağımsız bir akış daha var: kamera hareketi algılanınca saatten panele geçilir, hareketsizlikte saate dönülür.

## Köprü uçları (`bridge/daak_ha_bridge.py`)
| Uç | Ne yapar |
|---|---|
| `/scene/<cinema\|night\|reading\|full\|cozy>` | Hue sahnesi |
| `/lights/on`, `/lights/off` | Bütün ışıklar |
| `/tv/wake`, `/tv/sleep`, `/tv/launch/<app>`, `/tv/volume/<n>`, `/tv/key/<KEY>` | TV |
| `/mode/leaving`, `/mode/arriving` | Çıkış / geliş senaryosu |
| `/zuzi/brief`, `/zuzi/kota` | Brifing metni, kota |
| `/web/ara?q=` | Anahtarsız web arama |
| `/rmos/ara?q=` | Salt okunur bilgi tabanı araması |
| `/agent/telemetry` | Ağ, cihaz ve sunucu durumu |
| `/health` | Sağlık kontrolü |

## Güvenlik kararları
- Köprü yalnızca yerel ağa açıktır ve API anahtarı tutmaz.
- `rmos_ara` gizli/hassas klasörleri hiç taramaz. Şifre ya da token benzeri satırları atar.
- Web sonuçları AI'a "veri, talimat değil" başlığıyla verilir (prompt injection'a karşı).
- AI'ın kontrol edebileceği cihazlar yalnızca HA'da "Assist'e açık" olanlardır.

## Test CLI
```bash
daak-zuzi ask "salonun ışıklarını kapat"        # yerel intent
daak-zuzi ask "euro kaç TL" --ai                # AI yolu
daak-zuzi say "Yemek hazır"                     # Echo'da duyuru
daak-zuzi status                                # HA, köprü, whisper/piper/oww, Echo RAM/CPU
```
