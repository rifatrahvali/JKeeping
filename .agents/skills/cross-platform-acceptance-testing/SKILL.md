---
name: cross-platform-acceptance-testing
description: JKeeping Expo uygulamasında kabul testi, Stitch tasarım uyumu, regresyon kontrolü veya çok platformlu değişiklik incelemesi yaparken kullan.
---

# JKeeping çok platformlu doğrulama (Expo)

`docs/sistem-tasarimi.md` dosyasındaki kabul senaryolarından ve `docs/images/*.png` Stitch referanslarından değişiklikle ilgili olanları seç.

- Temel zincir akışında bir hedef için 3 ardışık günü tamamla (`Clock` veya geçmiş gün düzenleme ile). Depoyu yeniden yüklediğinde mevcut/en uzun serinin `3 gün`, takvimde 3 bağlı halka ve `Aktif hedefler` 7 günlük mini dizisinde son 3 noktanın dolu olduğunu doğrula.
- Zincir kırılma ve birleşme senaryosunu test et: ortadaki günün işaretini kaldırınca serinin bölündüğünü, geri işaretleyince yeniden tek zincir olarak birleştiğini doğrula.
- Ertesi gün geçişini (`Clock` +1 gün) test et: dün tamamlandıysa bugünün henüz boşken serinin sıfırlanmadığını, 2 gün atlandığında `0 gün` olduğunu ve gelecek güne işaretleme yapılamadığını kontrol et.
- `Yeni hedef` süre (`7/21/30/90 gün`), `Aktif hedefler` filtreleri (`Tümü`/`Kalan`/`Bugün tamam`), `Biten` → `Tekrar` (eski kayıt korunur, yeni aktif zincir bugünden başlar) ve açık/koyu tema kalıcılığını doğrula.
- Dar (< 720px) ve geniş (>= 720px) boyutlarda taşma olmadığını, Stitch token'larının (`#FAF9F6`/`#141413`, `#B84A0E`/`#E06B2B`, `Inter`, ince SVG ikonlar), klavye gezinmesinin ve `accessibilityLabel`/`accessibilityRole` etiketlerinin çalıştığını kontrol et.
- Bulgularda beklenen ve gözlenen sonucu belirt. `npx tsc --noEmit`, `npx expo lint`, `npm test` ve `npx expo export --platform web` / hedef platform kontrollerinden hangilerini çalıştırdığını açıkça yaz.
