import { WifiOff } from 'lucide-react';

/** A page of the offline shell that has nothing to show but this. */
export function OfflineMessage({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="flex h-full min-h-[60vh] flex-1 flex-col items-center justify-center bg-bg p-8 text-center">
      <WifiOff aria-hidden="true" className="mb-6 size-16 text-fg-subtle" />
      <h1 className="mb-3 text-title font-semibold text-fg">{title}</h1>
      <p className="mb-8 max-w-xs text-body text-fg-muted">{description}</p>
      {children}
    </div>
  );
}
