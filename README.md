# BL4S 2027 deney fikirleri

CERN Beamline for Schools 2027 için üç ana deneyin ve sekiz yedek deneyin sitesi. Düz HTML; derleme adımı yoktur, `index.html` ana sayfadır.

- `00-termoakustik/` ile `10-radyo-cherenkov/`: her fikrin sayfası, sunumu (HTML ve PowerPoint) ve 3B simülasyonu
- Ana deneyler `00`, `01` ve `05`; diğer sekizi `yedekler/` sayfasında listelenir
- `laboratuvar/`: bütün deneylerin aynı salonda durduğu gezilebilir 3B laboratuvar; `laboratuvar/index.html#sunum` üç ana deneyin sunumunu doğrudan açar
- `belgeler/`: PDF belgeler
- `assets/`: stil, yazı tipleri ve görseller

## Vercel ayarı

Framework Preset: **Other**. Build Command ve Output Directory boş kalır.

## Arama motorları

Site arama sonuçlarında çıkmasın diye iki yerde `noindex` var: `vercel.json` içindeki `X-Robots-Tag` başlığı ve her HTML dosyasındaki `<meta name="robots" content="noindex, nofollow">` satırı. Siteyi aramaya açmak için ikisini de kaldırın.

`noindex` siteyi gizlemez, bağlantısı olan herkes açabilir.
