---
name: "Zincir — JKGoingX Minimalist Habit Tracker Design System"
description: "Whisper-quiet, warm minimalist light & dark mode design system for Zincir, sibling app to JKGoingX."
---

## Overview

Zincir is the direct sibling app to JKGoingX—bringing the same whisper-quiet, flat, warm paper minimalism from time tracking to daily "Don't Break the Chain" habit tracking. Generous open whitespace, zero heavy card boxes, and crisp typographic hierarchy keep the focus on daily consistency. Both light mode (warm paper `#FAF9F6`) and dark mode (deep warm charcoal `#141413`) are first-class citizens.

- **Target Audience:** Calm, intentional individuals tracking daily streaks in Turkish.
- **Emotional Response:** Quiet clarity, tactile warmth, zero visual clutter.

### Do's and Don'ts

- **DO** place all content directly on the flat canvas (`#FAF9F6` in light mode, `#141413` in dark mode), separated by generous whitespace and 1px hairline dividers (`#E6E4DF` / `#2A2926`).
- **DO** use the floating bottom pill dock (`#EFECE8` / `#242320`) with 2 segments (`Aktif`, `Biten`) paired with a separate circular soft-peach (`#FFE4D1` / `#3B2418`) `+` button.
- **DO** write all visible UI copy strictly in Turkish.
- **DO** use crisp, thin-stroke inline `<svg>` icons (`stroke-width="1.5"`). Do not load or use Material Symbols.
- **DON'T** use heavy card boxes, drop shadows (except a subtle lift on the floating bottom dock), emojis, category icon squares, charts/badges clutter, greetings, or avatars.

---

## Colors

Warm paper off-white and deep burnt terracotta in light mode, paired with warm charcoal and luminous terracotta in dark mode.

```yaml
colors:
  light:
    surface: "#FAF9F6"
    elevated: "#FFFFFF"
    on-surface: "#111111"
    muted: "#61605C"
    subtle: "#C7C5BF"
    divider: "#E6E4DF"
    stone: "#EFECE8"
    accent: "#B84A0E"
    peach: "#FFE4D1"
    on-peach: "#111111"
  dark:
    surface: "#141413"
    elevated: "#1F1E1C"
    on-surface: "#F5F4F0"
    muted: "#9E9C96"
    subtle: "#5C5A55"
    divider: "#2A2926"
    stone: "#242320"
    accent: "#E06B2B"
    peach: "#3B2418"
    on-peach: "#F5F4F0"
```

---

## Typography

Clean geometric sans-serif (**Inter** as the web-hosted counterpart to SF Pro) with light-weight (`300`) oversized streak figures on the detail screen and crisp regular/medium weights across list rows.

Icons: inline-svg

```yaml
typography:
  display-streak:
    fontFamily: "Inter"
    fontSize: 44px
    fontWeight: 300
    lineHeight: 50px
    letterSpacing: -1px
  display-streak-mobile:
    fontFamily: "Inter"
    fontSize: 44px
    fontWeight: 300
    lineHeight: 50px
    letterSpacing: -1px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.3px
  title-md:
    fontFamily: "Inter"
    fontSize: 17px
    fontWeight: 500
    lineHeight: 22px
    letterSpacing: -0.2px
  section-title:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.2px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
```

---

## Layout & Spacing

Mobile-first single-column layout (`390x844`), built on a clean 8px rhythm with `24px` horizontal margins and expansive vertical breathing room.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

---

## Elevation & Depth

Flat by default. Only the floating bottom navigation dock carries a subtle, whisper-quiet lift (`shadow-sm` on the active white/elevated pill).

---

## Shapes

Soft pill geometry (`9999px`) for action buttons, chips, and the floating dock, paired with `14px` rounded input fields and `24px` top sheet corners.

```yaml
rounded:
  none: 0px
  sm: 4px
  DEFAULT: 8px
  md: 14px
  lg: 24px
  full: 9999px
```

---

## Motion & Micro-interaction

Tactile, understated `120ms` state transitions on pills, checkmarks, and theme switches.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
```

---

## Voice & Content Strategy

- **Language:** Strictly Turkish across every label, button, date, and hint.
- **Tone:** Calm, direct, and unhurried.

## Components

- `components/button.html`
- `components/typography.html`
- `components/list.html`
- `components/input-field.html`
- `components/toggle.html`
