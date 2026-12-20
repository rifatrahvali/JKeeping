# Sistem tasarımı · JKeeping

## Veri modeli (`expo-sqlite` — iOS/Android SQLite + Web WASM)

- `topics`: `id`, `name`, `normalized_name` (`UNIQUE`), `created_at_utc_ms`
- `goals`: `id`, `title`, `topic_id` (nullable FK), `start_day_key` (`YYYY-MM-DD`), `target_days` (`INTEGER`, varsayılan `30` — ör. `7`, `21`, `30`, `90`), `end_day_key` (`YYYY-MM-DD`, türetilmiş/kayıtlı), `reminder_enabled` (`INTEGER` 0/1), `reminder_time_hhmm` (nullable `HH:MM`, ör. `21:00`), `is_completed` (`INTEGER` 0/1), `completed_at_utc_ms` (nullable), `created_at_utc_ms`
- `goal_checkins`: `id`, `goal_id` (FK), `day_key` (`YYYY-MM-DD`, yerel takvim günü), `created_at_utc_ms` — `UNIQUE(goal_id, day_key)`
- `app_settings`: `key` (`PRIMARY KEY`), `value` — ör. `theme_mode` (`light` | `dark` | `system`)

## Alan kuralları (Stitch tasarımına göre)

- **Seri hesabı:** Tüm seriler `goal_checkins` kayıtlarından deterministik olarak türetilir; ayrı sayaç kolonu tutulmaz.
  - **Mevcut seri:** Bugün işaretliyse bugünden geriye ardışık gün sayısı; bugün boş ama dün işaretliyse dünden geriye ardışık gün sayısı; ikisi de boşsa `0`.
  - **En uzun seri:** Hedefe ait tüm sıralı `day_key` kayıtları içindeki en uzun ardışık gün dizisi.
  - **Son 7 gün mini noktaları:** `Aktif hedefler` ekranı için bugünden geriye son 7 `day_key` değerinin tamamlanma dizisi.
  - **İlerleme özeti:** `completed_days / target_days gün · end_day_key` (ör. `18/30 gün · 19 Oca`).
- **Gelecek gün koruması:** `day_key > today` için işaretleme servis katmanında reddedilir.
- **Süre ve bitiş tarihi:** `end_day_key = start_day_key + target_days` (kullanıcının seçtiği `7`, `21`, `30`, `90` gün çipine göre yerel takvim gününde hesaplanır; DST güvenli).
- **`Tekrar` (yeniden başlatma):** `Biten` ekranındaki `Tekrar` düğmesi eski tamamlanmış kaydı bozmaz; aynı `title`, `topic_id`, `target_days` ve hatırlatıcı ayarlarıyla `start_day_key = today` olan **yeni bir aktif hedef** oluşturur.
- **Hatırlatıcılar:** `reminder_enabled` ve `reminder_time_hhmm` yerel veritabanında saklanır. Gerçek OS bildirim planlaması (`expo-notifications`) platform adaptörü arayüzü arkasında tutulur; Web'de zarifçe devre dışı/bilgi olarak düşer.
- **Tema tercihi:** `app_settings.theme_mode` cihazda kalıcıdır; her ekrandaki ay/güneş anahtarı tek servis çağrısıyla günceller.

## Depolama ve eşzamanlılık

- Tüm yazma işlemleri tek servis kuyruğu ve tek `expo-sqlite` `withTransactionAsync` işlemi içinde çalışır; hata durumunda `rollback` yapılır.
- Ağ çağrısı ve kullanıcı hesabı yoktur. Mobil platformlarda yerel veritabanı yedekleme dışı bırakma politikası uygulanır; Web'de yerel WASM/IndexedDB depolaması kullanılır.

## Temel kabul senaryoları

1. **Ardışık zincir:** 3 ardışık gün işaretlenip uygulama yeniden açıldığında mevcut seri `3`, en uzun seri `3` kalır; `Aktif hedefler` mini 7 gün dizisinde son 3 nokta dolu görünür.
2. **Ertesi gün geçişi:** Dün tamamlanan hedef bugün henüz işaretlenmeden serisini korur; 2 gün atlanınca mevcut seri `0` olur.
3. **Kırılma ve birleşme:** Ortadaki günün işaretini kaldırmak seriyi böler; geri eklemek zinciri yeniden birleştirir.
4. **Süre & `Tekrar`:** `30 gün` hedefi oluşturulduğunda bitiş tarihi doğru hesaplanır; `Biten` listesinden `Tekrar` basıldığında eski hedef korunarak bugünden başlayan yeni aktif hedef açılır.
5. **Tema kalıcılığı:** Tema değiştirilip uygulama yeniden açıldığında seçili açık/koyu tema korunur.
6. **Gelecek gün koruması:** Gelecek tarihe işaretleme reddedilir.
