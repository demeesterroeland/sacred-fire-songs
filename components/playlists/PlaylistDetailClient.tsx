'use client';

import { useState, useTransition, useEffect } from 'react';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
    arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, X, Music, Plus } from 'lucide-react';
import { MetaLine } from '@/components/ui/meta-line';
import { AppLink as Link } from '@/components/ui/app-link';
import { toast } from 'sonner';
import { reorderPlaylistSongs, removeSongFromPlaylist } from '@/app/actions/playlistActions';
import { AddSongsSheet } from './AddSongsSheet';
import { useLocale } from '@/context/LocaleContext';
import { actionErrorMessage } from '@/lib/errors/actionError';
import { useOfflineReadOnly } from '@/hooks/useOfflineReadOnly';

export interface PlaylistItem {
    id: string;
    songTitle: string;
    songAuthor: string;
    songId: string;
}

// ─── Sortable row ─────────────────────────────────────────────────────────────

function SortableRow({
    item,
    onRemove,
    disabled,
}: {
    item: PlaylistItem;
    onRemove: (id: string) => void;
    disabled?: boolean;
}) {
    const { t } = useLocale();
    const { hint } = useOfflineReadOnly();
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: item.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
        zIndex: isDragging ? 10 : undefined,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            data-testid="song-row"
            className="group flex min-h-tap items-center gap-1 border-b border-line bg-bg py-1 transition-colors hover:bg-surface"
        >
            {/* Drag handle */}
            <button
                {...attributes}
                {...(disabled ? {} : listeners)}
                disabled={disabled}
                title={hint}
                className="inline-flex size-tap items-center justify-center text-fg-subtle hover:text-fg cursor-grab active:cursor-grabbing touch-none shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label={t('playlists.detail.dragToReorder')}
            >
                <GripVertical className="w-4 h-4" />
            </button>

            {/* Song info */}
            <Link
                href={`/songs/${item.songId}`}
                className="flex min-h-tap flex-1 min-w-0 flex-col justify-center"
                onClick={e => e.stopPropagation()}
            >
                <p className="truncate text-row font-medium text-fg">{item.songTitle}</p>
                <MetaLine items={[item.songAuthor]} className="mt-0.5" />
            </Link>

            {/* Remove button */}
            <button
                onClick={() => onRemove(item.id)}
                disabled={disabled}
                title={hint}
                className="inline-flex size-tap items-center justify-center text-fg-subtle hover:text-danger transition-opacity opacity-0 group-hover:opacity-100 focus-visible:opacity-100 shrink-0 disabled:opacity-40"
                aria-label={t('playlists.detail.removeSong', { title: item.songTitle })}
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function PlaylistDetailClient({
    playlistId,
    initialItems,
    isOwner,
    isCurator = false,
}: {
    playlistId: string;
    initialItems: PlaylistItem[];
    isOwner: boolean;
    isCurator?: boolean;
}) {
    const { t } = useLocale();
    const { readOnly, hint } = useOfflineReadOnly();
    const canEdit = isOwner || isCurator;
    const [items, setItems] = useState(initialItems);
    const [isPending, startTransition] = useTransition();
    const [sheetOpen, setSheetOpen] = useState(false);

    // Sync when server refreshes (e.g. after adding/removing via sheet)
    useEffect(() => { setItems(initialItems); }, [initialItems]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        if (readOnly) return;
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const oldIndex = items.findIndex(i => i.id === active.id);
        const newIndex = items.findIndex(i => i.id === over.id);
        const reordered = arrayMove(items, oldIndex, newIndex);

        const prev = items;
        setItems(reordered); // optimistic

        startTransition(async () => {
            const result = await reorderPlaylistSongs(playlistId, reordered.map(i => i.id));
            if (result.error) {
                setItems(prev); // revert
                toast.error(t('playlists.toast.couldNotSaveOrder'));
            }
        });
    };

    const handleRemove = (itemId: string) => {
        if (readOnly) return;
        const prev = items;
        setItems(items.filter(i => i.id !== itemId)); // optimistic

        startTransition(async () => {
            const result = await removeSongFromPlaylist(itemId);
            if (result.error) {
                setItems(prev); // revert
                toast.error(actionErrorMessage(result.error, t));
            }
        });
    };

    const existingCompositionIds = items.map(i => i.songId);

    if (items.length === 0) {
        return (
            <>
                <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
                    <Music className="w-10 h-10 text-fg-muted" />
                    <p className="text-fg-muted text-meta max-w-xs">{t('playlists.detail.noSongs')}</p>
                    {canEdit && (
                        <button
                            onClick={() => setSheetOpen(true)}
                            disabled={readOnly}
                            title={hint}
                            className="flex items-center gap-1.5 text-meta font-medium text-fg border border-line bg-surface hover:bg-surface-2 rounded-control px-3.5 py-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Plus className="w-4 h-4" />
                            {t('playlists.detail.addSongs')}
                        </button>
                    )}
                </div>
                {canEdit && (
                    <AddSongsSheet
                        playlistId={playlistId}
                        existingCompositionIds={existingCompositionIds}
                        open={sheetOpen}
                        onClose={() => setSheetOpen(false)}
                    />
                )}
            </>
        );
    }

    return (
        <>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={canEdit ? handleDragEnd : () => {}}>
                <SortableContext items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
                    <div className="border-t border-line">
                        {items.map(item => (
                            <SortableRow
                                key={item.id}
                                item={item}
                                onRemove={handleRemove}
                                disabled={!canEdit || isPending || readOnly}
                            />
                        ))}
                    </div>
                </SortableContext>
            </DndContext>

            {/* Add more songs */}
            {canEdit && (
                <>
                    <div className="flex justify-center pt-4">
                        <button
                            onClick={() => setSheetOpen(true)}
                            disabled={readOnly}
                            title={hint}
                            className="flex items-center gap-1.5 text-meta font-medium text-fg border border-line bg-surface hover:bg-surface-2 rounded-control px-3.5 py-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Plus className="w-4 h-4" />
                            {t('playlists.detail.addSongs')}
                        </button>
                    </div>
                    <AddSongsSheet
                        playlistId={playlistId}
                        existingCompositionIds={existingCompositionIds}
                        open={sheetOpen}
                        onClose={() => setSheetOpen(false)}
                    />
                </>
            )}
        </>
    );
}
