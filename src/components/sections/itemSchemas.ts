/**
 * Per-section item schemas.
 *
 * The config envelope keeps `items: unknown[]`, so each renderer parses its own
 * items here. Malformed items are dropped (not fatal): a section with one bad
 * card still renders its good cards, and a fully-bad section renders empty.
 */
import { z } from 'zod';

const screenId = z.enum(['home', 'bookings', 'prescriptions', 'profile']);

export const heroBannerItemSchema = z.object({
  greeting: z.string(),
  subtitle: z.string().optional(),
  imageUrl: z.string().optional(),
  ctaLabel: z.string().optional(),
});

export const categoryChipItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  icon: z.string(),
});

export const quickActionItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  icon: z.string(),
  screen: screenId,
});

export const serviceCardItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  imageUrl: z.string(),
  priceInr: z.number(),
  badge: z.string().optional(),
});

export const doctorCardItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  specialty: z.string(),
  photoUrl: z.string(),
  nextSlotLabel: z.string(),
  feeInr: z.number(),
});

export const offerStripItemSchema = z.object({
  message: z.string(),
  emoji: z.string().optional(),
});

/** Parse `unknown[]` into a typed array, silently dropping invalid entries. */
export function parseItems<T>(items: unknown[], schema: z.ZodType<T>): T[] {
  const out: T[] = [];
  for (const raw of items) {
    const parsed = schema.safeParse(raw);
    if (parsed.success) {
      out.push(parsed.data);
    }
  }
  return out;
}
