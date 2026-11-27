/**
 * Mock network client.
 *
 * Everything the app fetches goes through `mockRequest`, which simulates
 * latency and failure so resilience (slow network, failed config, empty lists)
 * can be exercised on demand. The knobs live here as an observable singleton so
 * the in-app Admin screen can flip them at runtime without prop-drilling.
 */
import { useSyncExternalStore } from 'react';

export interface MockSettings {
  /** Simulated round-trip latency in ms, applied to every request. */
  latencyMs: number;
  /** Probability [0..1] that any request fails with a 503. */
  failRate: number;
  /** Force `GET /config` to fail — used to demo cached-config fallback. */
  failConfig: boolean;
  /** Force `GET /prescriptions` to return an empty list. */
  emptyPrescriptions: boolean;
  /** Probability [0..1] that `POST /bookings` returns 409 (slot taken). */
  slotTakenRate: number;
}

const DEFAULT_SETTINGS: MockSettings = {
  latencyMs: 700,
  failRate: 0,
  failConfig: false,
  emptyPrescriptions: false,
  slotTakenRate: 0,
};

let settings: MockSettings = { ...DEFAULT_SETTINGS };
const listeners = new Set<() => void>();

export function getMockSettings(): MockSettings {
  return settings;
}

export function setMockSettings(patch: Partial<MockSettings>): void {
  settings = { ...settings, ...patch };
  listeners.forEach((l) => l());
}

export function resetMockSettings(): void {
  setMockSettings(DEFAULT_SETTINGS);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** React binding for the Admin screen. */
export function useMockSettings(): MockSettings {
  return useSyncExternalStore(subscribe, getMockSettings, getMockSettings);
}

/** Error carrying an HTTP-style status so callers can branch (e.g. 409). */
export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface RequestOptions {
  /** Skip the global random-failure roll (used by endpoints with their own). */
  ignoreFailRate?: boolean;
  /** Per-call latency override (e.g. optimistic reconcile can be snappier). */
  latencyMs?: number;
}

/**
 * Run a mock endpoint body behind simulated latency + failure.
 * The `produce` callback returns the payload (or throws an ApiError itself,
 * e.g. for a 409).
 */
export async function mockRequest<T>(
  produce: () => T | Promise<T>,
  options: RequestOptions = {},
): Promise<T> {
  const { latencyMs, failRate } = settings;
  await delay(options.latencyMs ?? latencyMs);

  if (!options.ignoreFailRate && failRate > 0 && Math.random() < failRate) {
    throw new ApiError(503, 'Network request failed. Please try again.');
  }

  return produce();
}
