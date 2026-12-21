import { useCallback, useEffect, useState } from 'react';
import type { UserCoords } from '../types';
import { AppError } from '../utils/errors';

export type GeoStatus = 'idle' | 'locating' | 'success' | 'error';

interface GeoState {
  status: GeoStatus;
  coords: UserCoords | null;
  error: string | null;
}

export interface GeolocationController {
  state: GeoState;
  request: () => Promise<UserCoords>;
  simulate: (coords: { lat: number; lng: number }) => UserCoords;
  setCoords: (coords: UserCoords | null) => void;
}

/** 真实定位：只取一次坐标用于距离判断，不做轨迹记录 */
export function useGeolocation(): GeolocationController {
  const [state, setState] = useState<GeoState>({ status: 'idle', coords: null, error: null });

  const request = useCallback((): Promise<UserCoords> => {
    return new Promise<UserCoords>((resolve, reject) => {
      if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
        const error = new AppError('GEO_UNSUPPORTED');
        setState({ status: 'error', coords: null, error: error.message });
        reject(error);
        return;
      }
      setState({ status: 'locating', coords: null, error: null });
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords: UserCoords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
            simulated: false,
          };
          setState({ status: 'success', coords, error: null });
          resolve(coords);
        },
        (error) => {
          const code =
            error.code === error.PERMISSION_DENIED
              ? 'GEO_DENIED'
              : error.code === error.POSITION_UNAVAILABLE
                ? 'GEO_UNAVAILABLE'
                : 'GEO_TIMEOUT';
          const appError = new AppError(code);
          setState({ status: 'error', coords: null, error: appError.message });
          reject(appError);
        },
        { enableHighAccuracy: true, timeout: 9000, maximumAge: 30_000 },
      );
    });
  }, []);

  const simulate = useCallback((coords: { lat: number; lng: number }): UserCoords => {
    const simulated: UserCoords = { ...coords, simulated: true };
    setState({ status: 'success', coords: simulated, error: null });
    return simulated;
  }, []);

  const setCoords = useCallback((coords: UserCoords | null) => {
    setState(
      coords
        ? { status: 'success', coords, error: null }
        : { status: 'idle', coords: null, error: null },
    );
  }, []);

  return { state, request, simulate, setCoords };
}

/** 媒体查询：用于在移动端 / 桌面端切换不同容器与布局 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  );

  useEffect(() => {
    const media = window.matchMedia(query);
    const handler = (event: MediaQueryListEvent) => setMatches(event.matches);
    setMatches(media.matches);
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, [query]);

  return matches;
}
