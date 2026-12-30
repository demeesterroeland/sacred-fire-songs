import Link from 'next/link';
import type { ComponentProps } from 'react';

/**
 * The app's only link (#950): `next/link` with prefetching off. By default every link that scrolls into view
 * fetches its page in advance, two requests each, and a song list then looks like a crawler to the server's
 * protection. The pages are dynamic, so a prefetch brought no song data anyway. ESLint forbids importing
 * `next/link` anywhere else.
 */
export function AppLink({ prefetch = false, ...props }: ComponentProps<typeof Link>) {
  return <Link prefetch={prefetch} {...props} />;
}
