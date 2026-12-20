<div align="center">
  <h1>JKeeping</h1>
  <p><strong>Don't break the chain — Track your daily goals and streaks.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Expo-Cross%20Platform-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo" />
    <img src="https://img.shields.io/badge/TypeScript-Ready-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Offline-100%25%20Local-success?style=for-the-badge" alt="Offline" />
  </p>
</div>

---

## What is JKeeping?

JKeeping is a simple daily goal and habit app.
It is the sibling app to **JKGoingX**.
You add a goal, tap **Done** every day, and grow your chain.
No account. No cloud. Your data stays on your device.

---

## Features

- **One-Tap Check-In:** Mark a goal done for today with one tap.
- **Chain Calendar:** See your days linked together like a chain. Tap a past day to edit it.
- **Active Goals & Filters:** View all active goals with a 7-day dot strip and quick filters (**All**, **Left**, **Done today**).
- **Goal Duration:** Set a start date and pick **7**, **21**, **30**, or **90 days**.
- **Topics:** Group your goals by topic (optional).
- **Daily Reminder:** Turn on a simple daily reminder time (for example: **21:00**).
- **Completed Goals:** See finished goals in **Biten**. Tap **Repeat** to start a goal again.
- **Light & Dark Mode:** Switch between warm light mode and dark mode on every screen.
- **Offline First:** No login, no register, no profile, no tracking.

---

## Design Preview

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/images/screen-welcome.png" alt="Welcome" width="200" /><br />
      <sub><b>Welcome (Karşılama)</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/images/screen-today.png" alt="Today" width="200" /><br />
      <sub><b>Today (Aktif)</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/images/screen-active-goals.png" alt="Active Goals" width="200" /><br />
      <sub><b>All Active Goals (Aktif hedefler)</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="docs/images/screen-goal-detail.png" alt="Goal Detail" width="200" /><br />
      <sub><b>Goal Detail & Chain Calendar</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/images/screen-new-goal.png" alt="New Goal" width="200" /><br />
      <sub><b>New Goal (Yeni hedef)</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/images/screen-completed.png" alt="Completed Goals" width="200" /><br />
      <sub><b>Completed Goals (Biten)</b></sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/images/design-system.png" alt="Design System" width="520" /><br />
  <sub><b>Design System</b> — Warm paper light mode (<code>#FAF9F6</code>), dark mode (<code>#141413</code>), terracotta accent (<code>#B84A0E</code> / <code>#E06B2B</code>), Inter font.</sub>
</p>

---

## Platforms

JKeeping is built with **Expo (React Native + TypeScript + Expo Router)** and **expo-sqlite**.
Active build targets are **iOS** and **macOS / Web**:

| Mobile | Desktop & Web |
| :--- | :--- |
| iOS (iPhone & Simulator) | macOS (Web / PWA) |

*(Android, Windows, Linux, and Tablet builds are skipped for now.)*

---

## Project Docs

- [AGENTS.md](AGENTS.md) — Agent roles and workflow
- [docs/roadmap.md](docs/roadmap.md) — End-to-end Todo & Sub-Todo roadmap
- [docs/product-brief.md](docs/product-brief.md) — Product scope and rules
- [docs/ekran-akislari.md](docs/ekran-akislari.md) — Screens, design tokens, and interactions
- [docs/sistem-tasarimi.md](docs/sistem-tasarimi.md) — Database schema, streak logic, and test cases
- [docs/ajan-kurulumu.md](docs/ajan-kurulumu.md) — Agent and skill setup
- [design/stitch/stitch_jkeeping/zincir_design_system.md](design/stitch/stitch_jkeeping/zincir_design_system.md) — Source Stitch design tokens

---

## Checks (after Expo app setup)

```bash
npm install
npx tsc --noEmit
npx expo lint
npm test
npx expo export --platform web
```

---

<div align="center">
  <p>Made with Expo & TypeScript</p>
</div>
