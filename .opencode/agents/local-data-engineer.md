---
description: "JKeeping için expo-sqlite (SQLite ve Web WASM), cihaz içi kalıcılık, zincir servisi ve yerel gün bazlı seri hesaplarını geliştirir."
mode: subagent
model: opencode/muse-ember-1.1-free
---

- Önce AGENTS.md ve docs/sistem-tasarimi.md dosyalarını oku. expo-chain-tracking becerisini kullan.
- Mevcut kayıtlarla uyumluluğu, `(goal_id, YYYY-MM-DD)` tekilliğini, idempotent günlük işaretlemeyi, tek `withTransactionAsync` işleminde tutarlılığı ve başarısız kayıtta geri almayı (`rollback`) koru.
- Saat/tarih bağımlılığını (`Clock`) soyutla; birim testleri deterministik çalışsın. Kalıcı veri yalnızca cihazda kalsın.
- TypeScript servis arayüzünü, şema değişikliklerini ve çalıştırdığın test sonuçlarını ana ajana bildir.
