# Sistem tasarımı · JKeeping

## Veri modeli (`expo-sqlite` — iOS/Android SQLite + Web WASM)

- `topics`: `id`, `name`, `normalized_name` (benzersiz), `created_at_utc_ms`
- `goals`: `id`, `title`, `topic_id` (nullable), `is_completed`, `completed_at_utc_ms` (nullable), `created_at_utc_ms`
- `goal_checkins`: `id`, `goal_id`, `day_key` (`YYYY-MM-DD`, yerel takvim günü), `created_at_utc_ms` — `UNIQUE(goal_id, day_key)`

## Seri hesaplama kuralları

- Tüm seriler `goal_checkins` kayıtlarından deterministik olarak hesaplanır; ayrı sayaç kolonu tutulmaz.
- **Bugün** değeri soyutlanmış `Clock` üzerinden yerel takvim günü olarak alınır.
- **Mevcut seri:** Bugün işaretliyse bugünden geriye ardışık gün sayısı; bugün boş ama dün işaretliyse dünden geriye ardışık gün sayısı; ikisi de boşsa `0`.
- **En uzun seri:** Hedefe ait tüm sıralı `day_key` kayıtları içindeki en uzun ardışık gün dizisi.
- Gelecek tarihlere (`day_key > today`) kayıt eklenmesine servis katmanında izin verilmez.

## Depolama ve eşzamanlılık

- Tüm yazma işlemleri tek servis kuyruğu ve tek `expo-sqlite` `withTransactionAsync` işlemi içinde çalışır; hata durumunda `rollback` yapılır.
- Ağ çağrısı yoktur. Mobil platformlarda yerel veritabanı yedekleme dışı bırakma politikası uygulanır; Web'de yerel WASM/IndexedDB depolaması kullanılır.

## Temel kabul senaryoları

1. **Ardışık zincir:** 3 ardışık gün işaretlenip uygulama yeniden açıldığında mevcut seri `3`, en uzun seri `3` kalır.
2. **Ertesi gün geçişi:** Dün tamamlanan hedef bugün henüz işaretlenmeden serisini korur; 2 gün atlanınca mevcut seri `0` olur.
3. **Kırılma ve birleşme:** Ortadaki günün işaretini kaldırmak seriyi böler; geri eklemek zinciri yeniden birleştirir.
4. **Gelecek gün koruması:** Gelecek tarihe işaretleme reddedilir.
