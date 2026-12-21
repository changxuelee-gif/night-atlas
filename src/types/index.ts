/** 全局领域类型：城市、物种、点位、记录与应用状态 */

export type SpeciesType = 'glow' | 'sound' | 'both';

/** 合成音效预设，全部由 Web Audio 实时合成，不请求外部音频 */
export type SoundType = 'firefly' | 'katydid' | 'owl' | 'moth' | 'frog';

export interface City {
  id: string;
  name: string;
  /** 示意中心坐标 [lat, lng] */
  center: [number, number];
  zoom: number;
}

export interface Species {
  id: string;
  name: string;
  latinName: string;
  type: SpeciesType;
  /** 一句话特征 */
  description: string;
  fact: string;
  soundType: SoundType;
  /** [起始月, 结束月]，1–12 */
  activeMonths: [number, number];
  /** 观测点命名用的场景词 */
  siteTheme: string;
  /** 观测提示 */
  hint: string;
}

export interface Site {
  id: string;
  cityId: string;
  speciesId: string;
  name: string;
  district: string;
  lat: number;
  lng: number;
  hint: string;
  /** 预设的匿名记录基数，仅用于演示 */
  baseCount: number;
}

export interface RecordItem {
  id: string;
  siteId: string;
  speciesId: string;
  anonymousName: string;
  content: string;
  createdAt: string;
  distanceMeters: number;
  isMine: boolean;
}

export interface Draft {
  siteId: string;
  content: string;
  updatedAt: string;
}

export interface UserCoords {
  lat: number;
  lng: number;
  accuracy?: number;
  simulated: boolean;
}

export interface ToastMessage {
  id: number;
  kind: 'success' | 'error' | 'info';
  message: string;
}

export interface StorageState {
  records: RecordItem[];
  litSpecies: string[];
  soundEnabled: boolean;
  selectedCity: string;
  draft: Draft | null;
  /** 演示日期，'YYYY-MM-DD'；null 表示跟随本地真实日期 */
  demoDate: string | null;
}

export interface AppState {
  cityId: string;
  demoDate: string | null;
  /** 生效日期键 YYYY-MM-DD */
  dateKey: string;
  speciesId: string;
  selectedSiteId: string | null;
  records: RecordItem[];
  litSpecies: string[];
  soundEnabled: boolean;
  draft: Draft | null;
  showAllSites: boolean;
  userCoords: UserCoords | null;
  toast: ToastMessage | null;
  storageError: string | null;
}
