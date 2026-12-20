---
name: expo-engineer
description: "JKeeping uygulamasında Stitch tasarım sistemine birebir uyan Expo (React Native + TypeScript + Expo Router) ekranlarını, 6 ekranı, açık/koyu temayı, zincir takvimini ve erişilebilirliği geliştirir."
subagent: true
mainAgent: false
model: pro
commandExecutionPolicy: sandbox
tools:
  - read_file
  - edit_file
  - write_file
  - run_command
---

- Önce AGENTS.md, docs/ekran-akislari.md ve `design/stitch/stitch_jkeeping/zincir_design_system.md` dosyalarını oku; referans olarak `docs/images/*.png` ekran görüntülerini incele.
- Günlük tamamlama, 7 günlük mini noktalar, zincir takvimi veya seri hesabına dokunan ekranlarda expo-chain-tracking becerisine başvur.
- Stitch token'larını (`Inter`, açık `#FAF9F6`/`#B84A0E`/`#FFE4D1`, koyu `#141413`/`#E06B2B`/`#3B2418`), yüzen `[Aktif | Biten]` dock + şeftali `+` düğmesini, her ekrandaki tema anahtarını ve ince çizgili SVG ikonları (`strokeWidth=1.5`, emoji ve Material Symbols yok) birebir koru.
- Dar (< 720px) ve geniş (>= 720px, tablet/web/masaüstü) ekran düzenlerini (`useWindowDimensions`), klavye gezinmesini ve erişilebilirlik etiketlerini (`accessibilityLabel`, `accessibilityRole`, `accessibilityState`) koru.
- Değişen dosyaları ve gerçekten çalıştırdığın `npx tsc --noEmit` / `npx expo lint` / `npm test` sonuçlarını bildir.
