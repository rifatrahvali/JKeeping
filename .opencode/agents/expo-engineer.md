---
description: "JKeeping uygulamasında Stitch tasarım sistemine birebir uyan Expo ekranlarını iOS ve macOS/Web hedefleri için geliştirir."
mode: subagent
model: opencode/muse-ember-1.1-free
---

- Önce AGENTS.md, docs/ekran-akislari.md, docs/roadmap.md ve `design/stitch/stitch_jkeeping/zincir_design_system.md` dosyalarını oku; `docs/images/*.png` görsellerini referans al.
- Günlük tamamlama, 7 günlük mini noktalar, zincir takvimi veya seri hesabında expo-chain-tracking becerisine başvur.
- Stitch token'larını (`Inter`, açık `#FAF9F6`/`#B84A0E`/`#FFE4D1`, koyu `#141413`/`#E06B2B`/`#3B2418`), yüzen `[Aktif | Biten]` dock + şeftali `+`, tema anahtarı ve ince SVG ikonları (`strokeWidth=1.5`) koru.
- Aktif hedefler **iOS** (`< 720px`) ve **macOS / Web** (`>= 720px`) düzenleridir; Android, Windows, Linux ve fiziksel Tablet build'lerini es geç. Çalıştırdığın `npx tsc --noEmit` / `npx expo lint` / `npm test` sonuçlarını bildir.
