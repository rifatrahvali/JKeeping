---
name: expo-chain-tracking
description: JKeeping Expo (React Native + TypeScript) uygulamasında günlük tamamlama, seri hesabı, 7 günlük mini zincir, hedef süresi (7/21/30/90 gün), Tekrar, tema tercihi veya expo-sqlite kalıcılığı üzerinde çalışırken kullan.
---

# JKeeping seri hesabı ve yerel kalıcılık (Expo)

Önce `docs/sistem-tasarimi.md` dosyasını oku. Etkileşim değişiyorsa `docs/ekran-akislari.md` dosyasına da başvur.

- Tamamlanan günleri ve hedef başlangıç/bitiş tarihlerini yerel takvim günü anahtarıyla (`YYYY-MM-DD`) sakla; yaz/kış saati (DST) ve saat dilimi değişimlerinde gün kayması yaşanmasın. Her `(goal_id, day_key)` çifti veritabanında benzersiz (`UNIQUE`) olsun.
- Mevcut seri, en uzun seri, son 7 günlük mini nokta dizisi ve `completed/target` özetini veritabanında ayrı sayaç olarak saklamak yerine kayıtlı tamamlanmış günlerden deterministik olarak türet. Bugün boş ama dün tamamlandıysa mevcut seri kırılmış sayılmaz; ikisi de boşsa `0`'dır.
- `end_day_key = start_day_key + target_days` hesabını `7`, `21`, `30`, `90` gün seçenekleri için DST güvenli yerel gün aritmetiğiyle yap. `Biten` listesindeki `Tekrar` işlemi eski hedefi ve geçmişini koruyarak bugünden başlayan yeni bir aktif hedef oluştursun.
- Gelecek tarihlere (`day_key > today`) tamamlama kaydı yazılmasına izin verme. Yazma işlemlerini tek servis üzerinden seri kuyrukta ve tek `expo-sqlite` `withTransactionAsync` işlemi içinde yürüt; başarısız yazmada durum tutarlı (`rollback`) kalsın.
- `theme_mode` tercihini `app_settings` tablosunda, hatırlatıcı ayarlarını (`reminder_enabled`, `reminder_time_hhmm`) `goals` tablosunda cihazda sakla. Gerçek OS bildirimlerini platform adaptörü arkasında tut (Web'de zarif fallback).
- Gece yarısı geçişi, 1 gün atlama (kırılma), geçmiş günü doldurarak iki zinciri birleştirme, `Tekrar`, süre/bitiş hesabı, tema kalıcılığı ve `rollback` senaryolarını enjekte edilen `Clock` ile Jest birim testlerinde doğrula.
