import { useCallback, useEffect, useRef, useState } from 'react';
import type { Species } from '../types';
import { startSpeciesSound, type SoundPlayback } from '../utils/sound';
import { toAppErrorMessage } from '../utils/errors';

export interface SpeciesSoundController {
  playingId: string | null;
  error: string | null;
  toggle: (species: Species) => void;
  stop: () => void;
}

/**
 * 示例音效：必须在用户点击的调用栈里启动，默认静音；
 * 播放状态用于驱动按钮文案与动画。
 */
export function useSpeciesSound(onStarted?: () => void): SpeciesSoundController {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const playbackRef = useRef<SoundPlayback | null>(null);

  const stop = useCallback(() => {
    playbackRef.current?.stop();
    playbackRef.current = null;
    setPlayingId(null);
  }, []);

  const toggle = useCallback(
    (species: Species) => {
      setError(null);
      if (playingId === species.id) {
        stop();
        return;
      }
      playbackRef.current?.stop();
      try {
        playbackRef.current = startSpeciesSound(species.soundType);
        setPlayingId(species.id);
        onStarted?.();
      } catch (cause) {
        playbackRef.current = null;
        setPlayingId(null);
        setError(toAppErrorMessage(cause));
      }
    },
    [playingId, stop, onStarted],
  );

  useEffect(() => stop, [stop]);

  return { playingId, error, toggle, stop };
}
