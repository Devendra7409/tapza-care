# Tapza Care

A config‑driven patient app for Tapza Clinic (Hyderabad / Vijayawada). A
Zepto‑style home screen whose sections, colours, order and content all come from
a remote `/config` an admin could change for a festival **without a release** —
plus a gesture‑driven booking flow and a prescriptions + reminders screen.

Built with **Expo + React Native + TypeScript (strict)**.

---

## Table of contents

- [Run it](#run-it)
- [Install the APK](#install-the-apk)
- [What's built](#whats-built)
- [Architecture](#architecture)
- [Folder structure (and why)](#folder-structure-and-why)
- [The config contract](#the-config-contract)
- [Resilience & states](#resilience--states)
- [Accessibility](#accessibility)
- [Tests](#tests)
- [What I cut and why](#what-i-cut-and-why)
- [Honest time spent](#honest-time-spent)

---

## Run it

```bash
npm install
npm start          # then press 'a' for Android, or scan the QR in Expo Go
# or
npm run android    # launches straight onto a connected device / emulator
```

Other scripts:

```bash
npm run typecheck  # tsc --noEmit (strict)
npm test           # jest
```

> The backend is **mocked in‑process** — no server to start. A simulated network
> layer adds latency and can be made to fail on demand from the in‑app **Admin**
> screen (tap the ⚙︎ in the home header, or Profile → Developer/Admin).

## Install the APK

A debug/preview APK is attached to the **GitHub Release**. To install:

1. Download `tapza-care.apk` from the latest release.
2. On your Android phone, enable *Install unknown apps* for your browser/files app.
3. Open the APK and install.

### Build the APK yourself

**Locally (no Expo account needed)** — this is how the shipped APK was built, on
macOS with JDK 17 + Android SDK (platform 35, build-tools 35, NDK 27):

```bash
npm install
npx expo prebuild --platform android   # generates android/ from app.json
cd android && ./gradlew assembleRelease
# → android/app/build/outputs/apk/release/app-release.apk  (signed, standalone)
```

The `release` build type is signed with the debug keystore (see
`app/build.gradle`), so the APK installs on any device without extra keystore
setup. For a Play upload you'd swap in your own keystore.

**Or in the cloud (EAS):**

```bash
npm i -g eas-cli
eas init                                 # sets your own projectId in app.json
eas build -p android --profile preview   # eas.json preview profile → APK
```

> **Toolchain note:** `app.json` pins `kotlinVersion: "1.9.24"` (via
> `expo-build-properties`) to match the RN 0.76 Kotlin toolchain — without it,
> `expo-modules-core` selects a Compose compiler built for Kotlin 1.9.25 and the
> native build fails. The `android/`/`ios/` folders are **not** committed; they
> regenerate from `app.json` on `expo prebuild`.

---

## Demo & screenshots

A full walkthrough (both themes, booking success, prescriptions) is recorded at
[`docs/demo.mp4`](docs/demo.mp4), captured on a Pixel 9a emulator running the
release APK. Key screens live in [`docs/screenshots/`](docs/screenshots):

| | | |
|---|---|---|
| ![Home – normal](docs/screenshots/01-home-normal.png) | ![Home – Diwali](docs/screenshots/05-home-festival.png) | ![Admin / resilience](docs/screenshots/03-admin.png) |
| Home (normal theme) | Home (Diwali — runtime config switch) | Admin & resilience controls |
| ![Slot sheet](docs/screenshots/08-slot-sheet.png) | ![Booking success](docs/screenshots/09-booking-success.png) | ![Forced 409](docs/screenshots/13-booking-409.png) |
| Gesture slot sheet | Custom success animation | Forced slot‑taken (409) rollback |
| ![Prescription schedule](docs/screenshots/11-prescription-detail.png) | ![Dose taken](docs/screenshots/12-dose-taken.png) | ![Bookings](docs/screenshots/06-bookings-list.png) |
| Morning/afternoon/night schedule | Mark dose taken (progress) | Doctor list |

> The whole app was launched on a device and driven through every flow — that
> run caught and fixed a real bug (a bottom‑sheet rendered outside the
> `ThemeProvider`); see the commit history.

## What's built

**1. Home — Zepto‑style, config‑driven**
- Fetches `GET /config` and renders exactly what it describes: theme colours,
  tabs, and an ordered list of sections.
- Six section renderers: `hero_banner` (parallax greeting), `category_chips`
  (horizontal), `quick_actions` (icon tiles), `service_grid` (2‑col cards with ₹
  prices + badges), `doctor_carousel` (horizontal), `offer_strip` (thin band).
- Each section carries its **own background** (solid / gradient / image) so the
  home reads as distinct bands.
- Sections **animate in as they enter the viewport**; the header **shrinks** as
  you scroll; the hero has **parallax**.
- **Two configs** — a normal day and a Diwali festival day — switchable at
  runtime from Admin or the Profile "Festival theme" toggle. Switching changes
  colours, banner, **section order** and items with **no code change**.
- An **unknown section type renders nothing and never crashes** (there's a live
  `insurance_calculator_v2` section in the normal config proving it).

**2. Booking flow**
- From a doctor card or a service card → pick a date on a strip → pick a slot in
  a **gesture‑driven bottom sheet** (`@gorhom/bottom-sheet`) → confirm → **custom
  success animation**.
- Confirming is **optimistic**: the slot greys out instantly, then reconciles
  with the mock. A `409` ("slot taken") rolls the slot back and shows an inline
  error. Loading / empty / error states all handled inside the sheet.

**3. Prescriptions & reminders**
- List prescriptions → open one → medicines grouped into a **morning / afternoon
  / night** schedule → **mark a dose as taken** (persisted, per day).
- "Remind me" schedules **local notifications** per timing band.

**4. Resilience**
- Mock has switches for **latency** and **failure**. Slow network, a failed
  config fetch, and empty lists all leave the app usable.
- **Last‑good config is cached** to AsyncStorage and replayed when `/config`
  fails (a stale banner appears). Skeletons match the shape of the real content.

**Bonus delivered:** local notifications, Hindi/Telugu i18n, config‑driven dark
mode, haptics, deep links, an in‑app admin screen, a custom (non‑Lottie) success
animation.

---

## Architecture

**Data flow (one direction):**

```
GET /config ──▶ zod validate ──▶ ConfigProvider ──▶ ThemeProvider (colours from config)
                     │                  │
                 cache last‑good        └─▶ config.sections ──▶ SectionRenderer (switch on type)
                     ▼                                             └─▶ per‑section zod item parse
              AsyncStorage  ◀── fallback on fetch failure
```

**Key decisions and the "why":**

| Area | Choice | Why |
|---|---|---|
| Data fetching | **React Query** | Caching, retry, loading/error state and optimistic updates for free — exactly the resilience the brief asks for. |
| App state | **Zustand (persisted)** | Tiny, no boilerplate; persists config variant, language and taken‑doses to AsyncStorage. |
| Animation | **Reanimated 3** | Runs on the UI thread, so viewport reveals, parallax and the shrinking header don't stutter on mid‑range Android. |
| Bottom sheet | **@gorhom/bottom-sheet** | The brief explicitly wants a *gesture‑driven* sheet; this is the standard. |
| Validation | **zod** | The config is admin‑editable and therefore untrusted. The envelope is validated strictly; section `items` are parsed per‑renderer so one bad item can't blank the screen. |
| Styling | **Theme from config + static token scale** | No hard‑coded colours in components — every colour comes from `useTheme()`, which derives its palette from `config.theme`. Spacing/radii/type sizes are a static token scale (`src/theme/tokens.ts`). |
| Navigation | **React Navigation** (native‑stack + bottom‑tabs) | Tabs are **built from `config.tabs`**; deep links declared for doctor/prescription. |

**No hard‑coded colours.** The single deliberate exception is
`ConfigBootError.tsx` — it renders only when the *first* `/config` fails and no
cache exists, i.e. before any theme can exist. It's documented in‑file.

**Dark mode is config‑driven:** `ThemeProvider` computes `isDark` from the
luminance of `config.theme.background`, so a dark config themes the whole app
(including navigation chrome) with no flag.

---

## Folder structure (and why)

```
src/
  api/              # Mock backend: client (latency/failure knobs) + typed endpoints + data
    mockData/       #   configNormal, configFestival, doctors, prescriptions
  config/           # LayoutConfig types, zod schema, ConfigProvider, last-good cache
  theme/            # tokens (spacing/type/radii) + ThemeProvider (colours from config)
  i18n/             # en / hi / te dictionaries + useTranslation
  store/            # Zustand store (config variant, language, taken doses) — persisted
  hooks/            # React Query hooks (doctors, slots, prescriptions, optimistic booking)
  notifications/    # Local medicine reminders (expo-notifications)
  components/
    ui/             # Primitives: Text, Button, Card, Icon, Skeleton, StateView, DateStrip…
    sections/       # One file per section renderer + SectionRenderer switch + backgrounds
  screens/          # Home, booking/, prescriptions/, Profile, Admin
  navigation/       # Config-driven tabs + root stack + deep-link config
  __tests__/        # config validation, section renderer, booking state
```

The split another engineer can navigate by: **`api` is the only place that knows
about the network**, **`config` owns the contract**, **`theme` owns colour**,
**`components/sections` is a 1:1 map to section types** (add a type → add a file
→ add a `case`), and **screens never touch raw data** (they read query state).

---

## The config contract

`LayoutConfig` matches the brief exactly (see `src/config/types.ts`). Endpoints:

```
GET  /config                               → LayoutConfig
GET  /doctors                              → Doctor[]
GET  /slots?doctorId=&date=YYYY-MM-DD      → Slot[]
POST /bookings {doctorId, slotId}          → Booking (201) · 409 if taken
GET  /prescriptions                        → Prescription[]
```

All content is realistic Indian content — Tapza Clinic, Jubilee Hills
(Hyderabad) and Vijayawada, doctors with Telugu/Hindi/Urdu languages, prices in
₹ with correct Indian digit grouping.

---

## Resilience & states

Open **Admin** (⚙︎ in the home header) to drive every state live:

- **Network latency** — Instant / 700ms / 1.5s / 3s (watch skeletons).
- **Random failure rate** — 0 / 25 / 50 / 100% (any request may 503).
- **Force config fetch to fail** — the app falls back to the **cached** config
  and shows an offline banner; with no cache it shows a branded retry screen.
- **Force empty prescriptions** — the designed empty state.
- **Force slot‑taken (409)** — confirm a booking and watch the optimistic
  rollback + inline error.

---

## Accessibility

- OS **font scaling respected** (capped at 1.6× so layout stays intact).
- **Tap targets ≥ 44pt** enforced in `PressableScale`.
- Roles/labels/state on interactive elements (chips, slots, dose checkboxes,
  switches); readable contrast in both themes (on‑colours chosen by luminance).
- **Hindi & Telugu** behind an i18n layer (Profile → Language).

---

## Tests

```bash
npm test
```

Three focused suites, as the brief asks:

- `config.test.ts` — config validation: valid configs pass, an **unknown section
  type is tolerated**, bad theme colours / missing tabs are rejected.
- `sectionRenderer.test.tsx` — one renderer path per type, **unknown type →
  renders null**, malformed items are dropped not fatal.
- `booking.test.ts` — booking state: 201 on a fresh slot, **409 on
  double‑booking** and forced slot‑taken, and the taken‑dose reducer.

All 15 tests pass; `npm run typecheck` is clean under `strict`.

---

## What I cut and why

- **A full admin config editor.** The admin screen switches configs and drives
  resilience, but doesn't let you hand‑edit arbitrary JSON in‑app. The runtime
  switch is what proves the "no release needed" claim; a JSON editor is polish.
- **Shared‑element transitions.** Scoped out in favour of getting the viewport
  reveals, parallax and shrinking header smooth first.
- **Offline booking queue.** Bookings are optimistic + reconciled, but a durable
  offline write queue was out of scope for the time budget.
- **A real server / MSW.** The mock is in‑process (bundled data + simulated
  latency/failure). It implements the exact endpoint contract, so swapping in a
  real `fetch` is a one‑file change in `src/api/`.
- **E2E (Maestro/Detox).** Unit tests cover the risky logic; E2E was deprioritised.

A polished, honest slice beats a broken wide one — everything shipped works.

---

## Honest time spent

~**9–10 hours** total: ~1h scaffolding + theme system, ~2h config contract +
mock backend + resilience, ~2.5h section renderers + home animations, ~2h booking
flow + bottom sheet + success animation, ~1h prescriptions + reminders, ~1h i18n
+ admin + accessibility pass, ~0.5h tests + README. See `AI_LOG.md` for how AI
was used and what I rejected.
