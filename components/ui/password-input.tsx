'use client';

import * as React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useLocale } from '@/context/LocaleContext';
import { cn } from '@/lib/utils';

export interface PasswordInputProps extends Omit<React.ComponentProps<'input'>, 'type'> {
  /** Optional trailing content rendered after the toggle button inside the right edge (e.g. a "Forgot" link). */
  endAdornment?: React.ReactNode;
}

/**
 * Password field with a 44 px show/hide toggle that appears only once a character has been entered
 * and resets back to masked when cleared (Story 6.1.42, #768).
 */
const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, value, defaultValue, onChange, endAdornment, ...props }, ref) => {
    const { t } = useLocale();
    const [revealed, setRevealed] = React.useState(false);
    const [uncontrolledHasValue, setUncontrolledHasValue] = React.useState(() =>
      typeof defaultValue === 'string' || typeof defaultValue === 'number'
        ? String(defaultValue).length > 0
        : false,
    );

    const isControlled = value !== undefined;
    const hasValue = isControlled
      ? String(value).length > 0
      : uncontrolledHasValue;
    const isVisible = hasValue && revealed;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const nextHasValue = e.target.value.length > 0;
      if (!isControlled) setUncontrolledHasValue(nextHasValue);
      if (!nextHasValue && revealed) setRevealed(false);
      onChange?.(e);
    };

    const rightPadding = endAdornment
      ? (hasValue ? 'pr-36' : 'pr-24')
      : (hasValue ? 'pr-12' : undefined);

    return (
      <div className="relative">
        <Input
          ref={ref}
          type={isVisible ? 'text' : 'password'}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          className={cn(className, rightPadding)}
          {...props}
        />
        {(hasValue || endAdornment) && (
          <div className="absolute right-0.5 top-1/2 flex -translate-y-1/2 items-center">
            {hasValue && (
              <button
                type="button"
                onClick={() => setRevealed((prev) => !prev)}
                aria-label={isVisible ? t('settings.security.hidePassword') : t('settings.security.showPassword')}
                aria-pressed={isVisible}
                className="size-tap inline-flex items-center justify-center rounded-control text-fg-muted transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-focus"
              >
                {isVisible
                  ? <Eye className="w-4 h-4" aria-hidden="true" />
                  : <EyeOff className="w-4 h-4" aria-hidden="true" />}
              </button>
            )}
            {endAdornment}
          </div>
        )}
      </div>
    );
  },
);
PasswordInput.displayName = 'PasswordInput';

export { PasswordInput };
