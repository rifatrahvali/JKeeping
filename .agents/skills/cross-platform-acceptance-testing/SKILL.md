---
name: cross-platform-acceptance-testing
description: JKeeping Expo uygulamasında kabul testi, Stitch tasarım uyumu ve iOS + macOS/Web doğrulaması yaparken kullan (Android/Windows/Tablet build'leri atlanır).
---

# JKeeping doğrulama (iOS + macOS/Web)

`docs/sistem-tasarimi.md` dosyasındaki kabul senaryolarından ve `docs/images/*.png` Stitch referanslarından değişiklikle ilgili olanları seç.

- **Aktif hedefler:** Yalnızca **iOS** (fiziksel cihaz / Simulator) ve **macOS / Web** (tarayıcı / PWA) doğrulanır. Android, Windows, Linux ve fiziksel Tablet build'leri es geçilir.
- Temel zincir akışında bir hedef için 3 ardışık günü tamamla (`Clock` veya geçmiş gün düzenleme ile). Depoyu yeniden yüklediğinde mevcut/en uzun serinin `3 gün`, takvimde 3 bağlı halka ve `Aktif hedefler` 7 günlük mini dizisinde son 3 noktanın dolu olduğunu doğrula.
- Zincir kırılma ve birleşme senaryosunu test et: ortadaki günün işaretini kaldırınca serinin bölündüğünü, geri işaretleyince yeniden tek zincir olarak birleştiğini doğrula.
- Ertesi gün geçişini (`Clock` +1 gün) test et: dün tamamlandıysa bugünün henüz boşken serinin sıfırlanmadığını, 2 gün atlandığında `0 gün` olduğunu ve gelecek güne işaretleme yapılamadığını kontrol et.
- `Yeni hedef` süre (`7/21/30/90 gün`), `Aktif hedefler` filtreleri (`Tümü`/`Kalan`/`Bugün tamam`), `Biten` → `Tekrar` ve açık/koyu tema kalıcılığını doğrula.
- Dar (< 720px, iOS) ve geniş (>= 720px, macOS/Web) boyutlarda taşma olmadığını, Stitch token'larının (`#FAF9F6`/`#141413`, `#B84A0E`/`#E06B2B`, `Inter`, ince SVG ikonlar), klavye gezinmesinin ve `accessibilityLabel`/`accessibilityRole` etiketlerinin çalıştığını kontrol et.
- Bulgularda beklenen ve gözlenen sonucu belirt. `npx tsc --noEmit`, `npx expo lint`, `npm test`, `npx expo export --platform web` ve iOS kontrollerinden hangilerini çalıştırdığını açıkça yaz.
