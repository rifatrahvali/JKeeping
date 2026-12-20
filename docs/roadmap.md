# JKeeping — Uçtan Uca Yol Haritası (Todo & Sub-Todo)

**Hedef Build & Doğrulama Ortamları:** **iOS** (fiziksel cihaz + iOS Simulator) ve **macOS / Web** (tarayıcı + macOS PWA, geniş ekran `>= 720px`).  
**Atlanan Build Ortamları:** Android, Windows, Linux ve fiziksel Tablet build'leri şimdilik kapsam dışıdır.

---

## Faz 0 · Proje Kurulumu ve Temel İskelet
**Sorumlu:** Ana ajan + `expo-engineer`

- [ ] **0.1 Expo projesini başlat**
  - [ ] `~/Desktop/JKeeping` içinde mevcut `AGENTS.md`, `.agents/`, `.codex/`, `.opencode/`, `docs/`, `design/` ve `README.md` dosyalarını koruyarak Expo (TypeScript + Expo Router) iskeletini kur
  - [ ] `app.json` ayarlarını yap: uygulama adı `JKeeping`, bundle identifier (iOS), `userInterfaceStyle: "automatic"`, `scheme: "jkeeping"`
- [ ] **0.2 Temel paketleri kur**
  - [ ] `expo-sqlite` (yerel SQLite + Web WASM)
  - [ ] `react-native-svg` (ince çizgili `strokeWidth=1.5` SVG ikonlar)
  - [ ] `@expo-google-fonts/inter` + `expo-font` (`Inter` 300/400/500/600)
  - [ ] `expo-notifications` (iOS günlük hatırlatıcı adaptörü; Web'de no-op fallback)
  - [ ] Jest + `@testing-library/react-native` test kurulumu
- [ ] **0.3 İlk sağlık kontrolü**
  - [ ] `npx tsc --noEmit` ve `npx expo lint` temiz geçsin
  - [ ] Web (`npx expo export --platform web`) ve iOS Simulator (`npx expo run:ios` veya Expo Go) açılış testi

---

## Faz 1 · Tasarım Sistemi ve Ortak UI Bileşenleri
**Sorumlu:** `expo-engineer`

- [ ] **1.1 Stitch tema token'larını kodla (`src/theme/tokens.ts`)**
  - [ ] Açık tema (`#FAF9F6`, `#FFFFFF`, `#111111`, `#61605C`, `#C7C5BF`, `#E6E4DF`, `#EFECE8`, `#B84A0E`, `#FFE4D1`, `#111111`)
  - [ ] Koyu tema (`#141413`, `#1F1E1C`, `#F5F4F0`, `#9E9C96`, `#5C5A55`, `#2A2926`, `#242320`, `#E06B2B`, `#3B2418`, `#F5F4F0`)
  - [ ] Tipografi ölçeği (`display-streak 44px Light`, `headline-lg 24px`, `headline-md 18px`, `title-md 17px`, `section-title 16px`, `body-md 14px`, `label-md 13px`, `label-sm 12px`)
  - [ ] Boşluk (`page-margin: 24px`, `8px` ritim), köşe yarıçapları (`14px`, `24px`, `9999px`) ve `120ms ease-out` geçiş sabiti
- [ ] **1.2 `ThemeProvider` ve kalıcı tema anahtarı**
  - [ ] Her ekranda sağ üstte yer alan ay/güneş SVG toggle bileşeni (`ThemeToggleButton`)
  - [ ] Seçilen temayı `app_settings.theme_mode` üzerinden kaydetme ve açılışta geri yükleme
- [ ] **1.3 İnce çizgili SVG ikon seti (`src/components/Icons.tsx`)**
  - [ ] `ChainIcon`, `CheckIcon`, `CheckCircleIcon`, `PlusIcon`, `ChevronLeftIcon`, `ChevronRightIcon`, `MoreHorizontalIcon`, `RepeatIcon`, `MoonIcon`, `SunIcon` (`strokeWidth=1.5`)
- [ ] **1.4 Ortak bileşenler**
  - [ ] Yüzen alt dock (`FloatingDock`: `[Aktif | Biten]` taş hap + ayrı yuvarlak şeftali `+`)
  - [ ] Hap aksiyon düğmeleri (`Tamamla` / `Yapıldı` / `Tekrar` / filtre çipleri)
  - [ ] `1px` ayırıcı ve duyarlı `< 720px` (iOS) / `>= 720px` (macOS/Web master-detail) yerleşim çatısı

---

## Faz 2 · Alan Katmanı ve Yerel Veritabanı (`expo-sqlite`)
**Sorumlu:** `local-data-engineer` (önce `product-manager` kabul ölçütleri netleştirir)

- [ ] **2.1 Soyut saat ve yerel gün yardımcıları (`src/domain/clock.ts`, `src/domain/dayKey.ts`)**
  - [ ] Test edilebilir `Clock` arayüzü (`SystemClock` + `FakeClock`)
  - [ ] DST güvenli `YYYY-MM-DD` gün anahtarı formatlama, gün ekleme/çıkarma (`addDays`), iki tarih arası fark
  - [ ] Türkçe kısa tarih biçimlendirici (`19 Oca`, `19 Kas – 9 Ara`, `20 Aralık`)
- [ ] **2.2 Saf seri hesaplama motoru (`src/domain/streak.ts`)**
  - [ ] `computeCurrentStreak(checkins, todayKey)` — bugün boş ama dün doluysa seri korunur, ikisi boşsa `0`
  - [ ] `computeLongestStreak(checkins)`
  - [ ] `computeLast7Days(checkins, todayKey)` — `Aktif hedefler` 7 noktalı mini dizi
  - [ ] `computeEndDayKey(startDayKey, targetDays)` (`7`, `21`, `30`, `90` gün)
- [ ] **2.3 `expo-sqlite` şema ve migration katmanı (`src/data/database.ts`)**
  - [ ] Tablolar: `topics`, `goals`, `goal_checkins` (`UNIQUE(goal_id, day_key)`), `app_settings`
  - [ ] Tek servis kuyruğu + `withTransactionAsync` ile atomik yazma ve hata durumunda `rollback`
  - [ ] iOS'ta yerel SQLite, macOS/Web'de `expo-sqlite` Web WASM/IndexedDB doğrulaması
- [ ] **2.4 `GoalService` servis arayüzü ve uygulaması (`src/data/goalService.ts`)**
  - [ ] `createGoal` (ad, opsiyonel konu, başlangıç, `target_days`, hatırlatıcı)
  - [ ] `toggleCheckin(goalId, dayKey)` (gelecek gün `dayKey > today` korumalı, idempotent)
  - [ ] `updateGoal`, `completeGoal`, `reopenGoal`, `deleteGoal`
  - [ ] `restartGoal(completedGoalId)` (`Biten` → `Tekrar`: eski kaydı koruyarak bugünden yeni aktif zincir açar)
  - [ ] `getThemeMode` / `setThemeMode`
- [ ] **2.5 Hatırlatıcı adaptörü (`src/services/reminderService.ts`)**
  - [ ] iOS'ta `expo-notifications` ile günlük yerel bildirim planlama/iptal
  - [ ] Web/macOS'ta zarif no-op fallback (hata fırlatmaz, ayar SQLite'ta saklanır)
- [ ] **2.6 Veri katmanı birim testleri (`__tests__/domain/` & `__tests__/data/`)**
  - [ ] Ardışık 3 gün + yeniden yükleme
  - [ ] Ertesi gün geçişi (`Clock` +1 gün ve +2 gün)
  - [ ] Ortadaki günü kaldırıp zinciri kırma ve geri ekleyip birleştirme
  - [ ] Gelecek gün reddi, `7/21/30/90` bitiş hesabı, `Tekrar` ve `theme_mode` kalıcılığı

---

## Faz 3 · 6 Ekranın Birebir Uygulanması (Stitch → Expo Router)
**Sorumlu:** `expo-engineer`

- [ ] **3.1 `Karşılama` ekranı (`app/index.tsx` veya açılış geçişi)**
  - [ ] Şeftali daire içinde zincir ikonu, `JKeeping`, 5 noktalı zincir motifi, sağ üst tema anahtarı; kısa geçişle `Aktif`'e yönlendirme
- [ ] **3.2 `Aktif` / `Bugün` ekranı (`app/(tabs)/index.tsx` veya ana rota)**
  - [ ] Üst başlık (`Bugün`, `X/Y tamam` hapı, `N gün en uzun`, tema anahtarı)
  - [ ] Hedef satırları (`Kitap okuma ›`, `18 gün seri · 19 Oca'a kadar`, `✓ Tamamla` / `✓ Yapıldı`)
  - [ ] `Tüm aktif hedefler (N) ›` bağlantısı ve boş durum görünümü
  - [ ] Yüzen `[Aktif | Biten]` dock + yuvarlak şeftali `+`
- [ ] **3.3 `Aktif hedefler` ekranı (`app/active-goals.tsx`)**
  - [ ] Üst başlık (`<`, `Aktif hedefler`, `Tüm liste · 7 günlük seri ve bitişler`, tema anahtarı, şeftali `+`)
  - [ ] Çalışan filtre çipleri: `Tümü (N)`, `Kalan (N)`, `Bugün tamam (N)`
  - [ ] Her satırda 7 günlük mini zincir noktaları + `18/30 gün · 19 Oca` + sağda `18 gün ›`
- [ ] **3.4 Hedef Detay ve Zincir Takvimi (`app/goal/[id].tsx`)**
  - [ ] Üst çubuk (`<`, hedef başlığı, tema anahtarı, `•••` menüsü: Ad değiştir / Bitir / Sil)
  - [ ] `Mevcut seri`, büyük `44px Light` sayı, `En uzun seri · N gün`, **`Bugünü tamamla` / `Tamamlandı`** hapı
  - [ ] Aylık bağlantılı **Zincir takvimi** (`< Aralık >`, `P S Ç P C C P`, yatay çizgiyle bağlı tamamlanan halkalar, kaçırılan nokta, bugün halkası, gelecek günler)
  - [ ] Geçmiş güne dokunarak işaretleme/kaldırma ve serinin anında güncellenmesi
- [ ] **3.5 `Yeni hedef` modal/sheet ekranı (`app/new-goal.tsx`)**
  - [ ] Üst çubuk (`<`, tema anahtarı, yuvarlak şeftali `✓` kaydet)
  - [ ] Hedef adı girişi (`Örn. Günlük eskiz`), boş ad doğrulaması, `Hızlı fikirler` çipleri
  - [ ] `Başlangıç ve bitiş` tarih kartları + `7 gün / 21 gün / 30 gün / 90 gün` süre çipleri
  - [ ] `Konu (isteğe bağlı)` (`✓ Konusuz`, mevcut konular, `Yeni konu` ekleme)
  - [ ] `Günlük hatırlatıcı` (`21:00` saat seçici + toggle switch)
- [ ] **3.6 `Biten` ekranı (`app/completed.tsx`)**
  - [ ] Üst başlık (`Biten`, `N hedef` hapı, `Toplam X gün`, tema anahtarı)
  - [ ] Tamamlanan hedef satırları (`21/21 gün · tarih aralığı`) + **`↻ Tekrar`** hapı
  - [ ] Boş durum (`Biten hedef yok`) ve yüzen dock (`Biten` aktif)
- [ ] **3.7 Geniş ekran (`>= 720px`, macOS / Web) Master-Detail düzeni**
  - [ ] Solda dock + liste, sağda seçili hedefin detayı ve zincir takvimi
  - [ ] Klavye desteği (`Tab`, `Enter`, `Space`, `Escape`)

---

## Faz 4 · QA, Erişilebilirlik ve Hedef Platform Build'leri (iOS + macOS/Web)
**Sorumlu:** `qa-engineer` + Ana ajan

- [ ] **4.1 Otomatik kontroller**
  - [ ] `npx tsc --noEmit` sıfır hata
  - [ ] `npx expo lint` sıfır hata/uyarı
  - [ ] `npm test` (tüm alan, veri ve bileşen testleri yeşil)
- [ ] **4.2 Stitch görsel ve etkileşim doğrulaması**
  - [ ] 6 ekranın tamamı açık ve koyu temada `docs/images/*.png` ile karşılaştırılır
  - [ ] Taşma (overflow) yok, dokunma hedefleri `>= 48px`, `accessibilityLabel` / `accessibilityRole` tam
- [ ] **4.3 macOS / Web build ve doğrulama**
  - [ ] `npx expo export --platform web` temiz çıktı üretir
  - [ ] macOS tarayıcıda (Safari / Chrome) dar ve geniş pencerede çevrimdışı kalıcılık ve PWA kurulumu test edilir
- [ ] **4.4 iOS Simulator ve Fiziksel iOS Cihaz build'i**
  - [ ] `npx expo prebuild --platform ios` + Xcode / `npx expo run:ios --device` ile fiziksel iOS cihazda çalıştırma
  - [ ] Uygulamayı kapatıp açma sonrasında SQLite verilerinin, tema tercihinin ve günlük hatırlatıcının korunduğunu doğrulama

> **Not:** Android, Windows, Linux ve fiziksel Tablet build'leri bilinçli olarak bu yol haritasından çıkarılmıştır.
