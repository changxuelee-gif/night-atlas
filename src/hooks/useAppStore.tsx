import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import type { AppState, Draft, RecordItem, ToastMessage, UserCoords } from '../types';
import { CITIES, getCity } from '../data/cities';
import { SPECIES, getSpecies } from '../data/species';
import { getSite, getSitesByCity, getTodaySites } from '../data/sites';
import { buildSeedRecords } from '../data/seedRecords';
import { speciesIndexForDate, toDateKey } from '../utils/date';
import { clearStorage, loadStorage, saveStorage } from '../utils/storage';

type Action =
  | { type: 'set-city'; cityId: string }
  | { type: 'set-demo-date'; date: string | null }
  | { type: 'select-site'; siteId: string | null }
  | { type: 'toggle-show-all' }
  | { type: 'toggle-sound'; enabled: boolean }
  | { type: 'set-draft'; draft: Draft | null }
  | { type: 'add-record'; record: RecordItem }
  | { type: 'set-coords'; coords: UserCoords | null }
  | { type: 'show-toast'; toast: Omit<ToastMessage, 'id'> }
  | { type: 'dismiss-toast' }
  | { type: 'storage-error'; message: string | null }
  | { type: 'reset' };

function resolveSpeciesId(dateKey: string): string {
  return SPECIES[speciesIndexForDate(dateKey, SPECIES.length)].id;
}

function buildInitialState(): AppState {
  const { state: stored, error } = loadStorage();
  const dateKey = stored.demoDate ?? toDateKey();
  // 恢复到草稿所在点位，让刷新后的草稿可见
  const draftSite = stored.draft ? getSite(stored.draft.siteId) : null;
  const selectedSiteId =
    draftSite && draftSite.cityId === stored.selectedCity ? draftSite.id : null;
  return {
    cityId: stored.selectedCity,
    demoDate: stored.demoDate,
    dateKey,
    speciesId: resolveSpeciesId(dateKey),
    selectedSiteId,
    records: stored.records,
    litSpecies: stored.litSpecies,
    soundEnabled: stored.soundEnabled,
    draft: stored.draft,
    showAllSites: false,
    userCoords: null,
    toast: null,
    storageError: error,
  };
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'set-city':
      return { ...state, cityId: action.cityId, selectedSiteId: null };
    case 'set-demo-date': {
      const dateKey = action.date ?? toDateKey();
      return {
        ...state,
        demoDate: action.date,
        dateKey,
        speciesId: resolveSpeciesId(dateKey),
        selectedSiteId: null,
      };
    }
    case 'select-site':
      return { ...state, selectedSiteId: action.siteId };
    case 'toggle-show-all':
      return { ...state, showAllSites: !state.showAllSites };
    case 'toggle-sound':
      return { ...state, soundEnabled: action.enabled };
    case 'set-draft':
      return { ...state, draft: action.draft };
    case 'add-record':
      return {
        ...state,
        records: [...state.records, action.record],
        litSpecies: state.litSpecies.includes(action.record.speciesId)
          ? state.litSpecies
          : [...state.litSpecies, action.record.speciesId],
        draft: null,
      };
    case 'set-coords':
      return { ...state, userCoords: action.coords };
    case 'show-toast':
      return { ...state, toast: { ...action.toast, id: Date.now() } };
    case 'dismiss-toast':
      return { ...state, toast: null };
    case 'storage-error':
      return { ...state, storageError: action.message };
    case 'reset': {
      const dateKey = toDateKey();
      return {
        ...state,
        demoDate: null,
        dateKey,
        speciesId: resolveSpeciesId(dateKey),
        selectedSiteId: null,
        records: [],
        litSpecies: [],
        draft: null,
        soundEnabled: false,
        userCoords: null,
      };
    }
    default:
      return state;
  }
}

interface StoreValue {
  state: AppState;
  dispatch: Dispatch<Action>;
  city: ReturnType<typeof getCity>;
  species: ReturnType<typeof getSpecies>;
  todaySites: ReturnType<typeof getTodaySites>;
  allSites: ReturnType<typeof getSitesByCity>;
  seedRecords: RecordItem[];
  visibleRecords: RecordItem[];
  recordsBySite: Record<string, RecordItem[]>;
  mySpeciesRecord: RecordItem | null;
  isSpeciesLit: boolean;
  resetLocalData: () => void;
  notify: (kind: ToastMessage['kind'], message: string) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, buildInitialState);

  // 持久化：城市、草稿、声音偏好、本人记录与点亮状态
  useEffect(() => {
    const result = saveStorage({
      records: state.records,
      litSpecies: state.litSpecies,
      soundEnabled: state.soundEnabled,
      selectedCity: state.cityId,
      draft: state.draft,
      demoDate: state.demoDate,
    });
    if (!result.ok && !state.storageError) {
      dispatch({ type: 'storage-error', message: result.error });
    }
  }, [
    state.records,
    state.litSpecies,
    state.soundEnabled,
    state.cityId,
    state.draft,
    state.demoDate,
    state.storageError,
  ]);

  const seedRecords = useMemo(() => buildSeedRecords(state.dateKey), [state.dateKey]);

  const visibleRecords = useMemo(() => {
    return [...seedRecords, ...state.records]
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [seedRecords, state.records]);

  const recordsBySite = useMemo(() => {
    const map: Record<string, RecordItem[]> = {};
    visibleRecords.forEach((record) => {
      map[record.siteId] = map[record.siteId] ? [...map[record.siteId], record] : [record];
    });
    return map;
  }, [visibleRecords]);

  const mySpeciesRecord = useMemo(
    () => state.records.find((record) => record.speciesId === state.speciesId) ?? null,
    [state.records, state.speciesId],
  );

  const notify = useCallback((kind: ToastMessage['kind'], message: string) => {
    dispatch({ type: 'show-toast', toast: { kind, message } });
  }, []);

  const resetLocalData = useCallback(() => {
    clearStorage();
    dispatch({ type: 'reset' });
    notify('info', '演示数据已重置：本人记录与点亮状态已清空。');
  }, [notify]);

  const value = useMemo<StoreValue>(
    () => ({
      state,
      dispatch,
      city: getCity(state.cityId),
      species: getSpecies(state.speciesId),
      todaySites: getTodaySites(state.cityId, state.speciesId),
      allSites: getSitesByCity(state.cityId),
      seedRecords,
      visibleRecords,
      recordsBySite,
      mySpeciesRecord,
      isSpeciesLit: state.litSpecies.includes(state.speciesId),
      resetLocalData,
      notify,
    }),
    [state, seedRecords, visibleRecords, recordsBySite, mySpeciesRecord, resetLocalData, notify],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useNightAtlas(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useNightAtlas 必须在 AppProvider 内使用');
  return value;
}

export const CITY_OPTIONS = CITIES;
