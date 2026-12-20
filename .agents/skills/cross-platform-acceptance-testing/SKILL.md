---
name: cross-platform-acceptance-testing
description: JKeeping Expo uygulamasında kabul testi, regresyon kontrolü veya çok platformlu değişiklik incelemesi yaparken kullan.
---

# JKeeping çok platformlu doğrulama (Expo)

`docs/sistem-tasarimi.md` dosyasındaki kabul senaryolarından değişiklikle ilgili olanları seç. Ekran etkileşimleri için `docs/ekran-akislari.md` dosyasına başvur.

- Temel zincir akışında bir hedef için 3 ardışık günü tamamla (enjekte edilen `Clock` veya geçmiş gün düzenleme ile). Depoyu yeniden yüklediğinde mevcut serinin `3 gün`, en uzun serinin `3 gün` ve takvimde 3 bağlı halka olduğunu kontrol et.
- Zincir kırılma ve birleşme senaryosunu test et: ortadaki bir günün işaretini kaldırınca mevcut ve en uzun serinin anında yeniden hesaplandığını, o günü tekrar işaretleyince iki parçanın yeniden tek kesintisiz zincir olarak birleştiğini doğrula.
- Ertesi gün geçişini (`Clock` +1 gün) test et: dün tamamlandıysa bugünün henüz işaretlenmemişken serinin sıfırlanmadığını, 2 gün atlandığında serinin `0 gün` olduğunu ve gelecek güne işaretleme yapılamadığını kontrol et.
- Ekran değiştiyse hem dar (< 720px, mobil) hem geniş (>= 720px, tablet/web/masaüstü) boyutlarda hedef adı, seri bilgisi, birincil tamamlama düğmesi ve zincir takviminin taşmadan göründüğünü, klavye gezinmesinin ve `accessibilityLabel` / `accessibilityRole` etiketlerinin çalıştığını kontrol et.
- Bulgularda beklenen ve gözlenen sonucu belirt. Kaynak kod incelemesi, `npx tsc --noEmit`, `npx expo lint`, `npm test` ve `npx expo export --platform web` / hedef platform kontrollerinden hangilerini çalıştırdığını açıkça yaz.
