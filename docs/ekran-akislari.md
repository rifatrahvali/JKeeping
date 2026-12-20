# Ekranlar ve etkileşimler · JKeeping

**Tek doğruluk kaynağı:** `design/stitch/stitch_jkeeping/zincir_design_system.md` ve `docs/images/*.png`.

## Tasarım token'ları

| Token | Açık Tema | Koyu Tema | Kullanım |
| --- | --- | --- | --- |
| `surface` | `#FAF9F6` | `#141413` | Ana zemin |
| `elevated` | `#FFFFFF` | `#1F1E1C` | Dock içindeki aktif hap yüzeyi |
| `on-surface` | `#111111` | `#F5F4F0` | Ana metin |
| `muted` | `#61605C` | `#9E9C96` | İkincil metin ve ikonlar |
| `subtle` | `#C7C5BF` | `#5C5A55` | Gelecek / kaçırılan gün noktaları |
| `divider` | `#E6E4DF` | `#2A2926` | `1px` yatay ayırıcılar |
| `stone` | `#EFECE8` | `#242320` | Nötr hap, girdi ve dock zemini |
| `accent` | `#B84A0E` | `#E06B2B` | Zincir halkaları, aktif seri vurgusu |
| `peach` | `#FFE4D1` | `#3B2418` | `Yapıldı`, seçili çip ve yuvarlak `+` / `✓` dolgusu |
| `on-peach` | `#111111` | `#F5F4F0` | Şeftali yüzey üzerindeki metin/ikon |

- **Tipografi:** **Inter** (`300`, `400`, `500`, `600`). `display-streak`: `44px/50px`, `weight 300`, `-1px`. `headline-lg`: `24px/30px`, `600`. `headline-md`: `18px/24px`, `600`. `title-md`: `17px/22px`, `500`. `section-title`: `16px/22px`, `600`. `body-md`: `14px/20px`, `400`. `label-md`: `13px/18px`, `500`. `label-sm`: `12px/16px`, `500`.
- **Geometri & Hareket:** `page-margin: 24px`, `8px` ritim; haplar `9999px`, input `14px`, bottom sheet `24px`; geçişler `120ms ease-out`.
- **İkonlar:** İnce çizgili vektör SVG (`strokeWidth=1.5`, `react-native-svg` / eşdeğeri). Material Symbols, renkli simge kutuları ve emojiler kullanılmaz.

## Çok platformlu yerleşim

- **Dar ekranlar (< 720px):** Tek sütun; `Aktif` ve `Biten` ekranlarında altta yüzen `[Aktif | Biten]` taş rengi dock ve yanında ayrı yuvarlak şeftali `+` düğmesi.
- **Geniş ekranlar (>= 720px, tablet/web/masaüstü):** İki sütunlu master-detail; solda dock + liste, sağda seçili hedefin seri özeti ve zincir takvimi.
- **Erişilebilirlik:** `Tab`, `Enter`, `Space`, `Escape` klavye desteği; en az `48px` dokunma alanı; açık `accessibilityLabel` / `accessibilityRole` / `accessibilityState`.

## 6 Ekran

1. **Karşılama (`screen-welcome.png`):** Yalnızca sağ üst tema anahtarı, ortada şeftali daire içinde zincir ikonu, `JKeeping` başlığı ve 5 noktalı zincir motifi. Giriş/buton yok; kısa gecikmeyle `Aktif` ekranına geçer.
2. **Aktif / Bugün (`screen-today.png`):** Üstte `Bugün`, `1/3 tamam` hapı, `18 gün en uzun` ve tema anahtarı. Satırlarda `Kitap okuma ›` + `18 gün seri · 19 Oca'a kadar` + **`✓ Tamamla`** / **`✓ Yapıldı`** hapı. Altında `Tüm aktif hedefler (N) ›` bağlantısı ve yüzen dock.
3. **Aktif hedefler (`screen-active-goals.png`):** Geri `<`, başlık `Aktif hedefler`, alt başlık `Tüm liste · 7 günlük seri ve bitişler`, tema anahtarı, şeftali `+`. Filtre çipleri: `Tümü (N)`, `Kalan (N)`, `Bugün tamam (N)`. Her satırda **7 günlük mini zincir noktaları**, `18/30 gün · 19 Oca` ve sağda `18 gün ›`.
4. **Hedef Detay / Zincir Takvimi (`screen-goal-detail.png`):** Geri `<`, ortalı hedef adı, tema anahtarı, `•••` menüsü. Ortada `Mevcut seri`, büyük `18 gün` (`44px Light`), `En uzun seri · 32 gün`, **`Bugünü tamamla`** hapı. İnce çizgi altında `Zincir takvimi` + `< Aralık >`, bağlı halkalı 7 sütunlu aylık takvim (`P S Ç P C C P`), altta `Geçmiş bir günü düzenlemek için dokun.`
5. **Yeni hedef (`screen-new-goal.png`):** Üstte `<`, tema anahtarı, yuvarlak şeftali `✓` kaydet düğmesi. Şeftali zincir simgesi + `Yeni hedef` + açıklama. Çerçeveli girdi (`Örn. Günlük eskiz`), `Hızlı fikirler`, `Başlangıç ve bitiş` kartları + `7 gün / 21 gün / 30 gün / 90 gün` çipleri, `Konu (isteğe bağlı)` (`✓ Konusuz`, `Yeni konu`), `Günlük hatırlatıcı` (`21:00` + toggle).
6. **Biten (`screen-completed.png`):** Üstte `Biten`, `2 hedef` hapı, `Toplam 51 gün`, tema anahtarı. Satırlarda vurgulu onay simgesi, `21/21 gün · 19 Kas – 9 Ara` ve **`↻ Tekrar`** hapı. Alt not: `Tamamlanan zincirler burada saklanır.` Yüzen dock'ta `Biten` aktif.
