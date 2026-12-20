# Ekranlar ve etkileşimler · JKeeping

## Tasarım dili (JKGoingX kardeş uygulaması)

- **Açık tema:** Zemin `#FAF9F6`, yüzey `#FFFFFF`, metin `#111111`, ikincil `#61605C`, vurgu `#B84A0E`, ayırıcı `#E6E4DF`, hap dolgu `#EFECE8`, şeftali vurgu `#FFE4D1`.
- **Koyu tema:** Zemin `#0F0F0E`, yüzey `#161614`, metin `#F5F4F0`, ikincil `#8E8D88`, vurgu `#F59E0B`, ayırıcı `#262522`, hap dolgu `#242320`, bronz vurgu `#50321F`.
- Kart kutuları, emojiler, renkli simge kareleri ve gölgeli karmaşa yoktur; yalnızca bol boşluk ve `1px` yatay ayırıcılar kullanılır.

## Çok platformlu yerleşim

- **Dar ekranlar (< 720px):** Tek sütunlu liste; altta yüzen **Aktif / Biten** hapı ve yanında ayrı yuvarlak `+` düğmesi yer alır. Hedefe dokununca detay ekranına geçilir.
- **Geniş ekranlar (>= 720px):** İki sütunlu master-detail; solda **Aktif / Biten** + `+` ve hedef listesi, sağda seçili hedefin seri özeti ve zincir takvimi açılır.
- **Giriş ve erişilebilirlik:** Dokunma, fare ve klavye gezinmesi (`Tab`, `Enter`, `Space`, `Escape`) eşit desteklenir. Tüm temel hedefler en az `48px` dokunma alanına ve açık `Semantics` etiketlerine sahiptir.

## Ana ekran · Aktif

Her satırda sol tarafta hedef adı (`Kitap okuma ›`) ve mevcut seri (`18 gün seri`), sağ tarafta ise tek dokunuşlu **`✓ Tamamla`** / **`Yapıldı`** hap düğmesi yer alır. Konu tanımlandıysa hedefler konu altında gruplanır.

## Hedef detayı ve zincir takvimi

En üstte hedef adı, büyük puntolu **Mevcut seri** (`18 gün`), altında **En uzun seri** ve **Bugünü tamamla / Tamamlandı** hap düğmesi bulunur. İnce ayırıcının altında aylık **Zincir takvimi** yer alır; ardışık tamamlanan günler yatay çizgilerle birleşerek kesintisiz zincir görünümü oluşturur. Geçmiş bir güne dokunmak o günü işaretler veya kaldırır; gelecek günler devre dışıdır.

## Yeni hedef formu

`Vazgeç` / `Kaydet` üst çubuğu, hedef adı girişi, **Hızlı fikirler** çipleri ve isteğe bağlı **Konu** seçimi içerir.

## Biten

Tamamlanan hedefler ayrı listede görünür; boşken yalın bir boş durum gösterilir. Detay menüsünden **Yeniden aç** ile hedef tüm zincir geçmişiyle **Aktif** listesine döner.
