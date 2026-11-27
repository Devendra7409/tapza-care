# AI_LOG

How AI (Claude Code) was used to build Tapza Care, the prompts that shaped the
code, and — importantly — **what I rejected**. I can explain and change every
file live.

## How I worked

I used Claude Code as a pair: I set the architecture and the contracts, had it
generate implementations file‑by‑file, then read, corrected and verified each
one (`tsc --noEmit`, `jest`, and a full Metro bundle). Nothing was accepted
blind.

## Prompts that shaped the code (paraphrased)

- **"Design a config‑driven home where sections, colours and order all come from
  `/config`, and an unknown section type renders nothing."**
  → the `SectionRenderer` switch with a `default: return null`, and a live
  unknown section (`insurance_calculator_v2`) kept in the normal config as a
  standing proof.

- **"Colours must come from the config theme; nothing hard‑coded in components."**
  → `ThemeProvider` derives the palette from `config.theme`; a static
  `tokens.ts` holds only spacing/type/radii. `useTheme()` is the only colour
  source. I kept one documented exception (`ConfigBootError`), see below.

- **"Validate the config but tolerate the future."**
  → zod validates the envelope strictly (colours, tabs) but keeps section `type`
  a free string and `items` `unknown[]`; each renderer parses its own items and
  drops malformed ones.

- **"Make confirming a booking feel instant."**
  → React Query optimistic mutation: flip the slot to unavailable `onMutate`,
  roll back `onError` (incl. real `409`), reconcile `onSettled`.

- **"Reveal sections on scroll and shrink the header, smoothly on mid‑range
  Android."**
  → Reanimated shared scroll offset drives `AnimatedSection` (UI‑thread
  interpolate), the hero parallax and the `HomeHeader` collapse.

## What I rejected / corrected

- **Rejected a single mutable global for mock settings wired through React
  context.** I kept the mock knobs as a small observable singleton in
  `api/client.ts` (`useSyncExternalStore`) so the network layer stays free of UI
  dependencies and the Admin screen can still bind to it.

- **Rejected letting the Reanimated Babel plugin's inline‑style warning stand.**
  Because our config has a property literally named `value`
  (`SectionBackground.value`), the plugin mistook `background.value` for a shared
  value and wrapped it in a `console.warn` — which also broke the Reanimated Jest
  mock. I set `disableInlineStylesWarning` and read the value into a local first.
  (A generated version that "just added a jest mock" would have hidden a real
  runtime warning on every render — rejected.)

- **Rejected an AI suggestion to pull in `react-native-vector-icons` directly.**
  Used `@expo/vector-icons` (bundled with Expo) and mapped *semantic* config icon
  names to glyphs with a safe fallback, so an unknown icon name from config can't
  crash a tile.

- **Rejected a Lottie dependency for the success animation.** Wrote a custom
  Reanimated + SVG checkmark (spring + self‑drawing tick) instead — fewer deps,
  full control, and it still satisfies the "custom success animation" bonus.

- **Rejected per‑screen colour literals the model reached for in a few places**
  (e.g. `#fff` borders) and routed them through `useTheme()` /
  `theme.colors.divider`.

- **Trimmed an over‑eager i18n pass** that tried to translate config‑authored
  content (section titles, the festival greeting). Those are authored per‑config
  on purpose; only app chrome goes through the i18n layer.

## Verification (not vibes)

- `npm run typecheck` — clean under `strict` (+ `noUncheckedIndexedAccess`).
- `npm test` — 15 tests across config validation, section rendering, booking.
- `npx expo export --platform android` — full Metro/Hermes bundle succeeds, which
  exercises the entire import graph.
- **Built the release APK and ran it on a Pixel 9a emulator**, driving every
  flow. This caught a real bug the static checks could not: opening the slot
  sheet threw `useTheme must be used within a ThemeProvider`, because
  `@gorhom/bottom-sheet` renders modal content through a portal mounted where
  `BottomSheetModalProvider` sits — and I had placed that provider *above*
  `ThemeProvider`. Fixed by moving it inside. Lesson logged here precisely
  because "typecheck + tests + bundle all pass" is not the same as "it runs".

## Toolchain bugs the device build surfaced (and the fixes)

Fixing the Android build was itself a debugging exercise worth owning:

1. `@expo/vector-icons` `^` range floated to 14.1.0 → pulled `expo-font@58`
   (a much newer SDK line) whose Gradle build applies an `expo-module-gradle-plugin`
   convention that SDK 52's autolinking doesn't register. Fix: pin `~14.0.4` and
   override `expo-font` to `13.0.4`.
2. After the pin, npm nested the single `expo-font` under `expo` only, so
   top-level `@expo/vector-icons` couldn't resolve it. Fix: clean reinstall to
   re-hoist.
3. `expo-modules-core` selected a Compose compiler for Kotlin 1.9.25 while RN
   0.76 ships Kotlin 1.9.24. Fix: pin `kotlinVersion: "1.9.24"` via
   `expo-build-properties`.
