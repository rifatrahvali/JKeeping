# JKeeping

JKeeping, kullanıcının günlük hedeflerinde **zinciri kırmadan** ilerlemesini sağlayan, **çok platformlu** (iOS, Android, Tablet, Web/PWA ve opsiyonel Tauri/Electron masaüstü) tek kod tabanlı (**Expo / React Native + TypeScript + Expo Router**) çevrimdışı MVP'dir. Tüm hedef, konu, günlük işaretleme, hatırlatıcı ve tema tercihleri yalnızca cihazda (`expo-sqlite` — SQLite / Web WASM) saklanır. Giriş, kayıt, profil ve bulut senkronizasyonu yoktur.

- Tasarım kaynağı: `design/stitch/stitch_jkeeping/zincir_design_system.md` ve `docs/images/*.png` (6 ekran + Design System).
- Ürün kapsamı için [ürün özetini](docs/product-brief.md) oku.
- Ekran akışları, kesin renk/tipografi token'ları, yüzen alt dock ve duyarlı yerleşim için [ekran akışlarına](docs/ekran-akislari.md) başvur.
- Veri modeli (`expo-sqlite`), yerel gün anahtarı (`YYYY-MM-DD`), hedef süresi (`7/21/30/90 gün`), seri hesabı, `Tekrar` (yeniden başlatma), hatırlatıcı ve tema tercihi kuralları için [sistem tasarımına](docs/sistem-tasarimi.md) başvur.
- Alt ajan ve kurulum ayrıntıları için [ajan kurulumuna](docs/ajan-kurulumu.md) bak.

## Alt ajanlarla çalışma

| Alt ajan | Rol ve sorumluluk |
| --- | --- |
| `product-manager` | Product Manager. Stitch'teki 6 ekranın MVP kapsamı, öncelik, çok platformlu kullanıcı akışı ve kabul ölçütleri. |
| `expo-engineer` | Expo Engineer. Stitch tasarım token'larıyla (`Inter`, `#FAF9F6` / `#141413`, `#B84A0E` / `#E06B2B`) 6 ekran (`Karşılama`, `Aktif`, `Aktif hedefler`, `Kitap okuma`, `Yeni hedef`, `Biten`), açık/koyu tema geçişi, ince SVG ikonlar (`strokeWidth=1.5`), duyarlı yerleşim ve erişilebilirlik. |
| `local-data-engineer` | Local Data Engineer. `expo-sqlite` şeması (`topics`, `goals`, `goal_checkins`, `app_settings`), hedef süre/bitiş tarihi (`7/21/30/90 gün`), günlük hatırlatıcı ayarı, yerel gün bazlı seri hesabı ve `Tekrar` (yeniden başlatma) servisi. |
| `qa-engineer` | QA Engineer. Bağımsız inceleme, Stitch görsel/token uyumu, `tsc`, `expo lint`, Jest/RNTL testleri ve çok platformlu doğrulama. |

Arayüz (`expo-engineer`) ve veri katmanı (`local-data-engineer`) paralel geliştirilecekse önce servis arayüzünü (`src/domain/`) ve dosya sorumluluklarını belirle. QA, değerlendirilebilir bir değişiklik hazır olduğunda incelemeye başlar. Ana ajan entegrasyonu ve son doğrulamayı üstlenir.
