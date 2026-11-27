/**
 * Runtime validation for the remote config.
 *
 * The config is attacker-shaped data from the point of view of the app: an
 * admin could ship anything from a dashboard without a release. We validate the
 * *envelope* strictly (theme colours, tabs, section headers) because the whole
 * UI is derived from it, but we are deliberately lenient about section `items`
 * and section `type`: an unknown section type must render nothing, not fail
 * validation and blank the screen. Each renderer parses its own items.
 */
import { z } from 'zod';

import type { LayoutConfig } from './types';

const hexColor = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, 'expected a hex colour');

const themeColorsSchema = z.object({
  primary: hexColor,
  secondary: hexColor,
  background: hexColor,
  surface: hexColor,
  textPrimary: hexColor,
  textSecondary: hexColor,
  accent: hexColor,
});

const festivalSchema = z.object({
  name: z.string(),
  greeting: z.string(),
  bannerImageUrl: z.string(),
});

const themeSchema = themeColorsSchema.extend({
  festival: festivalSchema,
});

const screenIdSchema = z.enum(['home', 'bookings', 'prescriptions', 'profile']);

const tabSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  icon: z.string().min(1),
  screen: screenIdSchema,
});

const backgroundSchema = z.object({
  kind: z.enum(['color', 'gradient', 'image']),
  value: z.string().min(1),
});

/**
 * Section envelope. `type` stays a free string and `items` stays `unknown[]` on
 * purpose — validation here must not reject a config just because it carries a
 * section type this build does not know how to render yet.
 */
const sectionSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  background: backgroundSchema,
  title: z.string().optional(),
  items: z.array(z.unknown()).default([]),
});

export const layoutConfigSchema = z.object({
  version: z.number(),
  theme: themeSchema,
  tabs: z.array(tabSchema).min(1),
  sections: z.array(sectionSchema),
});

export type ParsedLayoutConfig = z.infer<typeof layoutConfigSchema>;

export interface ConfigValidationOk {
  ok: true;
  config: LayoutConfig;
}
export interface ConfigValidationError {
  ok: false;
  error: string;
}
export type ConfigValidationResult = ConfigValidationOk | ConfigValidationError;

/**
 * Validate a raw config payload. Returns a discriminated result rather than
 * throwing, so callers (and the cache path) can fall back cleanly.
 */
export function validateConfig(raw: unknown): ConfigValidationResult {
  const result = layoutConfigSchema.safeParse(raw);
  if (!result.success) {
    const first = result.error.issues[0];
    const path = first?.path.join('.') ?? '(root)';
    return { ok: false, error: `${path}: ${first?.message ?? 'invalid config'}` };
  }
  return { ok: true, config: result.data as LayoutConfig };
}
