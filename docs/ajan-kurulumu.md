# JKeeping alt ajanları

| Alt ajan | Görev | Antigravity | Codex | OpenCode |
| --- | --- | --- | --- | --- |
| `product-manager` | MVP kapsamı, çok platformlu kullanıcı akışı ve kabul ölçütleri | `flash` | `gpt-6.3-astra` (`low`) | `opencode/muse-ember-1.1-free` |
| `expo-engineer` | Expo (React Native + TypeScript + Expo Router) ekranları, duyarlı yerleşim ve zincir takvimi | `pro` | `gpt-6.3-astra` (`low`) | `opencode/muse-ember-1.1-free` |
| `local-data-engineer` | `expo-sqlite` (SQLite/Web WASM), yerel depo, zincir servisi ve seri hesapları | `pro` | `gpt-6.3-astra` (`low`) | `opencode/muse-ember-1.1-free` |
| `qa-engineer` | Bağımsız inceleme, TypeScript/lint, Jest testleri ve platform doğrulaması | `flash` | `gpt-6.3-astra` (`low`) | `opencode/muse-ember-1.1-free` |

## Ortak beceriler (Skills)

Üç araç da (Antigravity, Codex, OpenCode) proje kökündeki `.agents/skills/` altındaki standart becerileri okur:
- `mvp-planning` — MVP kapsamı, öncelik ve kabul ölçütleri
- `expo-chain-tracking` — Yerel gün anahtarı (`YYYY-MM-DD`), seri hesabı, geçmiş gün düzenleme ve `expo-sqlite` kalıcılığı
- `cross-platform-acceptance-testing` — Kabul senaryoları, zincir kırılma/birleşme regresyonu ve çok platformlu doğrulama

## Geliştirme ortamı kontrolü

```bash
npx tsc --noEmit
npx expo lint
npm test
npx expo export --platform web
```

## İlk deneme

Projeyi çalışma alanı olarak açıp ana ajana şu isteği verebilirsin:

> `product-manager` alt ajanını kullanarak 1. geliştirme diliminin kabul ölçütlerini netleştir; ardından `local-data-engineer` ve `expo-engineer` için dosya kapsamını belirle.
