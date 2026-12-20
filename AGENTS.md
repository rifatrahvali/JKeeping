# JKeeping

JKeeping, kullanıcının günlük hedeflerinde **zinciri kırmadan** ilerlemesini sağlayan, **Expo (React Native + TypeScript + Expo Router)** tabanlı çevrimdışı MVP'dir. Tüm hedef, konu, günlük işaretleme, hatırlatıcı ve tema tercihleri yalnızca cihazda (`expo-sqlite`) saklanır. Giriş, kayıt, profil ve bulut senkronizasyonu yoktur.

- **Aktif build ve doğrulama hedefleri:** **iOS** (fiziksel cihaz + iOS Simulator) ve **macOS / Web** (tarayıcı + macOS PWA, `>= 720px` master-detail).
- **Atlanan build hedefleri:** Android, Windows, Linux ve fiziksel Tablet build'leri şimdilik kapsam dışıdır; kod yine de standart Expo/React Native pratiklerini korur ancak bu platformlar için build/cihaz testi çalıştırılmaz.
- Tasarım kaynağı: `design/stitch/stitch_jkeeping/zincir_design_system.md` ve `docs/images/*.png` (6 ekran + Design System).
- Uygulama planı için [yol haritasını](docs/roadmap.md), ürün kapsamı için [ürün özetini](docs/product-brief.md), ekranlar için [ekran akışlarını](docs/ekran-akislari.md), veri modeli için [sistem tasarımını](docs/sistem-tasarimi.md) ve ajan kurulumu için [ajan kurulumunu](docs/ajan-kurulumu.md) oku.

## Alt ajanlarla çalışma

| Alt ajan | Rol ve sorumluluk |
| --- | --- |
| `product-manager` | Product Manager. Stitch'teki 6 ekranın MVP kapsamı, öncelik, iOS ve macOS/Web akışları ve kabul ölçütleri. |
| `expo-engineer` | Expo Engineer. Stitch tasarım token'larıyla (`Inter`, `#FAF9F6` / `#141413`, `#B84A0E` / `#E06B2B`) 6 ekran, açık/koyu tema geçişi, ince SVG ikonlar (`strokeWidth=1.5`), iOS (`< 720px`) ve macOS/Web (`>= 720px`) yerleşimi ve erişilebilirlik. |
| `local-data-engineer` | Local Data Engineer. `expo-sqlite` şeması (`topics`, `goals`, `goal_checkins`, `app_settings`), hedef süre/bitiş tarihi (`7/21/30/90 gün`), iOS hatırlatıcı adaptörü (Web fallback), yerel gün bazlı seri hesabı ve `Tekrar` servisi. |
| `qa-engineer` | QA Engineer. Bağımsız inceleme, Stitch görsel/token uyumu, `tsc`, `expo lint`, Jest/RNTL testleri ve yalnızca **iOS + macOS/Web** doğrulaması (Android/Windows/Linux/Tablet build'lerini atlar). |

Arayüz (`expo-engineer`) ve veri katmanı (`local-data-engineer`) paralel geliştirilecekse önce servis arayüzünü (`src/domain/`) ve dosya sorumluluklarını belirle. QA, değerlendirilebilir bir değişiklik hazır olduğunda incelemeye başlar. Ana ajan entegrasyonu ve son doğrulamayı üstlenir.
