---
name: expo-chain-tracking
description: JKeeping Expo (React Native + TypeScript) uygulamasında günlük tamamlama, mevcut/en uzun seri hesabı, geçmiş gün düzenleme veya expo-sqlite yerel kalıcılığı üzerinde çalışırken kullan.
---

# JKeeping seri hesabı ve yerel kalıcılık (Expo)

Önce `docs/sistem-tasarimi.md` dosyasını oku. Etkileşim değişiyorsa `docs/ekran-akislari.md` dosyasına da başvur.

- Tamamlanan günleri UTC zaman damgasıyla değil, kullanıcının yerel takvim günü anahtarıyla (`YYYY-MM-DD`) sakla; yaz/kış saati (DST) ve saat dilimi değişimlerinde gün kayması yaşanmasın. Her `(goal_id, day_key)` çifti veritabanında benzersiz (`UNIQUE`) olsun.
- Mevcut seri ve en uzun seriyi veritabanında ayrı sayaç olarak saklamak yerine kayıtlı tamamlanmış günlerden deterministik olarak türet. Bugün henüz tamamlanmadıysa ama dün tamamlandıysa mevcut seri kırılmış sayılmaz (dünden geriye ardışık günler sayılır); bugün tamamlanınca seri +1 artar. Hem bugün hem dün boşsa mevcut seri `0`'dır.
- Gelecek tarihlere tamamlama kaydı yazılmasına izin verme. Günlük işaretleme ve geçmiş gün düzenleme işlemlerini tek servis üzerinden seri kuyrukta ve tek `expo-sqlite` `withTransactionAsync` işlemi içinde yürüt; başarısız yazmada durum tutarlı (`rollback`) kalsın.
- Depo yalnızca cihazda kalsın (ağ çağrısı yok). iOS/Android'de yerel SQLite dosyası, Web'de `expo-sqlite` Web WASM (COOP/COEP başlıkları veya IndexedDB fallback stratejisi netleştirilerek) kullanılır; mobil yedekleme dışı bırakma politikasını koru.
- Değişikliğe bağlı olarak gece yarısı geçişi, ardışık günler, 1 gün atlama (zincir kırılması), geçmiş günü sonradan doldurarak iki zinciri birleştirme, hızlı çift tıklama/dokunma ve başarısız yazma (`rollback`) senaryolarını enjekte edilen `Clock` ile Jest birim testlerinde doğrula.
