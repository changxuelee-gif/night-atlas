import type { City } from '../types';

/**
 * 五城示意中心。坐标仅用于地图取景与距离计算，
 * 不声明真实物种分布；观测点由 areas 模板在 sites.ts 中生成。
 */
export const CITIES: City[] = [
  { id: 'hangzhou', name: '杭州', center: [30.2741, 120.1551], zoom: 13 },
  { id: 'beijing', name: '北京', center: [39.9042, 116.4074], zoom: 12 },
  { id: 'shanghai', name: '上海', center: [31.2304, 121.4737], zoom: 12 },
  { id: 'guangzhou', name: '广州', center: [23.1291, 113.2644], zoom: 12 },
  { id: 'shenzhen', name: '深圳', center: [22.5431, 114.0579], zoom: 12 },
];

export const DEFAULT_CITY_ID = 'hangzhou';

export function getCity(cityId: string): City {
  return CITIES.find((city) => city.id === cityId) ?? CITIES[0];
}
