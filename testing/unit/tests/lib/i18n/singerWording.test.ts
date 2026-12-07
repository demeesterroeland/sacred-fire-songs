// Story 4.6.9 (#846): plain wording for the singer of a recording.
import { describe, expect, it } from 'vitest';
import { DICTIONARIES } from '@/lib/i18n';

const texts = DICTIONARIES.en as Record<string, string>;

describe('singer wording (English)', () => {
  it('uses no form of "attribution" anywhere a user can read it', () => {
    expect(Object.entries(texts).filter(([, text]) => /attribut/i.test(text))).toEqual([]);
  });

  it('uses the owner\'s words for the profile list, the toasts and the changed-meanwhile hint', () => {
    expect(texts['user.profile.attributedRecordings']).toBe('Recordings with this singer');
    expect(texts['user.profile.noAttributedRecordings']).toBe('No recordings with this singer yet.');
    expect(texts['recording.attribution.success']).toBe('Singer saved.');
    expect(texts['recording.attribution.removeSuccess']).toBe('Singer removed.');
    expect(texts['recording.attribution.error']).toBe('Failed to save the singer.');
    expect(texts['recording.attribution.changedMeanwhile']).toContain('Open "Who is singing?" again');
  });
});
