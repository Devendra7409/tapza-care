/**
 * App-level persisted state.
 *
 *  - `configVariant`  : which published config the app requests (normal | festival).
 *                       This is the runtime switch — flipping it re-fetches and
 *                       re-themes with no code change.
 *  - `takenDoses`     : which medicine doses the patient has marked as taken,
 *                       keyed per prescription / medicine / timing / day.
 *
 * Both persist to AsyncStorage so the app resumes where the patient left off.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { ConfigVariant } from '@/api/endpoints';
import type { DoseTiming } from '@/config/types';
import type { LanguageCode } from '@/i18n/translations';

/** Local calendar day (YYYY-MM-DD) so "taken" resets each day. */
export function todayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function doseKey(
  prescriptionId: string,
  medicineId: string,
  timing: DoseTiming,
  day = todayKey(),
): string {
  return `${prescriptionId}:${medicineId}:${timing}:${day}`;
}

interface AppState {
  configVariant: ConfigVariant;
  setConfigVariant: (variant: ConfigVariant) => void;

  language: LanguageCode;
  setLanguage: (language: LanguageCode) => void;

  takenDoses: Record<string, boolean>;
  toggleDose: (key: string) => void;
  isDoseTaken: (key: string) => boolean;

  hydrated: boolean;
  setHydrated: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      configVariant: 'normal',
      setConfigVariant: (configVariant) => set({ configVariant }),

      language: 'en',
      setLanguage: (language) => set({ language }),

      takenDoses: {},
      toggleDose: (key) =>
        set((state) => {
          const next = { ...state.takenDoses };
          if (next[key]) {
            delete next[key];
          } else {
            next[key] = true;
          }
          return { takenDoses: next };
        }),
      isDoseTaken: (key) => Boolean(get().takenDoses[key]),

      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
    }),
    {
      name: 'tapza-care-app-state',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        configVariant: state.configVariant,
        language: state.language,
        takenDoses: state.takenDoses,
      }),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
