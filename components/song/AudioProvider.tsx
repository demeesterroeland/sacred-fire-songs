'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { getPlaybackLink, type UserRecording } from "@/lib/actions/rehearsal";
import { createTakePlayback, type PlayOutcome, type TakeElement, type TakePlayback } from '@/lib/player/takePlayback';

import { useLocale } from '@/context/LocaleContext';
import { useShellLibrary } from '@/context/ShellLibraryContext';
import { createClient } from '@/lib/supabase/client';

interface AudioContextType {
  activePlaybackId: string | null;
  activeRecording: UserRecording | null;
  audioElements: Record<string, HTMLAudioElement>;
  isRecordingPlaying: boolean;
  recordingCurrentTime: number;
  recordingDuration: number;
  /** The play/pause button of a take, wherever it is. Others' takes are checked first (#849). */
  handleTogglePlay: (recording: UserRecording, audioUrl: string | undefined) => Promise<PlayOutcome | 'paused'>;
  pauseActiveRecording: () => void;
  stopActiveRecording: () => void;
  seekActiveRecording: (time: number) => void;
  seekRelativeActiveRecording: (seconds: number) => void;
  clearAudioElements: () => void;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const { t } = useLocale();
  const [activePlaybackId, setActivePlaybackId] = useState<string | null>(null);
  const [activeRecording, setActiveRecording] = useState<UserRecording | null>(null);
  const [audioElements, setAudioElements] = useState<Record<string, HTMLAudioElement>>({});
  
  const [isRecordingPlaying, setIsRecordingPlaying] = useState(false);
  const [recordingCurrentTime, setRecordingCurrentTime] = useState(0);
  const [recordingDuration, setRecordingDuration] = useState(1);

  const queryClient = useQueryClient();
  const inShell = useShellLibrary() !== null;

  const playbacksRef = useRef<Record<string, TakePlayback>>({});
  const activeIdRef = useRef<string | null>(null);
  /** Takes of somebody else that have an audio element. */
  const othersRef = useRef<Set<string>>(new Set());
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioElementsRef = useRef<Record<string, HTMLAudioElement>>({});

  const clearAudioElements = () => {
    // Drop pending checks first, so nothing starts or recovers afterwards.
    Object.values(playbacksRef.current).forEach((playback) => playback.pause());
    playbacksRef.current = {};
    activeIdRef.current = null;
    Object.values(audioElementsRef.current).forEach(audio => {
      try {
        audio.pause();
        audio.currentTime = 0;
        audio.src = '';
      } catch {
        // ignore media pause errors
      }
    });
    if (activeAudioRef.current) {
      try {
        activeAudioRef.current.pause();
        activeAudioRef.current.currentTime = 0;
        activeAudioRef.current.src = '';
      } catch {
        // ignore
      }
      activeAudioRef.current = null;
    }
    audioElementsRef.current = {};
    setAudioElements({});
    setActivePlaybackId(null);
    setActiveRecording(null);
    setIsRecordingPlaying(false);
  };

  // Automatically stop playback when user logs out or session changes
  useEffect(() => {
    if (inShell) return; // The offline shell leaves the session alone (#362).
    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
        clearAudioElements();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [inShell]);

  const setActive = (recording: UserRecording | null) => {
    activeIdRef.current = recording?.id ?? null;
    setActivePlaybackId(recording?.id ?? null);
    setActiveRecording(recording);
  };

  /** The viewer may no longer play this take: forget it and take it off the lists. */
  const dropTake = (id: string) => {
    toast.error(t('rehearsal.recording.unavailable'), { id: `unavailable-${id}` });
    delete playbacksRef.current[id];
    delete audioElementsRef.current[id];
    setAudioElements((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => key !== id)));
    if (activeIdRef.current === id) {
      setActive(null);
      activeAudioRef.current = null;
      setIsRecordingPlaying(false);
    }
    queryClient.setQueriesData<UserRecording[]>({ queryKey: ['song-recordings'] }, (list) => list?.filter((r) => r.id !== id));
    queryClient.setQueriesData<string[]>({ queryKey: ['profile-recording-ids'] }, (ids) => ids?.filter((x) => x !== id));
    void queryClient.invalidateQueries({ queryKey: ['song-recordings'] });
  };

  // Lock screen and headset buttons would otherwise start an element directly, past the check.
  // With somebody else's take active they go through it. After that player was closed, its audio
  // stays loaded (offline replay), so the buttons get handlers that do nothing.
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const othersLoaded = Object.keys(audioElements).some((id) => othersRef.current.has(id));
    if (activeRecording ? activeRecording.is_owner === true : !othersLoaded) return;
    const id = activeRecording?.id;
    const session = navigator.mediaSession;
    session.setActionHandler('play', () => void (id && playbacksRef.current[id]?.start()));
    session.setActionHandler('pause', () => {
      if (id) playbacksRef.current[id]?.pause();
    });
    return () => {
      session.setActionHandler('play', null);
      session.setActionHandler('pause', null);
    };
  }, [activeRecording, audioElements]);

  const handleTogglePlay = async (recording: UserRecording, audioUrl: string | undefined): Promise<PlayOutcome | 'paused'> => {
    const recordingId = recording.id;
    console.log("[AudioProvider] handleTogglePlay invoked:", {
      recordingId,
      recordingName: recording.recording_name,
    });

    if (!audioUrl) {
      toast.error(t('recorder.audio.noUrl'));
      return 'unreachable';
    }

    // Stop current active playing audio if it's different
    if (activePlaybackId && activePlaybackId !== recordingId) {
      playbacksRef.current[activePlaybackId]?.stop();
    }

    let audio = audioElements[recordingId];
    
    if (!audio) {
      // No source yet: somebody else's take gets one only after the access check.
      audio = new Audio();
      if (recording.is_owner !== true) othersRef.current.add(recordingId);
      else othersRef.current.delete(recordingId);
      playbacksRef.current[recordingId] = createTakePlayback(
        {
          id: recordingId,
          isOwner: recording.is_owner === true,
          path: recording.storage_path,
          url: audioUrl,
          expiresAt: recording.audioUrlExpiresAt,
        },
        audio as TakeElement,
        {
          requestLink: getPlaybackLink,
          isOnline: () => navigator.onLine,
          now: Date.now,
          onDenied: () => dropTake(recordingId),
          onUnreachable: () => toast.error(t('rehearsal.recording.loadFailed')),
        },
      );

      const rawExt = recording.storage_path ? recording.storage_path.split('.').pop()?.toLowerCase() : 'unknown';
      let mimeCheck = 'audio/webm';
      if (rawExt === 'm4a' || rawExt === 'mp4') mimeCheck = 'audio/mp4';
      else if (rawExt === 'mp3') mimeCheck = 'audio/mpeg';
      else if (rawExt === 'ogg') mimeCheck = 'audio/ogg';
      else if (rawExt === 'wav') mimeCheck = 'audio/wav';

      const canPlay = audio.canPlayType(mimeCheck);
      console.log(`[AudioProvider] FORMAT CHECK: File extension = .${rawExt}, Mime check = ${mimeCheck}, Browser canPlayType = "${canPlay || 'no'}"`);

      audio.onplay = () => {
        setIsRecordingPlaying(true);
      };

      audio.onplaying = () => {
        setIsRecordingPlaying(true);
        setRecordingDuration(audio.duration);
      };

      audio.onpause = () => {
        setIsRecordingPlaying(false);
      };

      const element = audio;
      /** False once the element was cleared or dropped. */
      const inUse = () => audioElementsRef.current[recordingId] === element;

      audio.onended = () => {
        setIsRecordingPlaying(false);
      };

      // An expired link shows as an error, or as waiting for data that never comes.
      audio.onwaiting = () => {
        if (inUse()) void playbacksRef.current[recordingId]?.recover();
      };

      audio.ontimeupdate = () => {
        setRecordingCurrentTime(audio.currentTime);
      };
      
      audio.onloadedmetadata = () => {
        setRecordingDuration(audio.duration || 1);
      };

      audio.onerror = (e) => {
        const mediaError = audio.error;
        let errorReason = "UNKNOWN_ERROR";
        if (mediaError?.code === 1) errorReason = "MEDIA_ERR_ABORTED";
        else if (mediaError?.code === 2) errorReason = "MEDIA_ERR_NETWORK";
        else if (mediaError?.code === 3) errorReason = "MEDIA_ERR_DECODE";
        else if (mediaError?.code === 4) errorReason = "MEDIA_ERR_SRC_NOT_SUPPORTED";

        console.error(`[AudioProvider] PLAYBACK UNSUCCESSFUL`, {
          event: e,
          errorCode: mediaError?.code,
          errorReason,
        });
        if (inUse()) void playbacksRef.current[recordingId]?.recover();
      };

      audioElementsRef.current[recordingId] = audio;
      setAudioElements(prev => ({ ...prev, [recordingId]: audio }));
    }

    const playback = playbacksRef.current[recordingId];
    if (activePlaybackId === recordingId && !audio.paused) {
      setActiveRecording(recording);
      // The active id stays, so the MiniPlayer stays on the recording.
      playback.pause();
      return 'paused';
    }
    setActive(recording);
    activeAudioRef.current = audio;
    return playback.start();
  };

  const activePlayback = () => (activeIdRef.current ? playbacksRef.current[activeIdRef.current] : undefined);

  const pauseActiveRecording = () => {
    activePlayback()?.pause();
  };

  const stopActiveRecording = () => {
    if (activeAudioRef.current) {
      activePlayback()?.stop();
      setActive(null);
    }
  };

  const seekActiveRecording = (time: number) => {
    const playback = activePlayback();
    if (playback) {
      void playback.seek(time);
      setRecordingCurrentTime(time);
    }
  };

  const seekRelativeActiveRecording = (seconds: number) => {
    if (activeAudioRef.current) {
      let target = activeAudioRef.current.currentTime + seconds;
      target = Math.max(0, Math.min(recordingDuration, target));
      seekActiveRecording(target);
    }
  };

  return (
    <AudioContext.Provider value={{
      activePlaybackId,
      activeRecording,
      audioElements,
      isRecordingPlaying,
      recordingCurrentTime,
      recordingDuration,
      handleTogglePlay,
      pauseActiveRecording,
      stopActiveRecording,
      seekActiveRecording,
      seekRelativeActiveRecording,
      clearAudioElements,
    }}>
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (context === undefined) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
}
