import type { Draft, RecordItem, StorageState } from '../types';
import { DEFAULT_CITY_ID, CITIES } from '../data/cities';
import { DEFAULT_SPECIES_ID, SPECIES } from '../data/species';

export const STORAGE_KEY = 'night-atlas:v1';

export const DEFAULT_STORAGE_STATE: StorageState = {
  records: [],
  litSpecies: [],
  soundEnabled: false,
  selectedCity: DEFAULT_CITY_ID,
  draft: null,
  demoDate: null,
};

export interface StorageResult {
  state: StorageState;
  error: string | null;
}

function isRecordItem(value: unknown): value is RecordItem {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.siteId === 'string' &&
    typeof item.speciesId === 'string' &&
    typeof item.anonymousName === 'string' &&
    typeof item.content === 'string' &&
    typeof item.createdAt === 'string' &&
    typeof item.distanceMeters === 'number' &&
    typeof item.isMine === 'boolean'
  );
}

function isDraft(value: unknown): value is Draft {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.siteId === 'string' &&
    typeof item.content === 'string' &&
    typeof item.updatedAt === 'string'
  );
}

/** 读取本地存储：任何异常都回退到默认状态，不阻塞首屏 */
export function loadStorage(): StorageResult {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: { ...DEFAULT_STORAGE_STATE }, error: null };
    const parsed = JSON.parse(raw) as Partial<StorageState>;
    const cityExists = CITIES.some((city) => city.id === parsed.selectedCity);
    const speciesExists = (id: string) => SPECIES.some((species) => species.id === id);
    return {
      state: {
        records: Array.isArray(parsed.records) ? parsed.records.filter(isRecordItem) : [],
        litSpecies: Array.isArray(parsed.litSpecies)
          ? parsed.litSpecies.filter((id): id is string => typeof id === 'string' && speciesExists(id))
          : [],
        soundEnabled: parsed.soundEnabled === true,
        selectedCity: cityExists && parsed.selectedCity ? parsed.selectedCity : DEFAULT_CITY_ID,
        draft: isDraft(parsed.draft) ? parsed.draft : null,
        demoDate:
          typeof parsed.demoDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.demoDate)
            ? parsed.demoDate
            : null,
      },
      error: null,
    };
  } catch {
    return {
      state: { ...DEFAULT_STORAGE_STATE },
      error: '读取本地记录失败，已使用空白示例数据继续演示。',
    };
  }
}

/** 写入本地存储：返回失败原因，调用方负责提示，不中断交互 */
export function saveStorage(state: StorageState): { ok: boolean; error: string | null } {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true, error: null };
  } catch {
    return { ok: false, error: '本地存储写入失败，本次记录只保留在当前页面。' };
  }
}

export function clearStorage(): { ok: boolean; error: string | null } {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return { ok: true, error: null };
  } catch {
    return { ok: false, error: '清除本地数据失败，请检查浏览器存储权限。' };
  }
}

/** 默认物种，仅用于兜底渲染 */
export const FALLBACK_SPECIES_ID = DEFAULT_SPECIES_ID;
