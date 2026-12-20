# Ürün özeti · JKeeping

**Çalışma adı** JKeeping  
**Platformlar** iOS · Android · Tablet · Web / PWA · Masaüstü (PWA veya opsiyonel Tauri/Electron)  
**Teknoloji** Expo (React Native + TypeScript + Expo Router) · **İlk sürüm** Çevrimdışı MVP  
**Tasarım ailesi** JKGoingX kardeş uygulaması

## Ürün vaadi

“Bugün de yaptım — 18 gündür zinciri kırmadım.”

JKeeping, kullanıcının her gün tekrarlamak istediği hedeflerini tek dokunuşla işaretlemesini ve kopmayan gün zincirini görmesini sağlar. Motivasyon varsayımı, göz önünde büyüyen kesintisiz bir zinciri bozmama isteğinin günlük sürekliliği kolaylaştırmasıdır.

## MVP özellikleri

| Özellik | Kullanıcının göreceği davranış |
| --- | --- |
| Hedef ve konu | Hedef oluşturur, adını değiştirir ve isterse bir konu altında toplar. Konuyu yeniden adlandırabilir veya silebilir; aynı adlı konu (boşluklar ve büyük/küçük harf yok sayılarak) yeniden oluşturulmaz. |
| Tek dokunuşla / tıkla tamamlama | Hedef satırından bugünü **Tamamla** ile işaretler veya geri alır. |
| Mevcut ve en uzun seri | Hedef listesinde güncel seriyi, detayda hem mevcut seriyi hem en uzun seriyi görür. |
| Zincir takvimi ve geçmiş gün düzenleme | Aylık takvimde ardışık tamamlanan günler bağlı halkalar halinde görünür. Unutulan veya yanlış işaretlenen geçmiş bir güne dokunarak düzeltebilir; seriler anında yeniden hesaplanır. |
| Hedefi tamamlama / yeniden açma | Biten hedefler ayrı **Biten** listesinde saklanır; istenirse geçmişiyle birlikte **Aktif** listesine geri alınır. |
| Hedefi silme | Onay verildiğinde hedef ve tüm gün kayıtları kalıcı olarak silinir. |
| Cihazda saklama | Hesap açmadan ve çevrimdışı çalışır. Kayıtlar yalnızca bu cihazda (Web'de tarayıcı yerel deposunda) tutulur. |

## MVP kapsamı dışı

İstatistik/grafik ekranları, rozetler, bildirimler, kullanıcı hesabı, bulut senkronizasyon, ekip kullanımı ve karmaşık haftalık sıklık kuralları ilk sürüm kapsamı dışındadır.

[Ekranlar ve etkileşimler](ekran-akislari.md) · [Sistem tasarımı](sistem-tasarimi.md) · [Ajan kurulumu](ajan-kurulumu.md)
