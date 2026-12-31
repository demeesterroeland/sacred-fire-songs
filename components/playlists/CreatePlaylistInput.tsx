'use client';

import { useState, useTransition, useRef } from 'react';
import { Plus } from 'lucide-react';
import { createPlaylist } from '@/app/actions/playlistActions';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/context/LocaleContext';
import { actionErrorMessage } from '@/lib/errors/actionError';
import { useOfflineReadOnly } from '@/hooks/useOfflineReadOnly';
import { inlineCreateIntent, type InlineCreateTrigger } from '@/lib/playlists/inlineCreate';

export function CreatePlaylistInput() {
    const { t } = useLocale();
    const { readOnly, hint } = useOfflineReadOnly();
    const [isOpen, setIsOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [isPending, startTransition] = useTransition();
    const inputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    const open = () => {
        setTitle('');
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 50);
    };

    const cancel = () => {
        setIsOpen(false);
        setTitle('');
    };

    // #604: only Enter or Create creates; blur (click or tap away) and Escape cancel.
    const handle = (trigger: InlineCreateTrigger) => {
        // Offline only Escape does something: a blur keeps the field open with what was typed (#363).
        if (isPending || (readOnly && trigger !== 'escape')) return;
        if (inlineCreateIntent(trigger, title) === 'cancel') { cancel(); return; }
        const trimmed = title.trim();

        startTransition(async () => {
            const result = await createPlaylist(trimmed);
            if ('error' in result) {
                toast.error(actionErrorMessage(result.error, t));
            } else {
                toast.success(t('playlists.created', { name: trimmed }), {
                    action: {
                        label: t('playlists.viewPlaylist'),
                        onClick: () => { router.push(`/library/playlists/${result.id}`); },
                    },
                    classNames: {
                        actionButton: 'ml-2 text-meta font-bold text-fg underline underline-offset-4 transition-colors hover:text-fg-muted',
                    },
                });
                router.refresh();
            }
            setIsOpen(false);
            setTitle('');
        });
    };

    if (!isOpen) {
        return (
            <button
                onClick={open}
                disabled={readOnly}
                title={hint}
                className="flex items-center gap-1 text-meta font-semibold text-fg border border-line-strong bg-surface hover:bg-surface-2 rounded-control px-3 py-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <Plus className="w-3.5 h-3.5" />
                {t('playlists.newButton')}
            </button>
        );
    }

    return (
        <div
            className="flex items-center gap-2"
            onBlur={e => {
                // Moving focus to the Create button (keyboard) keeps the field open.
                if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
                handle('blur');
            }}
        >
            <input
                ref={inputRef}
                value={title}
                onChange={e => setTitle(e.target.value)}
                onKeyDown={e => {
                    if (e.key === 'Enter') handle('enter');
                    if (e.key === 'Escape') handle('escape');
                }}
                placeholder={t('playlists.new.placeholder')}
                disabled={isPending}
                className="min-h-tap w-40 min-w-0 flex-1 px-3 py-1 text-meta disabled:opacity-50 rounded-control border border-line-strong bg-surface text-fg placeholder:text-fg-subtle"
            />
            <button
                // Keep focus in the field while pressing Create, so the blur does not cancel first.
                onMouseDown={e => e.preventDefault()}
                onClick={() => handle('create')}
                disabled={isPending || !title.trim() || readOnly}
                title={hint}
                className="inline-flex min-h-tap shrink-0 items-center px-1 text-meta font-semibold text-fg underline underline-offset-4 transition-colors hover:text-fg-muted disabled:opacity-40"
            >
                {isPending ? '…' : t('playlists.create')}
            </button>
        </div>
    );
}
