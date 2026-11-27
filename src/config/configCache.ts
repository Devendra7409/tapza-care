/**
 * Last-good-config cache.
 *
 * The app must stay usable when `GET /config` fails. We persist the most recent
 * validated config per variant to AsyncStorage and replay it (re-validated)
 * when the network is down.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ConfigVariant } from '@/api/endpoints';

import { validateConfig } from './schema';
import type { LayoutConfig } from './types';

const keyFor = (variant: ConfigVariant) => `tapza-care-config-cache:${variant}`;

export async function cacheConfig(
  variant: ConfigVariant,
  config: LayoutConfig,
): Promise<void> {
  try {
    await AsyncStorage.setItem(keyFor(variant), JSON.stringify(config));
  } catch {
    // Caching is best-effort; a write failure must not break the app.
  }
}

export async function readCachedConfig(
  variant: ConfigVariant,
): Promise<LayoutConfig | null> {
  try {
    const raw = await AsyncStorage.getItem(keyFor(variant));
    if (!raw) {
      return null;
    }
    // Re-validate: a cached payload from an older build could be stale/invalid.
    const result = validateConfig(JSON.parse(raw));
    return result.ok ? result.config : null;
  } catch {
    return null;
  }
}
