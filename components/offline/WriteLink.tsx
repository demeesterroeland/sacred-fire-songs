'use client';

import type { ComponentProps } from 'react';
import { AppLink } from '@/components/ui/app-link';

/** A link that leads to a save screen (add a song, new playlist). */
export function WriteLink(props: ComponentProps<typeof AppLink>) {
  return <AppLink {...props} />;
}
