'use client';

import type { ComponentProps } from 'react';
import { AppLink } from '@/components/ui/app-link';
import { useOfflineReadOnly } from '@/hooks/useOfflineReadOnly';
import { cn } from '@/lib/utils';

/**
 * A link that leads to a save screen (add a song, new playlist, edit). While offline it stays where it is, greyed
 * out with "Not available offline", and goes nowhere (Story 4.3.7, #363).
 */
export function WriteLink({ href, onClick, className, children, ...rest }: ComponentProps<typeof AppLink>) {
  const { readOnly, hint } = useOfflineReadOnly();
  if (readOnly) {
    return (
      <span role="link" tabIndex={0} aria-disabled="true" title={hint} className={cn(className, 'cursor-not-allowed opacity-50')}>
        {children}
      </span>
    );
  }
  return (
    <AppLink href={href} onClick={onClick} className={className} {...rest}>
      {children}
    </AppLink>
  );
}
