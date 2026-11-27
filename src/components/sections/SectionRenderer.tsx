/**
 * Maps a config section to its renderer. The entire Home screen is driven by
 * this switch: section order, type and content all come from config. An unknown
 * `type` falls through to `null` — it renders nothing and never crashes, which
 * is the contract for forward-compatible configs.
 */
import React from 'react';
import { type SharedValue } from 'react-native-reanimated';

import type { ScreenId, SectionConfig, ServiceCardItem } from '@/config/types';

import { CategoryChips } from './CategoryChips';
import { DoctorCarousel } from './DoctorCarousel';
import { HeroBanner } from './HeroBanner';
import { OfferStrip } from './OfferStrip';
import { QuickActions } from './QuickActions';
import { ServiceGrid } from './ServiceGrid';

export interface SectionRendererProps {
  section: SectionConfig;
  scrollY: SharedValue<number>;
  onNavigate: (screen: ScreenId) => void;
  onBookDoctor: (doctorId: string) => void;
  onBookService: (service: ServiceCardItem) => void;
}

export function SectionRenderer({
  section,
  scrollY,
  onNavigate,
  onBookDoctor,
  onBookService,
}: SectionRendererProps): React.ReactElement | null {
  switch (section.type) {
    case 'hero_banner':
      return (
        <HeroBanner
          section={section}
          scrollY={scrollY}
          onCta={() => onNavigate('bookings')}
        />
      );
    case 'category_chips':
      return <CategoryChips section={section} />;
    case 'quick_actions':
      return <QuickActions section={section} onNavigate={onNavigate} />;
    case 'service_grid':
      return <ServiceGrid section={section} onSelect={onBookService} />;
    case 'doctor_carousel':
      return <DoctorCarousel section={section} onSelect={onBookDoctor} />;
    case 'offer_strip':
      return <OfferStrip section={section} />;
    default:
      // Unknown section type — render nothing.
      return null;
  }
}
