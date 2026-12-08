// @vitest-environment jsdom
// #880: a warning toast is recognisable as one: its own icon and border, not sonner's unstyled default.
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { toast } from 'sonner';
import ThemedToaster from '@/components/providers/ThemedToaster';

vi.mock('@/context/UserPreferencesContext', () => ({ useUserPreferences: () => ({ resolvedTheme: 'light' }) }));
window.matchMedia ??= ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as never;

afterEach(cleanup);

it('shows a warning with an icon and the accent border', async () => {
  render(<ThemedToaster />);
  act(() => void toast.warning('No invitation was sent'));
  const item = (await screen.findByText('No invitation was sent')).closest('[data-sonner-toast]')!;
  expect(item.className).toContain('border-accent!');
  expect(item.querySelector('[data-icon] svg.lucide-triangle-alert')).not.toBeNull();
});
