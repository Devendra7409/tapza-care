/**
 * Typed mock endpoints, matching the assignment contract:
 *   GET  /config                                  -> LayoutConfig
 *   GET  /doctors                                 -> Doctor[]
 *   GET  /slots?doctorId=&date=YYYY-MM-DD          -> Slot[]
 *   POST /bookings {doctorId, slotId}              -> Booking (201) | 409
 *   GET  /prescriptions                            -> Prescription[]
 */
import { validateConfig } from '@/config/schema';
import type {
  Booking,
  Doctor,
  LayoutConfig,
  Prescription,
  Slot,
} from '@/config/types';

import { ApiError, getMockSettings, mockRequest } from './client';
import { configFestival } from './mockData/configFestival';
import { configNormal } from './mockData/configNormal';
import { doctors } from './mockData/doctors';
import { prescriptions } from './mockData/prescriptions';

export type ConfigVariant = 'normal' | 'festival';

const CONFIGS: Record<ConfigVariant, LayoutConfig> = {
  normal: configNormal,
  festival: configFestival,
};

/** GET /config — validated before returning, so bad config fails loudly. */
export async function getConfig(variant: ConfigVariant): Promise<LayoutConfig> {
  return mockRequest(() => {
    if (getMockSettings().failConfig) {
      throw new ApiError(500, 'Config service unavailable');
    }
    const result = validateConfig(CONFIGS[variant]);
    if (!result.ok) {
      throw new ApiError(422, `Invalid config: ${result.error}`);
    }
    return result.config;
  });
}

/** GET /doctors */
export async function getDoctors(): Promise<Doctor[]> {
  return mockRequest(() => doctors);
}

// --- Slots -----------------------------------------------------------------

/** Slots already booked this session, so a repeat booking yields a real 409. */
const bookedSlotIds = new Set<string>();

const SLOT_TIMES: Array<{ h: number; m: number }> = [
  { h: 9, m: 0 },
  { h: 9, m: 30 },
  { h: 10, m: 0 },
  { h: 11, m: 30 },
  { h: 12, m: 0 },
  { h: 16, m: 0 },
  { h: 16, m: 30 },
  { h: 17, m: 0 },
  { h: 18, m: 30 },
  { h: 19, m: 0 },
];

/** Deterministic pseudo-availability so re-fetching a date is stable. */
function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/** GET /slots?doctorId=&date=YYYY-MM-DD */
export async function getSlots(doctorId: string, date: string): Promise<Slot[]> {
  return mockRequest(() =>
    SLOT_TIMES.map(({ h, m }, index) => {
      const id = `slot-${doctorId}-${date}-${h}${m}`;
      const starts = new Date(`${date}T00:00:00+05:30`);
      starts.setHours(h, m, 0, 0);
      const ends = new Date(starts.getTime() + 30 * 60 * 1000);
      // Deterministic unavailability (~1 in 3), minus anything booked live.
      const seeded = hashString(id) % 3 === 0;
      const available = !seeded && !bookedSlotIds.has(id);
      return {
        id,
        doctorId,
        startsAt: starts.toISOString(),
        endsAt: ends.toISOString(),
        available,
      } satisfies Slot;
    }),
  );
}

// --- Bookings --------------------------------------------------------------

/**
 * POST /bookings — 201 on success, 409 if the slot is taken.
 * Honours the `slotTakenRate` knob so a forced-failure demo is one toggle away.
 */
export async function postBooking(
  doctorId: string,
  slotId: string,
): Promise<Booking> {
  return mockRequest(
    () => {
      const { slotTakenRate } = getMockSettings();
      const collides = bookedSlotIds.has(slotId) || Math.random() < slotTakenRate;
      if (collides) {
        throw new ApiError(409, 'That slot was just taken. Please pick another.');
      }
      bookedSlotIds.add(slotId);
      return {
        id: `bk-${Date.now()}`,
        doctorId,
        slotId,
        createdAt: new Date().toISOString(),
        status: 'confirmed',
      } satisfies Booking;
    },
    // Confirming should feel instant; reconcile is quick.
    { latencyMs: 450, ignoreFailRate: true },
  );
}

/** GET /prescriptions */
export async function getPrescriptions(): Promise<Prescription[]> {
  return mockRequest(() =>
    getMockSettings().emptyPrescriptions ? [] : prescriptions,
  );
}
