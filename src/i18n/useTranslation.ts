import { useCallback } from 'react';

import { useAppStore } from '@/store/useAppStore';

import { translations, type TranslationKey } from './translations';

/**
 * `t('key')` resolves against the active language, falling back to English if a
 * key is missing in that language (so a half-translated string never shows a
 * raw key to the user).
 */
export function useTranslation(): { t: (key: TranslationKey) => string } {
  const language = useAppStore((s) => s.language);
  const t = useCallback(
    (key: TranslationKey): string =>
      translations[language][key] ?? translations.en[key] ?? key,
    [language],
  );
  return { t };
}
