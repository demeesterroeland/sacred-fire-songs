"use client";

import React, { useState, useEffect, useTransition, useMemo, useId, useRef } from "react";
import { motion } from "framer-motion";
import { X, Music, Play, Pause, RotateCcw, RotateCw, GripVertical, ChevronDown, Check, Mic, MoreHorizontal, Volume2 } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import AudioRecorder from "./AudioRecorder";
import { useSongRecordings } from "@/hooks/useSongRecordings";
import { deleteUserRecording, getSongIsPublic, renameUserRecording, reorderUserRecordings, unpublishRecording, type UserRecording } from "@/lib/actions/rehearsal";
import { getYouTubeEmbedUrl } from "./MediaEmbeds";
import { useAuth } from "@/hooks/useAuth";
import { useMarkSongNotificationsRead } from "@/hooks/useMarkSongNotificationsRead";
import { useAudio } from "./AudioProvider";
import { applyMiniPlayerHeight, isMiniPlayerVisible, mediaSessionReducer, miniPlayerClose, ownsActiveTake, songTakeIds } from "@/lib/player/miniPlayer";
import { availableProviders, defaultProvider, PROVIDER_NAMES, playStateKey } from "@/lib/player/referenceProviders";
import { AppLink as Link } from "@/components/ui/app-link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocale } from "@/context/LocaleContext";
import { useOfflineReadOnly } from "@/hooks/useOfflineReadOnly";
import OfflineMediaNotice from "@/components/offline/OfflineMediaNotice";
import { recordingPermalink, takeListTab } from "@/lib/songs/recordingLink";
import { useModalFocus } from "@/hooks/useModalFocus";
import { nextTabIndex } from "@/lib/a11y/focusTrap";
import { practiceAvailability } from "@/lib/song/practiceAvailability";
import { PracticeTabs } from "./PracticeTabs";
import { partitionTakes } from "@/lib/songs/partitionTakes";
import { takeStatusPills } from "@/lib/songs/takeStatus";
import { TakeStatusPills } from "@/components/song/TakeStatusPills";
import TakeActionsSheet from "@/components/song/TakeActionsSheet";
import { takeHasActionSheet } from "@/lib/songs/takeActions";
import GuestGate from "@/components/common/GuestGate";
import { usePathname, useSearchParams } from "next/navigation";
import RecordingShareModal from "./RecordingShareModal";
import RecordingPublishModal from "./RecordingPublishModal";
import RecordingAttributionModal from "./RecordingAttributionModal";
import DeleteConfirmationModal from "@/components/common/DeleteConfirmationModal";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { actionErrorMessage } from '@/lib/errors/actionError';

function SortableRecordingItem({
  rec,
  activePlaybackId,
  isRecordingPlaying,
  deletingId,
  downloadingId,
  handleTogglePlay,
  handleDelete,
  handleDownload,
  handleRename,
  handleShare,
  handlePublish,
  handleAttribution,
  handleCopyLink,
  formatDate,
  isCustomSort,
  isHighlighted = false,
}: {
  rec: UserRecording;
  activePlaybackId: string | null;
  isRecordingPlaying: boolean;
  deletingId: string | null;
  downloadingId: string | null;
  handleTogglePlay: (id: string, url: string | undefined) => void;
  handleDelete: (id: string) => void;
  handleDownload: (recording: UserRecording) => void;
  handleRename: (id: string, newName: string) => void;
  handleShare?: (recording: UserRecording) => void;
  handlePublish?: (recording: UserRecording) => void;
  handleAttribution?: (recording: UserRecording) => void;
  handleCopyLink?: (recording: UserRecording) => void;
  formatDate: (date: string) => string;
  isCustomSort: boolean;
  /** Opened through a `?recording=` deep link. */
  isHighlighted?: boolean;
}) {
  const { t } = useLocale();
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(rec.recording_name);
  const [actionsOpen, setActionsOpen] = useState(false);

  const isOwner = rec.is_owner !== false;
  const isShared = rec.is_shared === true;

  const handleSaveRename = () => {
    if (editValue.trim() && editValue !== rec.recording_name) {
      handleRename(rec.id, editValue.trim());
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSaveRename();
    if (e.key === "Escape") {
      // preventDefault, not only stopPropagation: the Practice panel listens on `document` and skips keys that are already handled.
      e.preventDefault();
      e.stopPropagation();
      setEditValue(rec.recording_name);
      setIsEditing(false);
    }
  };

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: rec.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  const isPlaying = activePlaybackId === rec.id && isRecordingPlaying;
  const singerLabel = rec.singer_profile?.full_name || rec.singer_name;
  const duration = rec.duration_seconds
    ? `${Math.floor(rec.duration_seconds / 60)}:${(rec.duration_seconds % 60).toString().padStart(2, "0")}`
    : null;
  const busy = deletingId === rec.id || downloadingId === rec.id;
  // Takes of other users say in words who shared them (Story 6.1.15 / G4.2); no colour-only cue.
  const sharedByLabel = isOwner
    ? null
    : rec.shared_by_name
      ? t('recording.sharing.sharedBy', { name: rec.shared_by_name })
      : isShared
        ? t('recording.sharing.badge')
        : null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-recording-id={rec.id}
      aria-current={isHighlighted ? "true" : undefined}
      className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl transition-colors group ${
        isHighlighted
          ? "bg-accent-soft ring-2 ring-accent"
          : "hover:bg-surface-2"
      }`}
    >
      {/* Recordings of other users keep their owner's order (positions are owner-only),
          so they get an empty slot instead of a handle to stay aligned with the list. */}
      {isCustomSort && !isOwner && <span className="w-4 h-4 shrink-0 -ml-1" aria-hidden="true" />}
      {/* Drag handle: only in custom sort, revealed on hover on pointer devices */}
      {isCustomSort && isOwner && (
        <button
          {...attributes}
          {...listeners}
          className="text-fg-subtle hover:text-fg cursor-grab active:cursor-grabbing touch-none shrink-0 -ml-1 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
          aria-label={t('rehearsal.recording.drag.ariaLabel')}
          title={t('rehearsal.recording.drag.ariaLabel')}
        >
          <GripVertical className="w-4 h-4" />
        </button>
      )}

      <button
        onClick={() => handleTogglePlay(rec.id, rec.audioUrl)}
        disabled={!rec.audioUrl}
        className={`size-tap rounded-full flex items-center justify-center transition-all shrink-0 ${
          !rec.audioUrl
            ? "bg-surface-2 text-fg-subtle opacity-50 cursor-not-allowed"
            : isPlaying
            ? "bg-accent text-on-accent hover:bg-accent/90 active:scale-95"
            : "bg-surface-2 text-fg hover:bg-line active:scale-95"
        }`}
        title={!rec.audioUrl ? t('rehearsal.recording.missingTitle') : isPlaying ? t('rehearsal.recording.pause') : t('rehearsal.recording.play')}
        aria-label={!rec.audioUrl ? t('rehearsal.recording.missingTitle') : isPlaying ? t('rehearsal.recording.pause') : t('rehearsal.recording.play')}
      >
        {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current translate-x-px" />}
      </button>

      <div className="flex-1 min-w-0 text-left">
        {isEditing ? (
          <input
            autoFocus
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleSaveRename}
            onKeyDown={handleKeyDown}
            aria-label={t('rehearsal.recording.edit.ariaLabel')}
            className="w-full text-sm font-semibold bg-bg border border-accent rounded-control px-2 py-0.5 text-fg"
          />
        ) : (
          <div className="flex items-center gap-1.5 min-w-0">
            <h4
              className={`text-sm font-semibold truncate ${!rec.audioUrl ? "text-fg-muted" : "text-fg"}`}
              onDoubleClick={() => isOwner && setIsEditing(true)}
            >
              {rec.recording_name}
            </h4>
            {!rec.audioUrl && (
              <span className="text-caption font-medium text-on-chip bg-chip px-2 py-0.5 rounded-pill shrink-0">
                {t('rehearsal.recording.missingBadge')}
              </span>
            )}
          </div>
        )}

        {/* Status in words: Public, Shared · n, Pending invite, Verified musician (G4.3) */}
        {!isEditing && <TakeStatusPills pills={takeStatusPills(rec)} />}

        {/* One meta line: [shared by ·] date · duration · singer */}
        <div className="text-caption text-fg-muted flex items-center gap-1.5 mt-0.5 min-w-0">
          {sharedByLabel && (
            <span className="min-w-0 truncate font-medium text-fg-muted" data-testid="shared-by">{sharedByLabel}</span>
          )}
          {/* A shared row spends the width on the name; the date is the owner's concern. */}
          {!sharedByLabel && <span className="shrink-0">{formatDate(rec.created_at)}</span>}
          {duration && <><span aria-hidden className="opacity-50">·</span><span className="shrink-0 tabular-nums">{duration}</span></>}
          {singerLabel && (
            <>
              <span aria-hidden className="opacity-50">·</span>
              {rec.singer_profile_id && rec.singer_profile ? (
                <Link
                  href={`/users/${rec.singer_profile_id}`}
                  className="inline-flex items-center gap-1 min-w-0 text-fg underline underline-offset-2"
                >
                  <Mic className="size-3 shrink-0" aria-hidden />
                  <span className="truncate">{singerLabel}</span>
                </Link>
              ) : (
                <span className="inline-flex items-center gap-1 min-w-0">
                  <Mic className="size-3 shrink-0" aria-hidden />
                  <span className="truncate">{singerLabel}</span>
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {/* Owner actions open one grouped bottom sheet; recipients only stream (DRM-lite).
          Story 6.1.17 / G4.4 (#401): Delete is never one tap from Share. */}
      {takeHasActionSheet(rec) && (
        <>
          <button
            type="button"
            onClick={() => setActionsOpen(true)}
            disabled={busy}
            className="grid size-tap shrink-0 place-items-center rounded-control text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg disabled:cursor-wait"
            aria-label={t('common.moreActions')}
            aria-haspopup="dialog"
            title={t('common.moreActions')}
          >
            {busy ? (
              <div className="size-4 animate-spin rounded-full border-2 border-accent/30 border-t-accent motion-reduce:animate-none" />
            ) : (
              <MoreHorizontal className="size-5" />
            )}
          </button>
          <TakeActionsSheet
            take={rec}
            open={actionsOpen}
            onOpenChange={setActionsOpen}
            isPlaying={isPlaying}
            on={{
              play: () => handleTogglePlay(rec.id, rec.audioUrl),
              rename: () => setIsEditing(true),
              download: () => handleDownload(rec),
              share: () => handleShare?.(rec),
              singer: () => handleAttribution?.(rec),
              visibility: () => handlePublish?.(rec),
              copyLink: handleCopyLink ? () => handleCopyLink(rec) : undefined,
              delete: () => handleDelete(rec.id),
            }}
          />
        </>
      )}
    </div>
  );
}

interface RehearsalDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen?: () => void;
  songVersionId: string;
  /** The song: opening the drawer marks its "shared a take with you" notifications read (Story 6.1.19). */
  compositionId?: string | null;
  songTitle: string;
  songAuthor: string;
  youtubeUrl?: string | null;
  spotifyUrl?: string | null;
  soundcloudUrl?: string | null;
  onPlayStateChange?: (isPlaying: boolean) => void;
  requestedTab?: "recorder" | "media" | "auto";
  isSongPublic?: boolean;
  isSongOwner?: boolean;
  onMakeSongPublic?: () => Promise<boolean>;
  /** Recording opened through `/songs/<id>?recording=<id>`: highlighted and scrolled into view. */
  highlightRecordingId?: string | null;
  /** The recorder holds a take that is not saved yet (Story 6.1.11, #395): the page then refuses to switch version. */
  onRecorderDirtyChange?: (dirty: boolean) => void;
}

export default function RehearsalDrawer({
  isOpen,
  onClose,
  onOpen,
  songVersionId,
  compositionId = null,
  songTitle,
  songAuthor,
  youtubeUrl,
  spotifyUrl,
  soundcloudUrl,
  onPlayStateChange,
  requestedTab = "auto",
  isSongPublic = false,
  isSongOwner = false,
  onMakeSongPublic,
  highlightRecordingId = null,
  onRecorderDirtyChange,
}: RehearsalDrawerProps) {
  const { t } = useLocale();
  const { readOnly: offlineReadOnly } = useOfflineReadOnly();
  // A take that is not saved yet keeps the recorder on screen when the connection drops; without it the take is gone.
  const [recorderDirty, setRecorderDirty] = useState(false);
  const handleRecorderDirtyChange = (dirty: boolean) => {
    setRecorderDirty(dirty);
    onRecorderDirtyChange?.(dirty);
  };
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"recorder" | "media">("media");
  // Dialog semantics (Story 6.1.34 / G9.2, #418): focus moves in, stays in, and returns to the opener.
  const dialogId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  // dnd-kit renders a live region next to the list. Left inside the panel it counts as "keep visible" for Radix's
  // aria-hidden pass, so the panel stayed readable behind a sheet opened from a take. At <body> it is out of the way.
  const dndAccessibility = useMemo(() => ({ container: typeof document === "undefined" ? undefined : document.body }), []);
  // Escape during a keyboard (or pointer) drag cancels the drag; it must not also close the panel. dnd-kit's own
  // Escape listener runs after the panel's, so the panel is told a drag is active, and the flag is cleared one
  // task after the drag ends so the same Escape keypress still counts as "used by the drag".
  const dragActiveRef = useRef(false);
  const dragGuard = useMemo(() => {
    const release = () => { setTimeout(() => { dragActiveRef.current = false; }, 0); };
    return { onDragStart: () => { dragActiveRef.current = true; }, onDragCancel: release, onDragEnd: release };
  }, []);
  useModalFocus({
    open: isOpen,
    containerRef: dialogRef,
    onEscape: onClose,
    escapeBusy: () => dragActiveRef.current,
    // The mini player floats above the drawer: its controls follow the drawer's in the Tab order.
    extraScope: () => Array.from(document.querySelectorAll<HTMLElement>('[data-testid="bottom-mini-player"]')),
    fallbackSelector: '[data-testid="song-action-practice"], [data-testid="song-header-practice"]',
  });
  const [selectedMedia, setSelectedMedia] = useState<"youtube" | "spotify" | "soundcloud" | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<UserRecording | null>(null);
  const [shareRecording, setShareRecording] = useState<UserRecording | null>(null);
  const [publishRecording, setPublishRecording] = useState<UserRecording | null>(null);
  const [attributionRecording, setAttributionRecording] = useState<UserRecording | null>(null);
  const isAdmin = user?.role === 'admin';
  useMarkSongNotificationsRead({ userId: user?.id, compositionId, isOpen });
  const { activePlaybackId, activeRecording, audioElements, isRecordingPlaying, recordingCurrentTime, recordingDuration, handleTogglePlay: contextHandleTogglePlay, pauseActiveRecording, stopActiveRecording, seekActiveRecording, seekRelativeActiveRecording, clearAudioElements } = useAudio();


  // Refs for media iframe elements
  const youtubeRef = React.useRef<HTMLIFrameElement>(null);
  const soundcloudRef = React.useRef<HTMLIFrameElement>(null);

  // Staging media control states
  const [playingSource, setPlayingSource] = useState<"youtube" | "soundcloud" | "spotify" | null>(null);
  const [isMediaPlaying, setIsMediaPlaying] = useState(false);
  const [mediaCurrentTime, setMediaCurrentTime] = useState(0);
  const [mediaDuration, setMediaDuration] = useState(1);
  const [activeDomain, setActiveDomain] = useState<'recording' | 'media' | null>(null);

  const hasMedia = !!(youtubeUrl || spotifyUrl || soundcloudUrl);
  const onTabsKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const order = ["media", "recorder"] as const;
    const next = nextTabIndex(e.key, order.indexOf(activeTab), order.length);
    if (next === null) return;
    e.preventDefault();
    setActiveTab(order[next]);
    document.getElementById(`${dialogId}-tab-${order[next]}`)?.focus();
  };
  const referenceProviders = availableProviders({ youtubeUrl, soundcloudUrl, spotifyUrl });

  // Notify parent of play state change
  useEffect(() => {
    const isPlaying = isMediaPlaying || (activePlaybackId !== null && isRecordingPlaying);
    onPlayStateChange?.(isPlaying);
  }, [isMediaPlaying, activePlaybackId, isRecordingPlaying, onPlayStateChange]);

  // Auto-set playingSource when selectedMedia changes (only if it is controllable, and don't pause the others!)
  useEffect(() => {
    if (selectedMedia && selectedMedia !== "spotify" && !playingSource) {
      // Just pre-initialize playingSource if nothing has played yet
      setPlayingSource(selectedMedia);
    }
  }, [selectedMedia, playingSource]);

  const bindSoundCloudEvents = () => {
    if (soundcloudRef.current?.contentWindow) {
      if (typeof window !== "undefined" && (window as any).__E2E__) {
        return;
      }
      soundcloudRef.current.contentWindow.postMessage('{"method":"addEventListener","value":"play"}', '*');
      soundcloudRef.current.contentWindow.postMessage('{"method":"addEventListener","value":"pause"}', '*');
      soundcloudRef.current.contentWindow.postMessage('{"method":"addEventListener","value":"playProgress"}', '*');
    }
  };

  useEffect(() => {
    if (selectedMedia === "soundcloud") {
      bindSoundCloudEvents();
    }
  }, [selectedMedia]);

  const bindYouTubeEvents = () => {
    if (youtubeRef.current?.contentWindow) {
      if (typeof window !== "undefined" && (window as any).__E2E__) {
        return;
      }
      youtubeRef.current.contentWindow.postMessage('{"event":"listening"}', '*');
      youtubeRef.current.contentWindow.postMessage('{"event":"command","func":"addEventListener","args":["onStateChange"]}', '*');
    }
  };

  useEffect(() => {
    if (selectedMedia === "youtube") {
      bindYouTubeEvents();
    }
  }, [selectedMedia]);

  // Set default active media source and tab when props change or user changes
  useEffect(() => {
    setSelectedMedia(defaultProvider({ youtubeUrl, soundcloudUrl, spotifyUrl }));
  }, [youtubeUrl, soundcloudUrl, spotifyUrl, user]);

  // Only set the tab when the drawer opens or when an explicit tab is requested.
  // Do NOT react to isMediaPlaying / activePlaybackId changes — those are play-state
  // updates that must never override the tab the user is currently looking at.
  const prevIsOpen = React.useRef(false);
  useEffect(() => {
    const justOpened = isOpen && !prevIsOpen.current;
    prevIsOpen.current = isOpen;

    if (isOpen && (justOpened || requestedTab !== "auto")) {
      if (requestedTab !== "auto") {
        setActiveTab(requestedTab);
      } else {
        // Contextual default only on first open
        if (activePlaybackId) setActiveTab(user ? "recorder" : "media");
        else if (isMediaPlaying) setActiveTab("media");
        else if (youtubeUrl || spotifyUrl || soundcloudUrl) setActiveTab("media");
        // A guest cannot record: the Listen tab (reference track, public takes) comes first.
        else setActiveTab(user ? "recorder" : "media");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, requestedTab]);

  const { data: fetchedRecordings, isLoading } = useSongRecordings(offlineReadOnly ? undefined : songVersionId);
  const [recordings, setRecordings] = useState<UserRecording[]>([]);
  // Another user (or none) after a member: their list goes at once and is loaded again. A reload
  // that fails then leaves it empty, not the previous member's rows (#849).
  const queryClient = useQueryClient();
  const userId = user?.id ?? null;
  const previousUserId = React.useRef(userId);
  useEffect(() => {
    const previous = previousUserId.current;
    previousUserId.current = userId;
    if (!previous || previous === userId) return;
    setRecordings([]);
    void queryClient.resetQueries({ queryKey: ["song-recordings", songVersionId] });
  }, [userId, songVersionId, queryClient]);
  // The Make public dialog asks for the visibility of the song each time it opens, so a song made
  // private in the meantime is never offered for publishing. Unknown = null (dialog waits).
  const songVisibility = useQuery({
    queryKey: ["song-visibility", compositionId],
    queryFn: () => getSongIsPublic(compositionId!),
    enabled: !!publishRecording && !!compositionId,
    staleTime: 0,
    retry: 1,
    // Coming back to the tab or the network must not flip the dialog to "checking" and hide Publish under the owner.
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  // A failed lookup is shown as such (not read as "private"); the dialog then does not offer to publish.
  const publishVisibilityUnreadable = !!compositionId && songVisibility.isError;
  const publishSongIsPublic: boolean | null = !compositionId
    ? isSongPublic
    : songVisibility.isError || songVisibility.isFetching || songVisibility.data === undefined
      ? null
      : songVisibility.data;
  useEffect(() => {
    if (fetchedRecordings) {
      setRecordings(fetchedRecordings);
    }
  }, [fetchedRecordings]);

  // UXD-5 (#396): the mini player shows only after the user pressed play. A take
  // of this song is "started" while it is the active playback; a reference track is
  // latched in `mediaSessionStarted` wherever `setIsMediaPlaying(true)` is called.
  // `AudioProvider` is global, so `activePlaybackId` may name a take of another song:
  // `isMiniPlayerVisible` ignores it, and the cleanup below stops it when leaving.
  const [mediaSessionStarted, dispatchMediaSession] = React.useReducer(mediaSessionReducer, false);
  // Story 6.1.15 / G4.2 (#399): my own takes and the takes shared with me are listed apart.
  const { mine: myTakes, shared: sharedTakes, public: publicTakes } = useMemo(() => partitionTakes(recordings), [recordings]);
  // Story 6.1.40 (#586): each tab says how many items it holds (hidden at zero).
  const tabCounts = practiceAvailability({ providerCount: referenceProviders.length, takeCount: recordings.length, isMember: !!user });
  // #601 / #586: tabs whenever a tab has something to show, so takes without reference media still get their Record count.
  const showTabs = tabCounts.tabs;
  const songRecordingIds = useMemo(
    () => songTakeIds(recordings, activeRecording, songVersionId),
    [recordings, activeRecording, songVersionId],
  );
  const miniPlayerVisible = isMiniPlayerVisible({ mediaSessionStarted, activePlaybackId, songRecordingIds });

  // Leaving the song page: stop a take of this song, so no audio keeps playing without its bar.
  const leaveRef = React.useRef({ activePlaybackId, songRecordingIds, stopActiveRecording });
  useEffect(() => {
    leaveRef.current = { activePlaybackId, songRecordingIds, stopActiveRecording };
  });
  useEffect(() => {
    return () => {
      const { activePlaybackId: id, songRecordingIds: ids, stopActiveRecording: stop } = leaveRef.current;
      if (ownsActiveTake(id, ids)) stop();
    };
  }, []);

  // Sheets, the drawer and the page pad their bottom by `--mini-player-h` while the bar is visible.
  useEffect(() => {
    applyMiniPlayerHeight(miniPlayerVisible, document.documentElement);
    return () => applyMiniPlayerHeight(false, document.documentElement);
  }, [miniPlayerVisible]);

  // Sign-in from the guest prompt returns to this page, including `?recording=`.
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const currentPath = search ? `${pathname}?${search}` : pathname;

  // Deep link: scroll the linked recording into view once it is rendered.
  // The tab that lists the takes depends on who is looking: Record for a member, Listen for a guest.
  const highlightVisible = isOpen && activeTab === takeListTab(!!user) && !!highlightRecordingId
    && recordings.some((r) => r.id === highlightRecordingId);
  useEffect(() => {
    if (!highlightVisible || !highlightRecordingId) return;
    const timer = setTimeout(() => {
      document
        .querySelector(`[data-recording-id="${window.CSS.escape(highlightRecordingId)}"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 350); // after the drawer's slide-in animation
    return () => clearTimeout(timer);
  }, [highlightVisible, highlightRecordingId]);

  const handleCopyLink = async (rec: UserRecording) => {
    // The link grants nothing by itself: RLS decides who can open it.
    const ownerOnly = !rec.is_public && (rec.shared_with?.length ?? 0) === 0;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${recordingPermalink(rec.id)}`);
      toast.success(t('rehearsal.recording.linkCopied'), {
        description: ownerOnly ? t('rehearsal.recording.linkOwnerOnly') : undefined,
      });
    } catch {
      toast.error(t('common.error'));
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // SINGLE SOURCE OF TRUTH — nowPlaying
  // Every consumer (mini-player color, equalizer, subtitle, play button,
  // progress bar, checkmark in dropdown) MUST read from this one object.
  // This eliminates all desync between the iframe state and recording state.
  // Pattern: Derived State — computed deterministically from authoritative state.
  // ─────────────────────────────────────────────────────────────────────────
  const nowPlaying = useMemo(() => {
    // Build the potential objects for both domains if they exist
    const recordingInfo = activePlaybackId ? {
      type: 'recording' as const,
      isPlaying: isRecordingPlaying,
      label: recordings.find(r => r.id === activePlaybackId)?.recording_name
        ?? activeRecording?.recording_name
        ?? t('miniPlayer.source.userRecording'),
      recordingId: activePlaybackId,
      source: null as null,
      currentTime: recordingCurrentTime,
      duration: recordingDuration,
    } : null;

    const mediaInfo = playingSource ? {
      type: 'media' as const,
      isPlaying: isMediaPlaying,
      label: playingSource === 'youtube' ? t('miniPlayer.source.youtube') : playingSource === 'soundcloud' ? t('miniPlayer.source.soundcloud') : t('miniPlayer.source.spotify'),
      recordingId: null as null,
      source: playingSource,
      currentTime: mediaCurrentTime,
      duration: mediaDuration,
    } : null;

    // Use activeDomain to decide which one wins if BOTH exist
    if (activeDomain === 'media' && mediaInfo) return mediaInfo;
    if (activeDomain === 'recording' && recordingInfo) return recordingInfo;
    
    // Fallbacks if one exists but it wasn't the active domain (e.g. initial load)
    if (recordingInfo) return recordingInfo;
    if (mediaInfo) return mediaInfo;

    const firstRec = recordings[0];
    return {
      type: 'idle' as const,
      isPlaying: false,
      label: hasMedia ? t('miniPlayer.source.select') : (firstRec?.recording_name ?? t('miniPlayer.source.select')),
      recordingId: null as null,
      source: null as null,
      currentTime: 0,
      duration: 1,
    };
  }, [
    activePlaybackId, isRecordingPlaying, recordingCurrentTime, recordingDuration,
    playingSource, isMediaPlaying, mediaCurrentTime, mediaDuration,
    recordings, activeRecording, hasMedia, activeDomain, t,
  ]);
  // State word (none for Spotify) and the short name for the 390 px bar: brand only for references.
  const stateKey = playStateKey(nowPlaying.isPlaying, nowPlaying.type === 'media' ? nowPlaying.source : null);
  const barName = nowPlaying.type === 'media' && nowPlaying.source ? PROVIDER_NAMES[nowPlaying.source] : nowPlaying.label;
  const [isPendingOrder, startOrderTransition] = useTransition();

  const dndSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (offlineReadOnly || !over || active.id === over.id) return;

    // Only my own takes can be reordered; takes shared with me keep the owner's order.
    const oldIndex = myTakes.findIndex((r) => r.id === active.id);
    const newIndex = myTakes.findIndex((r) => r.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const reordered = arrayMove(myTakes, oldIndex, newIndex);

    setRecordings([...reordered, ...sharedTakes, ...publicTakes]);

    startOrderTransition(async () => {
      const res = await reorderUserRecordings(reordered.map((r) => r.id));
      if (!res.success) {
        toast.error(t('rehearsal.sort.error'));
      } else {
        // The list is cached for 60 s: without this a remount would show the old order again.
        queryClient.invalidateQueries({ queryKey: ["song-recordings", songVersionId] });
      }
    });
  };

  const pauseYouTube = () => {
    if (youtubeRef.current?.contentWindow) {
      if (typeof window !== "undefined" && (window as any).__E2E__) {
        (window as any).lastYtMessage = '{"event":"command","func":"pauseVideo","args":""}';
        return;
      }
      youtubeRef.current.contentWindow.postMessage(
        '{"event":"command","func":"pauseVideo","args":""}',
        "*"
      );
    }
  };

  const playYouTube = () => {
    dispatchMediaSession('playing');
    pauseSoundCloud();
    if (youtubeRef.current?.contentWindow) {
      if (typeof window !== "undefined" && (window as any).__E2E__) {
        (window as any).lastYtMessage = '{"event":"command","func":"playVideo","args":""}';
        return;
      }
      youtubeRef.current.contentWindow.postMessage(
        '{"event":"command","func":"playVideo","args":""}',
        "*"
      );
    }
  };

  const seekYouTube = (seconds: number) => {
    if (youtubeRef.current?.contentWindow) {
      const targetTime = Math.max(0, Math.min(mediaDuration, mediaCurrentTime + seconds));
      if (typeof window !== "undefined" && (window as any).__E2E__) {
        (window as any).lastYtMessage = JSON.stringify({
          event: "command",
          func: "seekTo",
          args: [targetTime, true],
        });
        setMediaCurrentTime(targetTime);
        return;
      }
      youtubeRef.current.contentWindow.postMessage(
        JSON.stringify({
          event: "command",
          func: "seekTo",
          args: [targetTime, true],
        }),
        "*"
      );
      setMediaCurrentTime(targetTime);
    }
  };

  const pauseSoundCloud = () => {
    if (soundcloudRef.current?.contentWindow) {
      if (typeof window !== "undefined" && (window as any).__E2E__) {
        (window as any).lastScMessage = '{"method":"pause"}';
        return;
      }
      soundcloudRef.current.contentWindow.postMessage(
        '{"method":"pause"}',
        "*"
      );
    }
  };

  const playSoundCloud = () => {
    dispatchMediaSession('playing');
    pauseYouTube();
    if (soundcloudRef.current?.contentWindow) {
      if (typeof window !== "undefined" && (window as any).__E2E__) {
        (window as any).lastScMessage = '{"method":"play"}';
        return;
      }
      soundcloudRef.current.contentWindow.postMessage(
        '{"method":"play"}',
        "*"
      );
    }
  };

  const seekSoundCloud = (seconds: number) => {
    if (soundcloudRef.current?.contentWindow) {
      const targetTime = Math.max(0, Math.min(mediaDuration, mediaCurrentTime + seconds));
      if (typeof window !== "undefined" && (window as any).__E2E__) {
        (window as any).lastScMessage = JSON.stringify({
          method: "seekTo",
          value: targetTime * 1000,
        });
        setMediaCurrentTime(targetTime);
        return;
      }
      soundcloudRef.current.contentWindow.postMessage(
        JSON.stringify({
          method: "seekTo",
          value: targetTime * 1000,
        }),
        "*"
      );
      setMediaCurrentTime(targetTime);
    }
  };

  const handleSliderClickHorizontal = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const targetTime = percentage * (activePlaybackId ? recordingDuration : mediaDuration);

    if (activePlaybackId) {
      seekActiveRecording(targetTime);
      return;
    }

    if (activePlaybackId) {
      seekActiveRecording(targetTime);
      return;
    }
    if (playingSource === "youtube") {
      if (youtubeRef.current?.contentWindow) {
        if (typeof window !== "undefined" && (window as any).__E2E__) {
          (window as any).lastYtMessage = JSON.stringify({
            event: "command",
            func: "seekTo",
            args: [targetTime, true],
          });
          setMediaCurrentTime(targetTime);
          return;
        }
        youtubeRef.current.contentWindow.postMessage(
          JSON.stringify({
            event: "command",
            func: "seekTo",
            args: [targetTime, true],
          }),
          "*"
        );
        setMediaCurrentTime(targetTime);
      }
    } else if (playingSource === "soundcloud") {
      if (soundcloudRef.current?.contentWindow) {
        if (typeof window !== "undefined" && (window as any).__E2E__) {
          (window as any).lastScMessage = JSON.stringify({
            method: "seekTo",
            value: targetTime * 1000,
          });
          setMediaCurrentTime(targetTime);
          return;
        }
        soundcloudRef.current.contentWindow.postMessage(
          JSON.stringify({
            method: "seekTo",
            value: targetTime * 1000,
          }),
          "*"
        );
        setMediaCurrentTime(targetTime);
      }
    }
  };

  
  const seekRelative = (seconds: number) => {
    if (activePlaybackId) {
      seekRelativeActiveRecording(seconds);
      return;
    }
    if (playingSource === "youtube") {
      seekYouTube(seconds);
    } else if (playingSource === "soundcloud") {
      seekSoundCloud(seconds);
    }
  };

  // Hidden refs for mini-player playback (always mounted in DOM)



  const startMediaPlayback = () => {
    if (playingSource === "youtube") {
      playYouTube();
    } else if (playingSource === "soundcloud") {
      playSoundCloud();
    } else if (youtubeUrl) {
      setSelectedMedia("youtube");
      setPlayingSource("youtube");
      setTimeout(() => {
        bindYouTubeEvents();
        playYouTube();
      }, 300);
    } else if (soundcloudUrl) {
      setSelectedMedia("soundcloud");
      setPlayingSource("soundcloud");
      setTimeout(() => {
        bindSoundCloudEvents();
        playSoundCloud();
      }, 300);
    } else if (spotifyUrl) {
      onOpen?.();
      setSelectedMedia("spotify");
      setPlayingSource("spotify");
    }
  };

  const handleMiniPlayerPlayPause = () => {
    if (activePlaybackId && activeRecording) {
      contextHandleTogglePlay(activeRecording, activeRecording.audioUrl);
      return;
    }
    if (!playingSource) {
      if (recordings && recordings.length > 0) {
        const first = recordings[0];
        if (first.audioUrl) contextHandleTogglePlay(first, first.audioUrl);
      } else {
        startMediaPlayback();
      }
      return;
    }
    if (playingSource === "youtube") {
      if (isMediaPlaying) {
        pauseYouTube();
      } else if (youtubeRef.current?.contentWindow) {
        playYouTube();
      } else {
        playYouTube();
      }
    } else if (playingSource === "soundcloud") {
      if (isMediaPlaying) {
        pauseSoundCloud();
      } else if (soundcloudRef.current?.contentWindow) {
        playSoundCloud();
      } else {
        playSoundCloud();
      }
    }
  };

  // ----------------------------------------------------------------------
  // ARCHITECTURAL FIX: Global Audio Mutual Exclusivity (last-in-wins)
  // We track what CHANGED to determine which source just became active
  // and pause the OTHER one — never pausing what just started.
  // ----------------------------------------------------------------------
  const prevIsRecordingPlaying = React.useRef(false);
  const prevIsMediaPlaying = React.useRef(false);

  useEffect(() => {
    const recordingJustStarted = isRecordingPlaying && !prevIsRecordingPlaying.current;
    const mediaJustStarted = isMediaPlaying && !prevIsMediaPlaying.current;

    if (recordingJustStarted) {
      setActiveDomain('recording');
      dispatchMediaSession('take-started');
      if (isMediaPlaying) {
        // Recording just started → pause any active iframe and clear its state
        if (playingSource === "youtube") pauseYouTube();
        else if (playingSource === "soundcloud") pauseSoundCloud();
        setIsMediaPlaying(false);
        setPlayingSource(null);
      }
    }

    if (mediaJustStarted) {
      setActiveDomain('media');
      // Iframe media just started → pause any active recording. Also one that is still being
      // checked and not playing yet, which would otherwise start over it (#849).
      pauseActiveRecording();
    }

    prevIsRecordingPlaying.current = isRecordingPlaying;
    prevIsMediaPlaying.current = isMediaPlaying;
  }, [isRecordingPlaying, isMediaPlaying, playingSource, pauseActiveRecording]);

  // postMessage event listener for YouTube / SoundCloud state syncing
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (!data) return;

        // YouTube messages
        if (data.event === "onStateChange") {
          const state = Number(data.info);
          if (state === 1 || state === 3) {
            setIsMediaPlaying(true);
            dispatchMediaSession('playing');
            setPlayingSource("youtube");
            pauseSoundCloud();
          } else if (state === 2 || state === 0 || state === -1) {
            setIsMediaPlaying(false);
          }
        }
        if (data.event === "infoDelivery" && data.info) {
          if (data.info.currentTime !== undefined) {
            setMediaCurrentTime(data.info.currentTime);
          }
          if (data.info.duration !== undefined) {
            setMediaDuration(data.info.duration);
          }
        }

        // SoundCloud messages
        if (data.event === "play" || data.method === "play" || data.action === "play") {
          setIsMediaPlaying(true);
          dispatchMediaSession('playing');
          setPlayingSource("soundcloud");
          pauseYouTube();
        } else if (data.event === "pause" || data.method === "pause" || data.action === "pause") {
          setIsMediaPlaying(false);
        } else if (data.event === "playProgress") {
          const progressData = data.data || data.value;
          if (progressData) {
            if (progressData.currentPosition !== undefined) {
              setMediaCurrentTime(progressData.currentPosition / 1000);
            }
            if (progressData.duration !== undefined) {
              setMediaDuration(progressData.duration / 1000);
            }
          }
        }
      } catch (e) {
        // Ignore
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  // Spotify focus-blur iframe click detection
  useEffect(() => {
    console.log("[E2E Debug] Registering handleBlur, selectedMedia =", selectedMedia);
    const handleBlur = () => {
      console.log("[E2E Debug] handleBlur triggered");
      // Delay slightly to allow activeElement to resolve
      setTimeout(() => {
        if (document.activeElement) {
          console.log("[E2E Debug] activeElement:", document.activeElement.tagName, (document.activeElement as any).src);
        }
        if (document.activeElement && document.activeElement.tagName === 'IFRAME') {
          const iframe = document.activeElement as HTMLIFrameElement;
          console.log("[E2E Debug] iframe.src:", iframe.src, "selectedMedia:", selectedMedia);
          if (selectedMedia === 'spotify' || (iframe.src && iframe.src.includes('spotify.com'))) {
            console.log("[E2E Debug] Spotify matched, pausing others");
            setIsMediaPlaying(true);
            dispatchMediaSession('playing');
            setPlayingSource("spotify");
            // Pause other controllable sources immediately
            pauseYouTube();
            pauseSoundCloud();
          }
        }
      }, 100);
    };

    window.addEventListener('blur', handleBlur);
    return () => {
      console.log("[E2E Debug] Cleaning up handleBlur for selectedMedia =", selectedMedia);
      window.removeEventListener('blur', handleBlur);
    };
  }, [selectedMedia]);

  // Sync progress for User Recordings
  useEffect(() => {
    let animationFrameId: number;
    const activeAudio = activePlaybackId ? audioElements[activePlaybackId] : null;

    if (activeAudio) {
      const updateProgress = () => {
        if (activePlaybackId) {
          setMediaCurrentTime(activeAudio.currentTime);
          setMediaDuration(activeAudio.duration || 1);
        }
        animationFrameId = requestAnimationFrame(updateProgress);
      };
      updateProgress();
    }
    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [activePlaybackId, audioElements]);

  // Handle new recording saved
  const handleRecordingSaved = (newRecording: UserRecording) => {
    setRecordings((prev) => [newRecording, ...prev]);
    toast.success(t('recorder.save.success'), {
      action: {
        label: t('recorder.viewRecordings'),
        onClick: () => { window.location.href = '/songs?myRecordings=true'; },
      },
      classNames: {
        actionButton: 'text-accent text-xs font-bold underline-offset-2 hover:underline ml-2',
      },
    });
    queryClient.invalidateQueries({ queryKey: ["song-recordings", songVersionId] });
    queryClient.invalidateQueries({ queryKey: ["user-recordings-compositions"] });
    queryClient.invalidateQueries({ queryKey: ["global-filter-counts"] });
  };

  // Handle delete recording
  const handleRename = async (recordingId: string, newName: string) => {
    if (offlineReadOnly) return;
    const originalName = recordings.find((r) => r.id === recordingId)?.recording_name;
    setRecordings((prev) => prev.map((r) => (r.id === recordingId ? { ...r, recording_name: newName } : r)));
    const { success } = await renameUserRecording(recordingId, newName);
    if (!success) {
      toast.error(t('rehearsal.recording.rename.error'));
      setRecordings((prev) => prev.map((r) => (r.id === recordingId ? { ...r, recording_name: originalName || "" } : r)));
    } else {
      queryClient.invalidateQueries({ queryKey: ["song-recordings", songVersionId] });
    }
  };

  const handleDelete = async (recordingId: string) => {
    if (offlineReadOnly) return;
    setDeletingId(recordingId);
    try {
      // Pause if currently playing
      if (activePlaybackId === recordingId) {
        stopActiveRecording();
      }

      const success = await deleteUserRecording(recordingId);
      if (success) {
        setRecordings((prev) => prev.filter((r) => r.id !== recordingId));
        toast.success(t('rehearsal.recording.delete.success'));
        queryClient.invalidateQueries({ queryKey: ["song-recordings", songVersionId] });
        queryClient.invalidateQueries({ queryKey: ["user-recordings-compositions"] });
        queryClient.invalidateQueries({ queryKey: ["global-filter-counts"] });
      } else {
        toast.error(t('rehearsal.recording.delete.error'));
      }
    } catch (err) {
      console.error("[drawer] Delete error:", err);
      toast.error(t('rehearsal.recording.delete.error'));
    } finally {
      setDeletingId(null);
    }
  };

  // Handle download recording (strictly DRM-lite protected: owner only)
  const handleDownload = async (rec: UserRecording) => {
    if (rec.is_owner === false || rec.can_download === false) {
      toast.error(t('recording.sharing.downloadOwnerOnly'));
      return;
    }
    if (!rec.audioUrl) {
      toast.error(t('recorder.audio.missing'));
      return;
    }
    setDownloadingId(rec.id);
    try {
      const rawExt = rec.storage_path ? rec.storage_path.split('.').pop()?.toLowerCase() || 'webm' : 'webm';
      let filename = rec.recording_name.trim();
      if (!filename.toLowerCase().endsWith(`.${rawExt}`)) {
        filename = `${filename}.${rawExt}`;
      }
      filename = filename.replace(/[<>:"/\\|?*]/g, '_');

      const res = await fetch(rec.audioUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
      toast.success(t('recorder.download.success'));
    } catch (err) {
      console.error("[drawer] Download error:", err);
      try {
        const a = document.createElement("a");
        a.href = rec.audioUrl;
        a.target = "_blank";
        a.download = rec.recording_name || "recording";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch {
        toast.error(t('recorder.download.error'));
      }
    } finally {
      setDownloadingId(null);
    }
  };

  // A private song is explained and confirmed inside the Share dialog (Story 6.1.18).
  const handleShare = (rec: UserRecording) => setShareRecording(rec);

  const handlePublish = async (rec: UserRecording) => {
    if (offlineReadOnly) return;
    if (rec.is_public) {
      const res = await unpublishRecording(rec.id);
      if (res.success) {
        toast.success(t('recording.publish.privateSuccess'));
        setRecordings((prev) =>
          prev.map((r) => (r.id === rec.id ? { ...r, is_public: false } : r))
        );
        queryClient.invalidateQueries({ queryKey: ["song-recordings", songVersionId] });
      } else {
        toast.error(actionErrorMessage(res.error, t, 'recording.publish.error'));
      }
    } else {
      setPublishRecording(rec);
    }
  };

  const handleAttribution = (rec: UserRecording) => {
    setAttributionRecording(rec);
  };

  // Custom play/pause control handler

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString([], {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <>
      {/* Backdrop */}
      <motion.div
        data-testid="practice-backdrop"
        initial={{ opacity: 0, pointerEvents: "none" }}
        animate={{ 
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? "auto" : "none"
        }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="fixed inset-0 bg-scrim backdrop-blur-sm z-40 transition-opacity"
      />

      {/* Bottom Drawer Sheet */}
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${dialogId}-kind ${dialogId}-title`}
        data-testid="practice-drawer"
        tabIndex={-1}
        inert={!isOpen}
        initial={{ y: "100%", visibility: "hidden" }}
        animate={isOpen ? {
          y: 0,
          visibility: "visible"
        } : {
          y: "100%",
          transitionEnd: {
            visibility: "hidden"
          }
        }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="fixed bottom-0 inset-x-0 bg-bg text-fg border-t border-line rounded-t-3xl shadow-sheet z-50 max-h-[90vh] md:max-h-[80vh] flex flex-col w-full max-w-xl mx-auto border-x pb-safe-bottom outline-none"
      >
            {/* Header handle */}
            <div className="w-12 h-1.5 bg-line-strong rounded-full mx-auto my-3 shrink-0 cursor-pointer" onClick={onClose} />

            {/* Header Title bar */}
            <div className="flex items-center justify-between px-6 pb-4 border-b border-line shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-surface-2 rounded-control flex items-center justify-center text-fg-muted">
                  <Music aria-hidden="true" className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <h2 id={`${dialogId}-kind`} className="text-meta font-semibold text-fg-muted">{t('practice.title')}</h2>
                  <p id={`${dialogId}-title`} className="text-base font-extrabold text-fg truncate max-w-[250px] md:max-w-[320px]">
                    {songTitle}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="inline-flex size-tap items-center justify-center rounded-control text-fg-muted hover:bg-surface-2 hover:text-fg transition-colors"
                aria-label={t('common.close')}
              >
                <X className="w-5 h-5" aria-hidden />
              </button>
            </div>

              {/* Tabs Navigation (a guest always has Listen: the public takes live there) */}
            {showTabs && (
              <PracticeTabs idPrefix={dialogId} counts={tabCounts} activeTab={activeTab} onSelect={setActiveTab} onKeyDown={onTabsKeyDown} />
            )}

            {/* Content Body */}
            <div data-testid="rehearsal-drawer-body" className="flex-1 overflow-y-auto p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px)+var(--mini-player-h,0px))] space-y-6">
              
              <div
                className="relative"
                style={{ display: activeTab === "recorder" ? "block" : "none" }}
                {...(showTabs ? { role: "tabpanel", id: `${dialogId}-panel-recorder`, "aria-labelledby": `${dialogId}-tab-recorder` } : {})}
              >
                  {/* Offline there are no takes to list and nothing to record (Story 4.3.7, #363) */}
                  {offlineReadOnly && <OfflineMediaNotice kind="recordings" />}
                  {(!offlineReadOnly || recorderDirty) && (
                  <div className={!user ? "blur-[4px] pointer-events-none select-none" : ""} inert={!user} aria-hidden={!user || undefined}>
                    {/* Sticky Mini-Player Status Bar */}
                    {hasMedia && selectedMedia && (
                      <div data-testid="reference-status" className="flex items-center justify-between gap-3 p-3.5 bg-surface border border-line rounded-panel shrink-0">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-meta font-medium text-fg-muted break-words">
                            {selectedMedia === "youtube" && t('rehearsal.reference.loaded.youtube')}
                            {selectedMedia === "soundcloud" && t('rehearsal.reference.loaded.soundcloud')}
                            {selectedMedia === "spotify" && t('rehearsal.reference.loaded.spotify')}
                          </span>
                        </div>
                        <button
                          onClick={() => setActiveTab("media")}
                          data-testid="reference-open-player"
                          className="inline-flex min-h-tap items-center px-2 text-meta font-semibold text-fg underline underline-offset-2 shrink-0"
                        >
                          {t('rehearsal.controlTrack')}
                        </button>
                      </div>
                    )}

                    {/* Audio Recorder Area */}
                    <section className="space-y-2">
                      <div className="flex items-baseline justify-end">
                        {hasMedia && (
                          <span className="text-caption text-fg-muted font-medium">
                            {t('rehearsal.headphonesHint')}
                          </span>
                        )}
                      </div>
                      <AudioRecorder songVersionId={songVersionId} onRecordingSaved={handleRecordingSaved} onDirtyChange={handleRecorderDirtyChange} />
                    </section>

                    {/* Saved Practice Takes List */}
                    {!offlineReadOnly && <section className="mt-6 space-y-3">
                      <h3 className="text-meta font-semibold text-fg-muted text-left">{t('practice.takes.mine')}</h3>
                      
                      {/* Fake practice takes mock list for guest demo preview */}
                      {!user ? (
                        <div className="rounded-panel border border-line bg-surface p-1 space-y-0.5">
                          {[t('rehearsal.demo.take1'), t('rehearsal.demo.take2')].map((name) => (
                            <div key={name} className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl">
                              <div className="w-9 h-9 rounded-full bg-surface-2 flex items-center justify-center text-fg shrink-0">
                                <Play className="w-3.5 h-3.5 fill-current translate-x-px" />
                              </div>
                              <div className="flex-1 text-left min-w-0">
                                <h4 className="text-sm font-semibold text-fg truncate">{name}</h4>
                                <span className="text-xs text-fg-muted">Jul 1, 2026 · 0:30</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : isLoading ? (
                        <div className="flex flex-col items-center justify-center py-8 space-y-2">
                          <div className="w-6 h-6 border-2 border-line border-t-fg-muted rounded-full animate-spin" />
                          <span className="text-xs text-fg-muted">{t('rehearsal.loadingRecordings')}</span>
                        </div>
                      ) : myTakes.length === 0 ? (
                        <div className="text-center py-10 border border-dashed border-line rounded-panel p-4">
                          <p className="text-2xl mb-1">🎤</p>
                          <h4 className="text-sm font-semibold text-fg">{t('rehearsal.recordings.empty')}</h4>
                          <p className="text-xs text-fg-muted mt-1 max-w-[280px] mx-auto">
                            {t('rehearsal.recordings.emptyPracticeHint')}
                          </p>
                        </div>
                      ) : (
                        <DndContext sensors={dndSensors} collisionDetection={closestCenter} accessibility={dndAccessibility} {...dragGuard} onDragEnd={(event) => { dragGuard.onDragEnd(); handleDragEnd(event); }}>
                          <SortableContext
                            items={myTakes.map((r) => r.id)}
                            strategy={verticalListSortingStrategy}
                          >
                            <div className="rounded-panel border border-line bg-surface p-1 space-y-0.5">
                              {myTakes.map((rec) => (
                                <SortableRecordingItem
                                  key={rec.id}
                                  rec={rec}
                                  activePlaybackId={activePlaybackId}
                                  isRecordingPlaying={isRecordingPlaying}
                                  deletingId={deletingId}
                                  downloadingId={downloadingId}
                                  handleTogglePlay={(id, url) => { const rec = recordings.find(r => r.id === id); if (rec) contextHandleTogglePlay(rec, url); }}
                                  handleDelete={(id) => setPendingDelete(recordings.find((r) => r.id === id) ?? null)}
                                  handleRename={handleRename}
                                  handleDownload={handleDownload}
                                  handleShare={handleShare}
                                  handlePublish={handlePublish}
                                  handleAttribution={handleAttribution}
                                  handleCopyLink={handleCopyLink}
                                  formatDate={formatDate}
                                  isCustomSort={myTakes.length > 1}
                                  isHighlighted={rec.id === highlightRecordingId}
                                />
                              ))}
                            </div>
                          </SortableContext>
                        </DndContext>
                      )}
                    </section>}

                    {/* Takes of others, listen only: shared with me, then public takes; each hidden when empty (Story 6.1.15 / G4.2) */}
                    {user && !isLoading && !offlineReadOnly && ([
                      { key: 'shared', testId: 'shared-takes', label: t('practice.takes.shared'), takes: sharedTakes },
                      { key: 'public', testId: 'public-takes', label: t('practice.takes.public'), takes: publicTakes },
                    ] as const).map((group) => group.takes.length > 0 && (
                      <section key={group.key} className="mt-6 space-y-3" data-testid={group.testId}>
                        <h3 className="text-meta font-semibold text-fg-muted text-left">{group.label}</h3>
                        <DndContext sensors={dndSensors} collisionDetection={closestCenter} accessibility={dndAccessibility} {...dragGuard}>
                          <SortableContext items={group.takes.map((r) => r.id)} strategy={verticalListSortingStrategy} disabled>
                            <div className="rounded-panel border border-line bg-surface p-1 space-y-0.5">
                              {group.takes.map((rec) => (
                                <SortableRecordingItem
                                  key={rec.id}
                                  rec={rec}
                                  activePlaybackId={activePlaybackId}
                                  isRecordingPlaying={isRecordingPlaying}
                                  deletingId={deletingId}
                                  downloadingId={downloadingId}
                                  handleTogglePlay={(id, url) => { const rec = recordings.find(r => r.id === id); if (rec) contextHandleTogglePlay(rec, url); }}
                                  handleDelete={() => undefined}
                                  handleRename={handleRename}
                                  handleDownload={handleDownload}
                                  formatDate={formatDate}
                                  isCustomSort={false}
                                  isHighlighted={rec.id === highlightRecordingId}
                                />
                              ))}
                            </div>
                          </SortableContext>
                        </DndContext>
                      </section>
                    ))}
                  </div>
                  )}

                  {/* Unified GuestGate over the blurred preview (Story 6.1.26 / G6.1) */}
                  {!user && <GuestGate feature="recorder" variant="overlay" next={currentPath} />}
                </div>

              <div
                className="space-y-6 text-left"
                style={activeTab !== "media" ? { visibility: "hidden", height: 0, overflow: "hidden", margin: 0, padding: 0 } : undefined}
                {...(showTabs ? { role: "tabpanel", id: `${dialogId}-panel-media`, "aria-labelledby": `${dialogId}-tab-media` } : {})}
              >
                  {/* Provider buttons: only providers with a link, fixed order; the pressed one is checked (Story 6.1.13 / G3.2) */}
                  {referenceProviders.length > 0 && (
                    <div role="group" aria-label={t('practice.tab.listen')} data-testid="reference-providers" className="flex gap-1 p-1 bg-surface-2 rounded-control">
                      {referenceProviders.map((provider) => {
                        const selected = selectedMedia === provider;
                        // The shown provider (check) can differ from the one that plays (speaker).
                        const playing = nowPlaying.type === 'media' && nowPlaying.source === provider && nowPlaying.isPlaying;
                        return (
                          <button
                            key={provider}
                            type="button"
                            data-testid={`reference-provider-${provider}`}
                            aria-pressed={selected}
                            onClick={() => setSelectedMedia(provider)}
                            className={`flex-1 min-h-tap inline-flex items-center justify-center gap-1.5 rounded-control px-2 text-meta font-semibold motion-safe:transition-colors ${
                              selected
                                ? "bg-surface text-fg border border-line-strong"
                                : "text-fg-muted hover:bg-surface"
                            }`}
                          >
                            {selected && <Check aria-hidden="true" className="size-3.5 shrink-0" />}
                            {PROVIDER_NAMES[provider]}
                            {playing && (
                              <>
                                <Volume2 aria-hidden="true" data-testid={`reference-provider-${provider}-playing`} className="size-3.5 shrink-0" />
                                <span className="sr-only">{t('miniPlayer.playing')}</span>
                              </>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Says in words what plays and whether it is paused (Story 6.1.13 / G3.2) */}
                  {/* Kept mounted so screen readers announce the first change too */}
                  <p data-testid="listen-now-playing" role="status" className="text-meta text-fg-muted break-words empty:hidden">
                    {miniPlayerVisible && (stateKey
                      ? t('rehearsal.listen.status', { state: t(stateKey), name: nowPlaying.label })
                      : nowPlaying.label)}
                  </p>

                  {/* YouTube Player */}
                  {youtubeUrl && offlineReadOnly && (
                    <div style={{ display: selectedMedia === "youtube" ? "block" : "none" }}><OfflineMediaNotice kind="youtube" /></div>
                  )}
                  {youtubeUrl && !offlineReadOnly && (
                    <div 
                      className="aspect-video w-full rounded-panel overflow-hidden border border-line bg-surface-2"
                      style={{ display: selectedMedia === "youtube" ? "block" : "none" }}
                    >
                      <iframe
                        ref={youtubeRef}
                        onLoad={bindYouTubeEvents}
                        width="100%"
                        height="100%"
                        src={typeof window !== "undefined" && (window as any).__E2E__ ? "about:blank" : getYouTubeEmbedUrl(youtubeUrl)}
                        title={t('mediaEmbeds.youtubeTitle')}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                    </div>
                  )}

                  {/* SoundCloud Player */}
                  {soundcloudUrl && offlineReadOnly && (
                    <div style={{ display: selectedMedia === "soundcloud" ? "block" : "none" }}><OfflineMediaNotice kind="soundcloud" /></div>
                  )}
                  {soundcloudUrl && !offlineReadOnly && (
                    <div 
                      className="h-[166px] w-full rounded-panel overflow-hidden border border-line"
                      style={{ display: selectedMedia === "soundcloud" ? "block" : "none" }}
                    >
                      <iframe
                        ref={soundcloudRef}
                        onLoad={bindSoundCloudEvents}
                        width="100%"
                        height="166"
                        scrolling="no"
                        frameBorder="no"
                        allow="autoplay"
                        src={typeof window !== "undefined" && (window as any).__E2E__ ? "about:blank" : `https://w.soundcloud.com/player/?url=${encodeURIComponent(soundcloudUrl)}&color=%23ff5500&auto_play=false&hide_related=false&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`}
                      ></iframe>
                    </div>
                  )}

                  {/* Spotify Player */}
                  {spotifyUrl && offlineReadOnly && (
                    <div style={{ display: selectedMedia === "spotify" ? "block" : "none" }}><OfflineMediaNotice kind="spotify" /></div>
                  )}
                  {spotifyUrl && !offlineReadOnly && (
                    <div 
                      className="h-[152px] w-full rounded-panel overflow-hidden border border-line"
                      style={{ display: selectedMedia === "spotify" ? "block" : "none" }}
                    >
                      <iframe
                        src={typeof window !== "undefined" && (window as any).__E2E__ ? "about:blank" : `https://open.spotify.com/embed/track/${spotifyUrl.split('/track/')[1]?.split('?')[0]}`}
                        width="100%"
                        height="152"
                        frameBorder="0"
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                    </div>
                  )}


                  {/* Guests hear the public takes here, read only (UXD-2): no record, share, download or reorder. */}
                  {!user && offlineReadOnly && <OfflineMediaNotice kind="recordings" />}
                  {!user && !offlineReadOnly && (
                    <section className="space-y-3" data-testid="guest-public-takes">
                      <h3 className="text-meta font-semibold text-fg-muted text-left">{t('practice.takes.public')}</h3>
                      {isLoading ? (
                        <div className="flex items-center justify-center gap-2 py-6 text-meta text-fg-muted">
                          <div className="size-4 animate-spin rounded-full border-2 border-accent/30 border-t-accent motion-reduce:animate-none" aria-hidden />
                          <span>{t('rehearsal.loadingRecordings')}</span>
                        </div>
                      ) : publicTakes.length === 0 ? (
                        <p data-testid="guest-public-takes-empty" className="rounded-panel border border-dashed border-line p-4 text-center text-meta text-fg-muted">
                          {t('practice.takes.publicEmptyGuest')}
                        </p>
                      ) : (
                        <DndContext sensors={dndSensors} collisionDetection={closestCenter} accessibility={dndAccessibility} {...dragGuard}>
                          <SortableContext items={publicTakes.map((r) => r.id)} strategy={verticalListSortingStrategy} disabled>
                            <div className="rounded-panel border border-line bg-surface p-1 space-y-0.5">
                              {publicTakes.map((rec) => (
                                <SortableRecordingItem
                                  key={rec.id}
                                  rec={rec}
                                  activePlaybackId={activePlaybackId}
                                  isRecordingPlaying={isRecordingPlaying}
                                  deletingId={deletingId}
                                  downloadingId={downloadingId}
                                  handleTogglePlay={(id, url) => { const rec = recordings.find(r => r.id === id); if (rec) contextHandleTogglePlay(rec, url); }}
                                  handleDelete={() => undefined}
                                  handleRename={handleRename}
                                  handleDownload={handleDownload}
                                  formatDate={formatDate}
                                  isCustomSort={false}
                                  isHighlighted={rec.id === highlightRecordingId}
                                />
                              ))}
                            </div>
                          </SortableContext>
                        </DndContext>
                      )}
                    </section>
                  )}
                </div>

            </div>
          </motion.div>

      {/* Floating Horizontal Bottom Mini Player Widget */}
      {miniPlayerVisible && (

        <div 
          data-testid="bottom-mini-player"
          data-reader-bar=""
          role="region"
          aria-label={t('miniPlayer.region')}
          className="fixed bottom-[calc(var(--bottom-nav-height,3.5rem)+env(safe-area-inset-bottom,0px))] lg:bottom-4 inset-x-0 lg:left-1/2 lg:right-auto lg:-translate-x-1/2 z-[60] w-full lg:max-w-xl lg:rounded-panel shadow-sheet bg-surface text-fg h-bar flex items-center justify-between px-2 border-t lg:border border-line-strong select-none motion-safe:animate-in motion-safe:slide-in-from-bottom motion-safe:duration-300"
        >
          {/* Visual Progress Bar (Clipped to container corners) */}
          <div className="absolute inset-0 pointer-events-none lg:rounded-panel overflow-hidden z-0">
            <div className="absolute top-0 inset-x-0 h-1 bg-line">
              <div 
                className="h-full bg-fg-muted"
                style={{ width: `${Math.min(100, (nowPlaying.currentTime / (nowPlaying.duration || 1)) * 100)}%` }}
              />
            </div>
          </div>

          {/* Interactive Hit Area & Hover Thumb (Unclipped so thumb can extend above container) */}
          <div 
            onClick={handleSliderClickHorizontal}
            data-testid="mini-progress-bar"
            className="absolute top-0 inset-x-0 h-2 -mt-1 cursor-pointer group z-40 flex items-center"
          >
            <div 
              className="w-3 h-3 bg-fg rounded-pill absolute opacity-0 group-hover:opacity-100 motion-safe:transition-opacity"
              style={{ left: `calc(${Math.min(100, (nowPlaying.currentTime / (nowPlaying.duration || 1)) * 100)}% - 6px)` }}
            />
          </div>

          {/* Equalizer & Source Switcher Dropdown */}
          <div className="flex items-center gap-2 flex-1 min-w-0 h-full pl-2 cursor-pointer" onClick={onOpen}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div 
                  data-testid="mini-source-switcher" 
                  className="flex flex-col justify-center min-h-tap text-left min-w-0 cursor-pointer hover:bg-surface-2 rounded-control px-2 -mx-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-1">
                    <span className="text-meta font-semibold truncate">{songTitle}</span>
                    <ChevronDown className="w-3 h-3 opacity-70 shrink-0" />
                  </div>
                  <span data-testid="mini-now-playing" className="text-caption text-fg-muted truncate" title={nowPlaying.label}>
                    {stateKey ? `${t(stateKey)} · ${barName}` : barName}
                  </span>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56 bg-surface border border-line text-fg rounded-control shadow-sheet p-2 z-[60]" data-testid="mini-source-dropdown">
                {hasMedia && (
                  <>
                    <DropdownMenuLabel className="text-caption text-fg-muted font-semibold px-2 pb-1">{t('practice.tab.listen')}</DropdownMenuLabel>
                    {youtubeUrl && (
                      <DropdownMenuItem className="cursor-pointer min-h-tap focus:bg-surface-2 focus:text-fg rounded-control my-0.5" onClick={() => {
                        stopActiveRecording();
                        pauseSoundCloud();
                        setSelectedMedia("youtube");
                        setPlayingSource("youtube");
                        setTimeout(() => { bindYouTubeEvents(); playYouTube(); }, 300);
                      }}>
                        <div className="flex items-center justify-between w-full">
                          <span>YouTube</span>
                          {nowPlaying.type === 'media' && nowPlaying.source === 'youtube' && <Check className="w-4 h-4 ml-2" />}
                        </div>
                      </DropdownMenuItem>
                    )}
                    {soundcloudUrl && (
                      <DropdownMenuItem className="cursor-pointer min-h-tap focus:bg-surface-2 focus:text-fg rounded-control my-0.5" onClick={() => {
                        stopActiveRecording();
                        pauseYouTube();
                        setSelectedMedia("soundcloud");
                        setPlayingSource("soundcloud");
                        setTimeout(() => { bindSoundCloudEvents(); playSoundCloud(); }, 300);
                      }}>
                        <div className="flex items-center justify-between w-full">
                          <span>SoundCloud</span>
                          {nowPlaying.type === 'media' && nowPlaying.source === 'soundcloud' && <Check className="w-4 h-4 ml-2" />}
                        </div>
                      </DropdownMenuItem>
                    )}
                    {spotifyUrl && (
                      <DropdownMenuItem className="cursor-pointer min-h-tap focus:bg-surface-2 focus:text-fg rounded-control my-0.5" onClick={() => {
                        stopActiveRecording();
                        onOpen?.();
                        setSelectedMedia("spotify");
                        setPlayingSource("spotify");
                      }}>
                        <div className="flex items-center justify-between w-full">
                          <span>Spotify</span>
                          {nowPlaying.type === 'media' && nowPlaying.source === 'spotify' && <Check className="w-4 h-4 ml-2" />}
                        </div>
                      </DropdownMenuItem>
                    )}
                  </>
                )}
                {([
                  { key: 'mine', label: t('practice.takes.mine'), takes: myTakes },
                  { key: 'shared', label: t('practice.takes.shared'), takes: sharedTakes },
                  { key: 'public', label: t('practice.takes.public'), takes: publicTakes },
                ] as const).map((group, i, all) => group.takes.length > 0 && (
                  <React.Fragment key={group.key}>
                    {(hasMedia || all.slice(0, i).some((g) => g.takes.length > 0)) && <DropdownMenuSeparator className="bg-line my-2" />}
                    <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
                    {group.takes.map(rec => (
                      <DropdownMenuItem key={rec.id} className="min-h-tap" onClick={() => {
                        if (!rec.audioUrl) return;
                        contextHandleTogglePlay(rec, rec.audioUrl);
                      }}>
                        <div className="flex items-center justify-between w-full">
                          <span className="truncate">{rec.recording_name}</span>
                          {nowPlaying.type === 'recording' && nowPlaying.recordingId === rec.id && <Check className="w-4 h-4 ml-2" />}
                        </div>
                      </DropdownMenuItem>
                    ))}
                  </React.Fragment>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Controls */}
          <div className="flex items-center ml-2 shrink-0">
            {/* Seek Back */}
            {(nowPlaying.source || nowPlaying.recordingId) && (
              <button 
                onClick={() => seekRelative(-15)}
                data-testid="mini-seek-back-btn"
                title={t('miniPlayer.seekBack')}
                aria-label={t('miniPlayer.seekBack')}
                className="size-tap flex items-center justify-center rounded-pill hover:bg-surface-2 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-[18px] h-[18px]" />
              </button>
            )}

            {/* Play/Pause */}
            <button 
              onClick={handleMiniPlayerPlayPause}
              data-testid="mini-play-pause-btn"
              aria-label={nowPlaying.isPlaying ? t('miniPlayer.pause') : t('miniPlayer.play')}
              className="size-tap flex items-center justify-center rounded-pill bg-accent text-on-accent hover:opacity-90 cursor-pointer shrink-0"
            >
              {nowPlaying.isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            {/* Seek Forward */}
            {(playingSource || activePlaybackId) && (
              <button 
                onClick={() => seekRelative(15)}
                data-testid="mini-seek-forward-btn"
                title={t('miniPlayer.seekForward')}
                aria-label={t('miniPlayer.seekForward')}
                className="size-tap flex items-center justify-center rounded-pill hover:bg-surface-2 cursor-pointer shrink-0"
              >
                <RotateCw className="w-[18px] h-[18px]" />
              </button>
            )}

            <span className="w-px h-6 bg-line mx-1 shrink-0" />

            {/* Expand Drawer */}
            <button 
              onClick={onOpen}
              data-testid="mini-expand-btn"
              title={t('miniPlayer.expand')}
              aria-label={t('miniPlayer.expand')}
              className="size-tap flex items-center justify-center rounded-pill hover:bg-surface-2 cursor-pointer shrink-0"
            >
              <Music className="w-4 h-4" />
            </button>

            {/* Close/Stop */}
            {(playingSource || activePlaybackId) && (
              <button 
                onClick={() => {
                  // ✕ stops everything this song plays and hides the bar (UXD-5): the reference
                  // track and this song's take, so a paused take cannot take over the bar.
                  if (miniPlayerClose(activePlaybackId, songRecordingIds).stopTake) stopActiveRecording();
                  pauseYouTube();
                  pauseSoundCloud();
                  setPlayingSource(null);
                  setIsMediaPlaying(false);
                  dispatchMediaSession('stopped');
                }}
                data-testid="mini-close-btn"
                title={t('miniPlayer.stop')}
                aria-label={t('miniPlayer.stop')}
                className="size-tap flex items-center justify-center rounded-pill hover:bg-surface-2 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Recording Sharing Modal */}
      {shareRecording && (
        <RecordingShareModal
          isOpen={!!shareRecording}
          onClose={() => setShareRecording(null)}
          recording={shareRecording}
          songIsPublic={isSongPublic}
          canMakeSongPublic={isSongOwner || isAdmin}
          onMakeSongPublic={onMakeSongPublic}
          onSharesUpdated={() => {
            queryClient.invalidateQueries({ queryKey: ["song-recordings", songVersionId] });
          }}
        />
      )}

      {/* Recording Publish Modal (with Singer Consent Disclaimer) */}
      {publishRecording && (
        <RecordingPublishModal
          isOpen={!!publishRecording}
          onClose={() => setPublishRecording(null)}
          recording={publishRecording}
          songTitle={songTitle}
          songIsPublic={publishSongIsPublic}
          visibilityUnreadable={publishVisibilityUnreadable}
          canMakeSongPublic={isSongOwner || isAdmin}
          onMakeSongPublic={onMakeSongPublic}
          onPublished={() => {
            queryClient.invalidateQueries({ queryKey: ["song-recordings", songVersionId] });
          }}
        />
      )}

      {/* Delete confirmation: deleting removes the audio file for good */}
      <DeleteConfirmationModal
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return;
          await handleDelete(pendingDelete.id);
          setPendingDelete(null);
        }}
        title={t('rehearsal.recording.delete.confirmTitle')}
        message={t('rehearsal.recording.delete.confirmMessage', { name: pendingDelete?.recording_name ?? '' })}
        isDeleting={!!pendingDelete && deletingId === pendingDelete.id}
        // The deleted take's menu button is gone afterwards: focus goes back to the Practice panel.
        fallbackFocus={() => dialogRef.current}
      />

      {/* Singer Attribution Modal */}
      {attributionRecording && (
        <RecordingAttributionModal
          isOpen={!!attributionRecording}
          onClose={() => setAttributionRecording(null)}
          recording={attributionRecording}
          songIsPublic={isSongPublic}
          onAttributionUpdated={() => {
            queryClient.invalidateQueries({ queryKey: ["song-recordings", songVersionId] });
          }}
        />
      )}
    </>
  );
}
