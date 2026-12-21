import type { Site, Species } from '../types';
import { CITIES } from './cities';
import { SPECIES } from './species';
import { hashString } from '../utils/hash';

/**
 * 每城 3 个「示意片区」，每个片区会为物种库生成 3 个观测点。
 * 坐标是虚构演示坐标：只参与取景与距离计算，不宣称真实物种分布。
 */
interface AreaTemplate {
  name: string;
  district: string;
  lat: number;
  lng: number;
}

const CITY_AREAS: Record<string, AreaTemplate[]> = {
  hangzhou: [
    { name: '西溪湿地', district: '西湖区', lat: 30.2686, lng: 120.0694 },
    { name: '拱宸桥运河', district: '拱墅区', lat: 30.3205, lng: 120.144 },
    { name: '宝石山', district: '西湖区', lat: 30.2584, lng: 120.1447 },
  ],
  beijing: [
    { name: '奥森南园', district: '朝阳区', lat: 40.0144, lng: 116.3907 },
    { name: '紫竹院', district: '海淀区', lat: 39.941, lng: 116.3086 },
    { name: '亮马河', district: '朝阳区', lat: 39.9496, lng: 116.474 },
  ],
  shanghai: [
    { name: '世纪公园', district: '浦东新区', lat: 31.2196, lng: 121.5521 },
    { name: '梦清园', district: '普陀区', lat: 31.245, lng: 121.4383 },
    { name: '徐汇滨江', district: '徐汇区', lat: 31.1783, lng: 121.457 },
  ],
  guangzhou: [
    { name: '珠江公园', district: '天河区', lat: 23.1204, lng: 113.334 },
    { name: '流花湖公园', district: '越秀区', lat: 23.1443, lng: 113.2547 },
    { name: '会展水道', district: '海珠区', lat: 23.103, lng: 113.37 },
  ],
  shenzhen: [
    { name: '莲花山公园', district: '福田区', lat: 22.556, lng: 114.057 },
    { name: '人才公园', district: '南山区', lat: 22.512, lng: 113.945 },
    { name: '大沙河', district: '南山区', lat: 22.581, lng: 113.957 },
  ],
};

/** 每个物种固定的坐标偏移，让切换物种时点位轻微移动 */
const SPECIES_OFFSETS: Record<string, [number, number][]> = {
  firefly: [
    [0.0012, 0.0016],
    [-0.0018, 0.0009],
    [0.0007, -0.0021],
  ],
  katydid: [
    [-0.0015, 0.0011],
    [0.0021, -0.0008],
    [-0.0006, -0.0017],
  ],
  owl: [
    [0.0018, -0.0013],
    [-0.0011, -0.0019],
    [0.0009, 0.0022],
  ],
  moth: [
    [-0.0009, -0.0014],
    [0.0014, 0.0018],
    [-0.002, 0.0006],
  ],
  frog: [
    [0.0005, 0.0012],
    [-0.0016, -0.001],
    [0.0019, 0.0015],
  ],
};

function buildSites(): Site[] {
  const sites: Site[] = [];
  CITIES.forEach((city) => {
    const areas = CITY_AREAS[city.id] ?? [];
    areas.forEach((area, areaIndex) => {
      SPECIES.forEach((species: Species) => {
        const offsets = SPECIES_OFFSETS[species.id] ?? SPECIES_OFFSETS.firefly;
        const [latOffset, lngOffset] = offsets[areaIndex % offsets.length];
        const id = `${city.id}-${species.id}-${areaIndex + 1}`;
        sites.push({
          id,
          cityId: city.id,
          speciesId: species.id,
          name: `${area.name}·${species.siteTheme}`,
          district: area.district,
          lat: Number((area.lat + latOffset).toFixed(6)),
          lng: Number((area.lng + lngOffset).toFixed(6)),
          hint: `${species.hint}（${area.name}一带）`,
          baseCount: (hashString(id) % 6) + 1,
        });
      });
    });
  });
  return sites;
}

export const SITES: Site[] = buildSites();

export function getSitesByCity(cityId: string): Site[] {
  return SITES.filter((site) => site.cityId === cityId);
}

export function getSitesBySpecies(speciesId: string): Site[] {
  return SITES.filter((site) => site.speciesId === speciesId);
}

/** 今日可点亮：当前城市 + 当日物种 */
export function getTodaySites(cityId: string, speciesId: string): Site[] {
  return SITES.filter((site) => site.cityId === cityId && site.speciesId === speciesId);
}

export function getSite(siteId: string | null): Site | null {
  if (!siteId) return null;
  return SITES.find((site) => site.id === siteId) ?? null;
}
