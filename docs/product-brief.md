# Ürün özeti · JKeeping

**Çalışma adı** JKeeping  
**Platformlar** iOS · Android · Tablet · Web / PWA · Masaüstü (PWA veya opsiyonel Tauri/Electron)  
**Teknoloji** Expo (React Native + TypeScript + Expo Router + `expo-sqlite`) · **İlk sürüm** Çevrimdışı MVP  
**Tasarım kaynağı** Stitch (`design/stitch/stitch_jkeeping/`) — JKGoingX kardeş tasarım dili

## Ürün vaadi

“Bugün de yaptım — 18 gündür zinciri kırmadım.”

JKeeping, kullanıcının her gün tekrarlamak istediği hedeflerini tek dokunuşla işaretlemesini ve kopmayan gün zincirini görmesini sağlar. Giriş, kayıt, profil ve bulut hesabı yoktur; tüm veriler yalnızca cihazda tutulur.

## MVP özellikleri (Stitch 6 ekranına göre)

| Özellik | Kullanıcının göreceği davranış |
| --- | --- |
| Karşılama (`Karşılama`) | Giriş/kayıt/profil/buton olmadan yalnızca zincir simgesi, `JKeeping` başlığı, 5 noktalı zincir motifi ve sağ üstte tema anahtarı. Kısa geçişle `Aktif` (`Bugün`) ekranına geçer. |
| Bugün özeti (`Aktif`) | Üstte `Bugün`, `1/3 tamam` sayacı, `18 gün en uzun` ve tema anahtarı. Hedef satırlarında tek dokunuşla **`✓ Tamamla` / `✓ Yapıldı`** hap düğmesi. Altta `Tüm aktif hedefler (N) ›` bağlantısı ve yüzen `[Aktif \| Biten]` dock + yuvarlak şeftali `+`. |
| Tüm aktif hedefler (`Aktif hedefler`) | `Tümü (N)` / `Kalan (N)` / `Bugün tamam (N)` filtreleri, her satırda **son 7 günlük mini zincir noktaları**, `18/30 gün · 19 Oca` ilerleme özeti ve sağda `18 gün ›`. |
| Hedef detayı ve zincir takvimi (`Kitap okuma`) | Büyük `18 gün` mevcut seri, `En uzun seri · 32 gün`, **`Bugünü tamamla`** hap düğmesi, `•••` menüsü (ad değiştir / bitir / sil) ve aylık bağlantılı **Zincir takvimi**. Geçmiş güne dokunarak işaretleme/kaldırma; gelecek günler kapalı. |
| Yeni hedef (`Yeni hedef`) | `Hızlı fikirler` çipleri, **Başlangıç ve bitiş** tarihleri + **`7 gün` / `21 gün` / `30 gün` / `90 gün`** süre seçimi, isteğe bağlı **Konu** (`Konusuz` / `Yeni konu`) ve **Günlük hatırlatıcı** (`21:00` + anahtar). |
| Biten hedefler ve `Tekrar` (`Biten`) | `N hedef` ve `Toplam X gün` özeti, tamamlanan zincirler (`21/21 gün · 19 Kas – 9 Ara`) ve **`↻ Tekrar`** düğmesi (geçmiş kaydı bozmadan bugünden yeni bir aktif zincir başlatır). |
| Açık / Koyu tema | Her ekranda sağ üstte yer alan ay/güneş simgesiyle `#FAF9F6` açık ve `#141413` koyu tema arasında anlık geçiş; tercih cihazda saklanır. |
| Cihazda saklama | Hesap açmadan ve çevrimdışı çalışır. Kayıtlar yalnızca bu cihazda (Web'de tarayıcı yerel deposunda) tutulur. |

## MVP kapsamı dışı

Giriş/kayıt/profil ekranları, bulut senkronizasyon, ekip kullanımı, rozet/puan/oyunlaştırma, karmaşık istatistik/grafik ekranları, emojiler ve kategori simge kutuları ilk sürüm kapsamı dışındadır.

[Ekranlar ve etkileşimler](ekran-akislari.md) · [Sistem tasarımı](sistem-tasarimi.md) · [Ajan kurulumu](ajan-kurulumu.md)
