import { render } from '@testing-library/react-native';
import React from 'react';

import { SectionRenderer } from '@/components/sections/SectionRenderer';
import type { SectionConfig } from '@/config/types';
import { configNormal } from '@/api/mockData/configNormal';
import { ThemeProvider } from '@/theme/ThemeProvider';

// Reanimated's shared value type isn't constructed here; a plain { value }
// object is enough for the renderers we exercise (only HeroBanner reads it,
// and that path runs through the Reanimated jest mock).
const scrollY = { value: 0 } as never;

function renderSection(section: SectionConfig) {
  return render(
    <ThemeProvider colors={configNormal.theme}>
      <SectionRenderer
        section={section}
        scrollY={scrollY}
        onNavigate={jest.fn()}
        onBookDoctor={jest.fn()}
        onBookService={jest.fn()}
      />
    </ThemeProvider>,
  );
}

describe('SectionRenderer', () => {
  it('renders an offer_strip with its message', () => {
    const { getByText } = renderSection({
      id: 'offer',
      type: 'offer_strip',
      background: { kind: 'color', value: '#F4A72C' },
      items: [{ message: 'Free home sample pickup', emoji: '🩺' }],
    });
    expect(getByText('Free home sample pickup')).toBeTruthy();
  });

  it('renders category chips from items', () => {
    const { getByText } = renderSection({
      id: 'cats',
      type: 'category_chips',
      background: { kind: 'color', value: '#FFFFFF' },
      title: 'Categories',
      items: [
        { id: 'consult', label: 'Consult', icon: 'stethoscope' },
        { id: 'lab', label: 'Lab tests', icon: 'flask' },
      ],
    });
    expect(getByText('Consult')).toBeTruthy();
    expect(getByText('Lab tests')).toBeTruthy();
  });

  it('renders nothing for an unknown section type and does not crash', () => {
    const { toJSON } = renderSection({
      id: 'future',
      type: 'holographic_consult_v3',
      background: { kind: 'color', value: '#FFFFFF' },
      items: [{ foo: 'bar' }],
    });
    expect(toJSON()).toBeNull();
  });

  it('drops malformed items instead of crashing the section', () => {
    const { getByText, queryByText } = renderSection({
      id: 'cats',
      type: 'category_chips',
      background: { kind: 'color', value: '#FFFFFF' },
      items: [
        { id: 'ok', label: 'Consult', icon: 'stethoscope' },
        { id: 'bad' }, // missing label + icon -> dropped
      ],
    });
    expect(getByText('Consult')).toBeTruthy();
    expect(queryByText('undefined')).toBeNull();
  });
});
