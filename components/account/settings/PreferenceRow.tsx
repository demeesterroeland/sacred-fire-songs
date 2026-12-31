"use client";

import { Switch } from "@/components/ui/switch";
import { useLocale } from "@/context/LocaleContext";

interface PreferenceRowProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  disabled?: boolean;
  notSupported?: boolean;
  /** Why the switch is greyed out (offline hint); shown as its tooltip. */
  title?: string;
  children?: React.ReactNode;
}

/** One preference: what it does, a switch, and below the text whatever belongs to it. */
export function PreferenceRow({
  icon, label, description, checked, onCheckedChange,
  disabled, notSupported, title, children,
}: PreferenceRowProps) {
  const { t } = useLocale();
  return (
    <div className={`flex min-h-tap items-center justify-between p-4 bg-surface rounded-panel border border-line transition-opacity ${disabled ? "opacity-50" : ""}`}>
      <div className="flex items-start gap-3 pr-4">
        <div className="mt-0.5 text-fg-muted" aria-hidden="true">{icon}</div>
        <div>
          <div className="flex items-center gap-2">
            <p className="font-medium text-fg">{label}</p>
          </div>
          <p className="text-sm text-fg-muted mt-0.5">
            {description}
            {notSupported && (
              <span className="text-fg-subtle block mt-1">{t('settings.prefs.notSupported')}</span>
            )}
          </p>
          {children}
        </div>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        title={title}
        aria-label={label}
        className="shrink-0"
      />
    </div>
  );
}
