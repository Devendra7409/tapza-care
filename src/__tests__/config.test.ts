import { configFestival } from '@/api/mockData/configFestival';
import { configNormal } from '@/api/mockData/configNormal';
import { validateConfig } from '@/config/schema';

describe('config validation', () => {
  it('accepts the shipped normal and festival configs', () => {
    expect(validateConfig(configNormal).ok).toBe(true);
    expect(validateConfig(configFestival).ok).toBe(true);
  });

  it('tolerates an unknown section type (forward-compatible)', () => {
    const withUnknown = {
      ...configNormal,
      sections: [
        ...configNormal.sections,
        {
          id: 'future',
          type: 'teleconsult_v9',
          background: { kind: 'color', value: '#FFFFFF' },
          items: [{ anything: true }],
        },
      ],
    };
    const result = validateConfig(withUnknown);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.config.sections.some((s) => s.type === 'teleconsult_v9')).toBe(true);
    }
  });

  it('defaults missing section items to an empty array', () => {
    const noItems = {
      ...configNormal,
      sections: [
        {
          id: 'bare',
          type: 'offer_strip',
          background: { kind: 'color', value: '#FFFFFF' },
        },
      ],
    };
    const result = validateConfig(noItems);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.config.sections[0]?.items).toEqual([]);
    }
  });

  it('rejects a config with a malformed theme colour', () => {
    const bad = {
      ...configNormal,
      theme: { ...configNormal.theme, primary: 'teal' },
    };
    const result = validateConfig(bad);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('theme.primary');
    }
  });

  it('rejects a config with no tabs', () => {
    const bad = { ...configNormal, tabs: [] };
    expect(validateConfig(bad).ok).toBe(false);
  });

  it('rejects a non-object payload', () => {
    expect(validateConfig(null).ok).toBe(false);
    expect(validateConfig('oops').ok).toBe(false);
  });
});
