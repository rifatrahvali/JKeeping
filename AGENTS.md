# JKeeping

JKeeping, kullanıcının günlük hedeflerinde **zinciri kırmadan** ilerlemesini sağlayan, **çok platformlu** (iOS, Android, Tablet, Web/PWA ve istenirse Tauri/Electron üzerinden Masaüstü) tek kod tabanlı (**Expo / React Native + TypeScript**) çevrimdışı MVP'dir. Tüm hedef ve gün kayıtları yalnızca cihazda saklanır. Uygulama hedef ve konu yönetimi, tek dokunuşla/tıkla günlük tamamlama, seri (mevcut ve en uzun zincir) hesabı, zincir takvimi üzerinden geçmiş gün düzenleme, hedefi tamamlama/yeniden açma ve kalıcı geçmişi kapsar.

- Ürün kapsamı için [ürün özetini](docs/product-brief.md) oku.
- Çok platformlu Expo ekranları, JKGoingX kardeş tasarım dili ve duyarlı yerleşim için [ekran akışlarına](docs/ekran-akislari.md), veri modeli (`expo-sqlite` — SQLite + Web WASM), yerel gün anahtarı (`YYYY-MM-DD`), seri hesaplama kuralları ve platform depolama sınırları için [sistem tasarımına](docs/sistem-tasarimi.md) başvur.
- Alt ajan ve kurulum ayrıntıları için [ajan kurulumuna](docs/ajan-kurulumu.md) bak.

## Alt ajanlarla çalışma

Kullanıcı işi alt ajanlara dağıtmak istediğinde, göreve uygun rolleri seç.

| Alt ajan | Rol ve sorumluluk |
| --- | --- |
| `product-manager` | Product Manager. MVP kapsamı, öncelik, çok platformlu kullanıcı akışı ve kabul ölçütleri. |
| `expo-engineer` | Expo Engineer. Expo Router / React Native ekranları, duyarlı (mobil/tablet/web/masaüstü) yerleşim, zincir takvimi, klavye/erişilebilirlik ve servis entegrasyonu. |
| `local-data-engineer` | Local Data Engineer. `expo-sqlite` (iOS/Android SQLite ve Web WASM), cihaz içi kalıcılık, zincir/seri servisi ve yerel gün bazlı seri hesapları. |
| `qa-engineer` | QA Engineer. Bağımsız inceleme, TypeScript/lint, Jest/RNTL birim-bileşen testleri ve çok platformlu doğrulama. |

Arayüz (`expo-engineer`) ve veri katmanı (`local-data-engineer`) paralel geliştirilecekse önce servis arayüzünü (`src/domain/`) ve dosya sorumluluklarını belirle. QA, değerlendirilebilir bir değişiklik hazır olduğunda incelemeye başlar. Ana ajan entegrasyonu ve son doğrulamayı üstlenir.
