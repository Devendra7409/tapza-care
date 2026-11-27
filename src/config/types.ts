/**
 * Domain types for Tapza Care.
 *
 * These mirror the shapes in the assignment's mock-backend contract. The
 * `LayoutConfig` is the single source of truth for what the Home screen renders
 * and for the colour theme — nothing visual is hard-coded in components.
 */

// --- Theme -----------------------------------------------------------------

export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
}

export interface FestivalTheme {
  name: string;
  greeting: string;
  bannerImageUrl: string;
}

export interface ConfigTheme extends ThemeColors {
  festival: FestivalTheme;
}

// --- Tabs ------------------------------------------------------------------

export type ScreenId = 'home' | 'bookings' | 'prescriptions' | 'profile';

export interface TabConfig {
  id: string;
  label: string;
  icon: string;
  screen: ScreenId;
}

// --- Sections --------------------------------------------------------------

export type SectionBackgroundKind = 'color' | 'gradient' | 'image';

export interface SectionBackground {
  kind: SectionBackgroundKind;
  /**
   * For `color`: a hex string.
   * For `gradient`: two or more comma-separated hex stops, e.g. "#FFB347,#FF5E62".
   * For `image`: a URL.
   */
  value: string;
}

/**
 * The known section renderers. The config may carry an unknown `type`; such a
 * section is skipped (renders nothing) rather than crashing the screen.
 */
export type KnownSectionType =
  | 'hero_banner'
  | 'category_chips'
  | 'quick_actions'
  | 'service_grid'
  | 'doctor_carousel'
  | 'offer_strip';

export interface SectionConfig {
  id: string;
  type: string; // intentionally wide — unknown types are tolerated
  background: SectionBackground;
  title?: string;
  items: unknown[]; // validated per-renderer, not globally
}

export interface LayoutConfig {
  version: number;
  theme: ConfigTheme;
  tabs: TabConfig[];
  sections: SectionConfig[];
}

// --- Section item shapes ---------------------------------------------------
// Each renderer parses its own items from `unknown[]`, so these are the
// "expected" shapes used by the per-section item schemas.

export interface HeroBannerItem {
  greeting: string;
  subtitle?: string;
  imageUrl?: string;
  ctaLabel?: string;
}

export interface CategoryChipItem {
  id: string;
  label: string;
  icon: string;
}

export interface QuickActionItem {
  id: string;
  label: string;
  icon: string;
  screen: ScreenId;
}

export interface ServiceCardItem {
  id: string;
  name: string;
  imageUrl: string;
  priceInr: number;
  badge?: string;
}

export interface DoctorCardItem {
  id: string;
  name: string;
  specialty: string;
  photoUrl: string;
  nextSlotLabel: string;
  feeInr: number;
}

export interface OfferStripItem {
  message: string;
  emoji?: string;
}

// --- Backend entities ------------------------------------------------------

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  photoUrl: string;
  feeInr: number;
  languages: string[];
}

export interface Slot {
  id: string;
  doctorId: string;
  startsAt: string; // ISO
  endsAt: string; // ISO
  available: boolean;
}

export interface Booking {
  id: string;
  doctorId: string;
  slotId: string;
  createdAt: string;
  status: 'confirmed';
}

export type DoseTiming = 'morning' | 'afternoon' | 'night';

export interface Medicine {
  id: string;
  name: string;
  dose: string;
  days: number;
  timing: DoseTiming[];
}

export interface Prescription {
  id: string;
  issuedAt: string;
  doctorName: string;
  clinicName: string;
  medicines: Medicine[];
}
