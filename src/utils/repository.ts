import type { RecordItem } from '../types';

/**
 * 预留的公开记录仓储接口：本原型只用浏览器本地数据实现，
 * 后续接入后端时保持组件层调用方式不变。
 */
export interface RecordRepository {
  listBySite(siteId: string): Promise<RecordItem[]>;
  listByCity(cityId: string): Promise<RecordItem[]>;
  create(input: {
    siteId: string;
    content: string;
    anonymousName: string;
    distanceMeters: number;
  }): Promise<RecordItem>;
}
