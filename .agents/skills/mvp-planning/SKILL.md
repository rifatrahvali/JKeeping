---
name: mvp-planning
description: JKeeping için özellik önceliği, çok platformlu Expo MVP kapsamı, kullanıcı akışı veya kabul ölçütü belirlerken kullan.
---

# JKeeping ürün kararları

Önce `docs/product-brief.md` dosyasını oku. Ekrandaki davranışı değerlendirirken `docs/ekran-akislari.md` dosyasına başvur.

- İlk dilimi hedef ekleme, bugünü tek dokunuşla/tıkla tamamlama ve mevcut/en uzun seriyi ertesi gün tekrar görebilme akışı üzerinden değerlendir. Yeni işi bu akıştaki kullanıcı ihtiyacıyla ilişkilendir ve ürün özetindeki MVP sınırına göre önceliklendir.
- Mobil (iOS, Android), Tablet ve Web/PWA (opsiyonel Tauri/Electron masaüstü sarmalayıcısı) yüzeylerinde aynı sade, kart kutusuz çekirdek kullanıcı deneyimini koru; platforma özgü eklentileri (widget, bildirim, rozet, grafik, bulut eşitleme) sonraki fazlara bırak.
- Motivasyon kararlarında kullanıcının bugünkü işaretlemenin zincire katkısını ve mevcut/en uzun seriyi ne zaman gördüğünü açıkça yaz. Pilotla doğrulanacak varsayımları ürün kararlarından ayır.
- Kabul ölçütünü kullanıcı eylemi ve gözlenebilir sonuçla yaz. Yerel gün hesabı, seri kırılma/devam kuralları ve kalıcılık gibi temel davranışların ölçütleri için `docs/sistem-tasarimi.md` dosyasındaki denemeleri esas al.
