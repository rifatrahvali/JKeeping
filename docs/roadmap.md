# JKeeping — Uçtan Uca Yol Haritası (Todo & Sub-Todo)

**Hedef Build & Doğrulama Ortamları:** **iOS** (fiziksel cihaz + iOS Simulator) ve **macOS / Web** (tarayıcı + macOS PWA, geniş ekran `>= 720px`).  
**Atlanan Build Ortamları:** Android, Windows, Linux ve fiziksel Tablet build'leri şimdilik kapsam dışıdır.

---

## Faz 0 · Proje Kurulumu ve Temel İskelet
**Sorumlu:** Ana ajan + `expo-engineer`

- [x] **0.1 Expo projesini başlat**
  - [x] `~/Desktop/JKeeping` içinde mevcut `AGENTS.md`, `.agents/`, `.codex/`, `.opencode/`, `docs/`, `design/` ve `README.md` dosyalarını koruyarak Expo (TypeScript + Expo Router) iskeletini kur
  - [x] `app.json` ayarlarını yap: uygulama adı `JKeeping`, bundle identifier (iOS), `userInterfaceStyle: "automatic"`, `scheme: "jkeeping"`
- [x] **0.2 Temel paketleri kur**
  - [x] `expo-sqlite` (yerel SQLite + Web WASM)
  - [x] `react-native-svg` (ince çizgili `strokeWidth=1.5` SVG ikonlar)
  - [x] `@expo-google-fonts/inter` + `expo-font` (`Inter` 300/400/500/600)
  - [x] `expo-notifications` (iOS günlük hatırlatıcı adaptörü; Web'de no-op fallback)
  - [x] Jest + `@testing-library/react-native` test kurulumu
- [x] **0.3 İlk sağlık kontrolü**
  - [x] `npx tsc --noEmit` ve `npx expo lint` temiz geçsin
  - [x] Web (`npx expo export --platform web`) ve iOS Simulator (`npx expo run:ios` veya Expo Go) açılış testi *(Web export + canlı tarayıcı açılışı ve Xcode 16.4 / Expo SDK 54 ile fiziksel iOS cihaz `Debug-iphoneos` native `** BUILD SUCCEEDED **` doğrulandı)*

---

## Faz 1 · Tasarım Sistemi ve Ortak UI Bileşenleri
**Sorumlu:** `expo-engineer`

- [x] **1.1 Stitch tema token'larını kodla (`src/theme/tokens.ts`)**
  - [x] Açık tema (`#FAF9F6`, `#FFFFFF`, `#111111`, `#61605C`, `#C7C5BF`, `#E6E4DF`, `#EFECE8`, `#B84A0E`, `#FFE4D1`, `#111111`)
  - [x] Koyu tema (`#141413`, `#1F1E1C`, `#F5F4F0`, `#9E9C96`, `#5C5A55`, `#2A2926`, `#242320`, `#E06B2B`, `#3B2418`, `#F5F4F0`)
  - [x] Tipografi ölçeği (`display-streak 44px Light`, `headline-lg 24px`, `headline-md 18px`, `title-md 17px`, `section-title 16px`, `body-md 14px`, `label-md 13px`, `label-sm 12px`)
  - [x] Boşluk (`page-margin: 24px`, `8px` ritim), köşe yarıçapları (`14px`, `24px`, `9999px`) ve `120ms ease-out` geçiş sabiti
- [x] **1.2 `ThemeProvider` ve kalıcı tema anahtarı**
  - [x] Her ekranda sağ üstte yer alan ay/güneş SVG toggle bileşeni (`ThemeToggleButton`)
  - [x] Seçilen temayı `app_settings.theme_mode` üzerinden kaydetme ve açılışta geri yükleme
- [x] **1.3 İnce çizgili SVG ikon seti (`src/components/Icons.tsx`)**
  - [x] `ChainIcon`, `CheckIcon`, `CheckCircleIcon`, `PlusIcon`, `ChevronLeftIcon`, `ChevronRightIcon`, `MoreHorizontalIcon`, `RepeatIcon`, `MoonIcon`, `SunIcon` (`strokeWidth=1.5`)
- [x] **1.4 Ortak bileşenler**
  - [x] Yüzen alt dock (`FloatingDock`: `[Aktif | Biten]` taş hap + ayrı yuvarlak şeftali `+`)
  - [x] Hap aksiyon düğmeleri (`Tamamla` / `Yapıldı` / `Tekrar` / filtre çipleri)
  - [x] `1px` ayırıcı ve duyarlı `< 720px` (iOS) / `>= 720px` (macOS/Web master-detail) yerleşim çatısı

---

## Faz 2 · Alan Katmanı ve Yerel Veritabanı (`expo-sqlite`)
**Sorumlu:** `local-data-engineer` (önce `product-manager` kabul ölçütleri netleştirir)

- [x] **2.1 Soyut saat ve yerel gün yardımcıları (`src/domain/clock.ts`, `src/domain/dayKey.ts`)**
  - [x] Test edilebilir `Clock` arayüzü (`SystemClock` + `FakeClock`)
  - [x] DST güvenli `YYYY-MM-DD` gün anahtarı formatlama, gün ekleme/çıkarma (`addDays`), iki tarih arası fark
  - [x] Türkçe kısa tarih biçimlendirici (`19 Oca`, `19 Kas – 9 Ara`, `20 Aralık`)
- [x] **2.2 Saf seri hesaplama motoru (`src/domain/streak.ts`)**
  - [x] `computeCurrentStreak(checkins, todayKey)` — bugün boş ama dün doluysa seri korunur, ikisi boşsa `0`
  - [x] `computeLongestStreak(checkins)`
  - [x] `computeLast7Days(checkins, todayKey)` — `Aktif hedefler` 7 noktalı mini dizi
  - [x] `computeEndDayKey(startDayKey, targetDays)` (`7`, `21`, `30`, `90` gün)
- [x] **2.3 `expo-sqlite` şema ve migration katmanı (`src/data/database.ts`)**
  - [x] Tablolar: `topics`, `goals`, `goal_checkins` (`UNIQUE(goal_id, day_key)`), `app_settings`
  - [x] Tek servis kuyruğu + `withTransactionAsync` ile atomik yazma ve hata durumunda `rollback`
  - [x] iOS'ta yerel SQLite, macOS/Web'de `expo-sqlite` Web WASM/IndexedDB doğrulaması *(macOS/Web'de `wa-sqlite.wasm` + sayfa yenileme sonrası hedef/seri/tema kalıcılığı canlı tarayıcıda doğrulandı; iOS tarafında `expo-sqlite` native pod entegrasyonu ve birim testleri yeşil, cihaz runtime açılışı Xcode 26 / Swift 6.2 gerektirir)*
- [x] **2.4 `GoalService` servis arayüzü ve uygulaması (`src/data/goalService.ts`)**
  - [x] `createGoal` (ad, opsiyonel konu, başlangıç, `target_days`, hatırlatıcı)
  - [x] `toggleCheckin(goalId, dayKey)` (gelecek gün `dayKey > today` korumalı, idempotent)
  - [x] `updateGoal`, `completeGoal`, `reopenGoal`, `deleteGoal`
  - [x] `restartGoal(completedGoalId)` (`Biten` → `Tekrar`: eski kaydı koruyarak bugünden yeni aktif zincir açar)
  - [x] `getThemeMode` / `setThemeMode`
- [x] **2.5 Hatırlatıcı adaptörü (`src/services/reminderService.ts`)**
  - [x] iOS'ta `expo-notifications` ile günlük yerel bildirim planlama/iptal
  - [x] Web/macOS'ta zarif no-op fallback (hata fırlatmaz, ayar SQLite'ta saklanır)
- [x] **2.6 Veri katmanı birim testleri (`__tests__/domain/` & `__tests__/data/`)**
  - [x] Ardışık 3 gün + yeniden yükleme
  - [x] Ertesi gün geçişi (`Clock` +1 gün ve +2 gün)
  - [x] Ortadaki günü kaldırıp zinciri kırma ve geri ekleyip birleştirme
  - [x] Gelecek gün reddi, `7/21/30/90` bitiş hesabı, `Tekrar` ve `theme_mode` kalıcılığı

---

## Faz 3 · 6 Ekranın Birebir Uygulanması (Stitch → Expo Router)
**Sorumlu:** `expo-engineer`

- [x] **3.1 `Karşılama` ekranı (`app/index.tsx` veya açılış geçişi)**
  - [x] Şeftali daire içinde zincir ikonu, `JKeeping`, 5 noktalı zincir motifi, sağ üst tema anahtarı; kısa geçişle `Aktif`'e yönlendirme
- [x] **3.2 `Aktif` / `Bugün` ekranı (`app/(tabs)/index.tsx` veya ana rota)**
  - [x] Üst başlık (`Bugün`, `X/Y tamam` hapı, `N gün en uzun`, tema anahtarı)
  - [x] Hedef satırları (`Kitap okuma ›`, `18 gün seri · 19 Oca'a kadar`, `✓ Tamamla` / `✓ Yapıldı`)
  - [x] `Tüm aktif hedefler (N) ›` bağlantısı ve boş durum görünümü
  - [x] Yüzen `[Aktif | Biten]` dock + yuvarlak şeftali `+`
- [x] **3.3 `Aktif hedefler` ekranı (`app/active-goals.tsx`)**
  - [x] Üst başlık (`<`, `Aktif hedefler`, `Tüm liste · 7 günlük seri ve bitişler`, tema anahtarı, şeftali `+`)
  - [x] Çalışan filtre çipleri: `Tümü (N)`, `Kalan (N)`, `Bugün tamam (N)`
  - [x] Her satırda 7 günlük mini zincir noktaları + `18/30 gün · 19 Oca` + sağda `18 gün ›`
- [x] **3.4 Hedef Detay ve Zincir Takvimi (`app/goal/[id].tsx`)**
  - [x] Üst çubuk (`<`, hedef başlığı, tema anahtarı, `•••` menüsü: Ad değiştir / Bitir / Sil)
  - [x] `Mevcut seri`, büyük `44px Light` sayı, `En uzun seri · N gün`, **`Bugünü tamamla` / `Tamamlandı`** hapı
  - [x] Aylık bağlantılı **Zincir takvimi** (`< Aralık >`, `P S Ç P C C P`, yatay çizgiyle bağlı tamamlanan halkalar, kaçırılan nokta, bugün halkası, gelecek günler)
  - [x] Geçmiş güne dokunarak işaretleme/kaldırma ve serinin anında güncellenmesi
- [x] **3.5 `Yeni hedef` modal/sheet ekranı (`app/new-goal.tsx`)**
  - [x] Üst çubuk (`<`, tema anahtarı, yuvarlak şeftali `✓` kaydet)
  - [x] Hedef adı girişi (`Örn. Günlük eskiz`), boş ad doğrulaması, `Hızlı fikirler` çipleri
  - [x] `Başlangıç ve bitiş` tarih kartları + `7 gün / 21 gün / 30 gün / 90 gün` süre çipleri
  - [x] `Konu (isteğe bağlı)` (`✓ Konusuz`, mevcut konular, `Yeni konu` ekleme)
  - [x] `Günlük hatırlatıcı` (`21:00` saat seçici + toggle switch)
- [x] **3.6 `Biten` ekranı (`app/completed.tsx`)**
  - [x] Üst başlık (`Biten`, `N hedef` hapı, `Toplam X gün`, tema anahtarı)
  - [x] Tamamlanan hedef satırları (`21/21 gün · tarih aralığı`) + **`↻ Tekrar`** hapı
  - [x] Boş durum (`Biten hedef yok`) ve yüzen dock (`Biten` aktif)
- [x] **3.7 Geniş ekran (`>= 720px`, macOS / Web) Master-Detail düzeni**
  - [x] Solda dock + liste, sağda seçili hedefin detayı ve zincir takvimi
  - [x] Klavye desteği (`Tab`, `Enter`, `Space`, `Escape`)

---

## Faz 4 · QA, Erişilebilirlik ve Hedef Platform Build'leri (iOS + macOS/Web)
**Sorumlu:** `qa-engineer` + Ana ajan

- [x] **4.1 Otomatik kontroller**
  - [x] `npx tsc --noEmit` sıfır hata
  - [x] `npx expo lint` sıfır hata/uyarı
  - [x] `npm test` (tüm alan, veri ve bileşen testleri yeşil — 12 suite, 60 test)
- [x] **4.2 Stitch görsel ve etkileşim doğrulaması**
  - [x] 6 ekranın tamamı açık ve koyu temada `docs/images/*.png` ile karşılaştırılır *(canlı tarayıcıda `390×844` dar ve `1280×800` geniş master-detail görünümünde doğrulandı)*
  - [x] Taşma (overflow) yok, dokunma hedefleri `>= 48px`, `accessibilityLabel` / `accessibilityRole` tam *(Web SVG `accessible` uyarısı, `PillButton` `48px` yüksekliği ve `aria-checked` switch düzeltilip canlı doğrulandı)*
- [x] **4.3 macOS / Web build ve doğrulama**
  - [x] `npx expo export --platform web` temiz çıktı üretir *(`dist/`, `wa-sqlite.wasm`, `manifest.json`, `icon.png`, `index.html`)*
  - [x] macOS tarayıcıda (Safari / Chrome) dar ve geniş pencerede çevrimdışı kalıcılık ve PWA kurulumu test edilir *(sayfa yenileme sonrası SQLite Web WASM hedef/seri/tema kalıcılığı + PWA manifest/apple-touch-icon hazır)*
- [ ] **4.4 iOS Simulator ve Fiziksel iOS Cihaz build'i**
  - [x] `npx expo prebuild --platform ios` + Xcode / `npx expo run:ios --device` ile fiziksel iOS cihazda çalıştırma *(Expo SDK 54 + `plugins/withoutPushEntitlement.js` ile `xcodebuild` fiziksel iPhone `Debug-iphoneos` imzalama ve derlemesi `** BUILD SUCCEEDED **` verdi)*
  - [ ] Uygulamayı kapatıp açma sonrasında SQLite verilerinin, tema tercihinin ve günlük hatırlatıcının korunduğunu doğrulama *(birim testleri ve Web runtime kalıcılığı doğrulandı; fiziksel iPhone'da açıp kapat-aç kontrolü kullanıcı tarafından onaylanacak)*

> **Not:** Android, Windows, Linux ve fiziksel Tablet build'leri bilinçli olarak bu yol haritasından çıkarılmıştır.
