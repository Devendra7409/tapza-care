# docs

Screenshots and the demo video live here.

## Required (per the brief)

- `screenshots/` — both themes (normal + Diwali), the booking flow, prescriptions.
- `demo.mp4` — a 2–3 minute walkthrough showing:
  1. Both themes (switch at runtime from Admin / Profile).
  2. The booking flow **with a forced failure** (Admin → "Force slot‑taken (409)").
  3. Reminders (open a prescription, mark doses, "Remind me").

Record on a real Android device if possible.

## Capturing screenshots quickly

```bash
# with a device/emulator connected:
adb exec-out screencap -p > docs/screenshots/home-normal.png
adb exec-out screencap -p > docs/screenshots/home-festival.png
```

## Recording the demo

```bash
adb shell screenrecord /sdcard/demo.mp4     # Ctrl-C to stop (max 3 min)
adb pull /sdcard/demo.mp4 docs/demo.mp4
```
