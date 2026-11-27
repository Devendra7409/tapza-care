/**
 * Config provider.
 *
 * Owns the `GET /config` lifecycle and makes the resolved config + theme
 * available to the tree. Resilience rules live here:
 *  - success    -> cache it as last-good, render normally,
 *  - failure    -> fall back to the cached config (stale banner) if we have one,
 *                  otherwise surface a retryable error,
 *  - switching  -> changing the variant re-fetches and re-themes.
 */
import { useQuery } from '@tanstack/react-query';
import React, { createContext, useContext, useEffect, useState } from 'react';

import { getConfig, type ConfigVariant } from '@/api/endpoints';
import { configNormal } from '@/api/mockData/configNormal';
import { useAppStore } from '@/store/useAppStore';
import { ThemeProvider } from '@/theme/ThemeProvider';

import { cacheConfig, readCachedConfig } from './configCache';
import type { LayoutConfig } from './types';

interface ConfigContextValue {
  config: LayoutConfig;
  variant: ConfigVariant;
  /** True when we are showing a cached config because the live fetch failed. */
  isStale: boolean;
  refetch: () => void;
}

const ConfigContext = createContext<ConfigContextValue | null>(null);

export interface ConfigGateProps {
  children: React.ReactNode;
  /** Shown while the first config loads (full-screen skeleton). */
  loadingFallback: React.ReactNode;
  /** Shown when the config fails and no cache exists. */
  errorFallback: (retry: () => void) => React.ReactNode;
}

export function ConfigProvider({
  children,
  loadingFallback,
  errorFallback,
}: ConfigGateProps): React.ReactElement {
  const variant = useAppStore((s) => s.configVariant);
  const hydrated = useAppStore((s) => s.hydrated);
  const [cachedFallback, setCachedFallback] = useState<LayoutConfig | null>(null);

  const query = useQuery({
    queryKey: ['config', variant],
    queryFn: () => getConfig(variant),
    enabled: hydrated,
    retry: 1,
    staleTime: 60_000,
  });

  // Persist last-good config on every successful fetch.
  useEffect(() => {
    if (query.data) {
      void cacheConfig(variant, query.data);
    }
  }, [query.data, variant]);

  // On error, try the cache so the app stays usable offline.
  useEffect(() => {
    let active = true;
    if (query.isError) {
      void readCachedConfig(variant).then((cached) => {
        if (active) {
          setCachedFallback(cached);
        }
      });
    } else {
      setCachedFallback(null);
    }
    return () => {
      active = false;
    };
  }, [query.isError, variant]);

  // Boot fallbacks render before a config resolves, so they get a default theme
  // (the normal palette) — this is why skeletons already look like Tapza.
  const boot = (node: React.ReactNode) => (
    <ThemeProvider colors={configNormal.theme}>{node}</ThemeProvider>
  );

  if (!hydrated || (query.isLoading && !query.data)) {
    return boot(loadingFallback);
  }

  const resolved = query.data ?? cachedFallback;

  if (!resolved) {
    if (query.isError) {
      return boot(errorFallback(() => void query.refetch()));
    }
    return boot(loadingFallback);
  }

  const value: ConfigContextValue = {
    config: resolved,
    variant,
    isStale: !query.data && Boolean(cachedFallback),
    refetch: () => void query.refetch(),
  };

  return (
    <ConfigContext.Provider value={value}>
      <ThemeProvider colors={resolved.theme}>{children}</ThemeProvider>
    </ConfigContext.Provider>
  );
}

export function useConfig(): ConfigContextValue {
  const ctx = useContext(ConfigContext);
  if (!ctx) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return ctx;
}
