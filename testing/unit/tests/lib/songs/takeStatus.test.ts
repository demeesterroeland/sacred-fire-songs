// Story 6.1.16 / G4.3 (#400): status pills of a take row, as data.
import { describe, expect, it } from 'vitest';
import { takeStatusPills } from '@/lib/songs/takeStatus';

const share = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ id: `s${i}`, user_id: `u${i}`, email: `u${i}@example.org`, full_name: null }));

describe('takeStatusPills', () => {
  it('is empty for a private take nobody has seen', () => {
    expect(takeStatusPills({ is_owner: true, is_public: false, shared_with: [] })).toEqual([]);
  });

  it('shows Public and Shared with the count for a public take shared with two people', () => {
    expect(takeStatusPills({ is_owner: true, is_public: true, shared_with: share(2) })).toEqual([
      { kind: 'public' },
      { kind: 'shared', count: 2 },
    ]);
  });

  it('shows Shared with the count for a private take shared with one person', () => {
    expect(takeStatusPills({ is_owner: true, is_public: false, shared_with: share(1) })).toEqual([{ kind: 'shared', count: 1 }]);
  });

  it('shows only Public for a public take of someone else, never a share count', () => {
    expect(takeStatusPills({ is_owner: false, is_public: true, shared_with: undefined })).toEqual([{ kind: 'public' }]);
  });

  it('shows no pill for a take shared with me (the row says who shared it)', () => {
    expect(takeStatusPills({ is_owner: false, is_public: false, is_shared: true })).toEqual([]);
  });

  it('marks a singer linked to a musician profile as verified', () => {
    expect(
      takeStatusPills({ is_owner: true, singer_profile_id: 'p1', singer_profile: { id: 'p1', email: '', full_name: 'Nina', avatar_url: null, is_musician: true } })
    ).toEqual([{ kind: 'verified' }]);
  });

  it('shows nothing extra for a singer linked to a plain member profile', () => {
    expect(
      takeStatusPills({ is_owner: true, singer_profile_id: 'p1', singer_profile: { id: 'p1', email: '', full_name: 'Nina', avatar_url: null, is_musician: false } })
    ).toEqual([]);
  });

  it('marks a singer without an account as not linked while no invitation was sent', () => {
    expect(takeStatusPills({ is_owner: true, singer_name: 'Ana' })).toEqual([{ kind: 'unlinked' }]);
    expect(takeStatusPills({ is_owner: true, singer_name: 'Ana', singer_invited: false })).toEqual([{ kind: 'unlinked' }]);
  });

  it('shows "pending invite" only once an invitation was really sent for the take\'s address (Story 3.6.7, #674)', () => {
    expect(takeStatusPills({ is_owner: true, singer_name: 'Ana', singer_invited: true })).toEqual([{ kind: 'pending' }]);
  });

  it('shows neither status to anyone but the owner (it is the owner\'s to-do)', () => {
    expect(takeStatusPills({ is_owner: false, is_public: true, singer_name: 'Ana', singer_invited: true })).toEqual([{ kind: 'public' }]);
    expect(takeStatusPills({ is_owner: false, is_public: true, singer_name: 'Ana' })).toEqual([{ kind: 'public' }]);
  });

  it('shows neither status once the singer is linked, whatever was invited before', () => {
    expect(
      takeStatusPills({
        is_owner: true,
        singer_name: 'Ana',
        singer_invited: true,
        singer_profile_id: 'p1',
        singer_profile: { id: 'p1', email: '', full_name: 'Ana', avatar_url: null, is_musician: false },
      })
    ).toEqual([]);
  });

  it('never says a linked singer has no account, even when the profile could not be read (Story 4.6.9, #846)', () => {
    expect(takeStatusPills({ is_owner: true, singer_name: 'Ana', singer_profile_id: 'p1', singer_profile: null })).toEqual([]);
  });

  it('lists visibility before the singer status', () => {
    expect(takeStatusPills({ is_owner: true, is_public: true, singer_name: 'Ana', singer_invited: true }).map((p) => p.kind)).toEqual(['public', 'pending']);
  });
});
