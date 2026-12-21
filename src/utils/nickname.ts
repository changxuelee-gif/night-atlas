import { hashString } from './hash';

/** 匿名昵称：不含设备标识、不含用户输入 */
const PREFIXES = ['夜行', '夜航', '月光', '晚风', '流萤', '树影', '星屑', '夜鸦'] as const;
const NOUNS = ['萤火', '微光', '虫鸣', '夜色', '小径', '浅塘', '灯火', '叶影'] as const;

export function generateAnonymousName(seed: string): string {
  const prefix = PREFIXES[hashString(`${seed}:prefix`) % PREFIXES.length];
  const noun = NOUNS[hashString(`${seed}:noun`) % NOUNS.length];
  const digits = String((hashString(`${seed}:digits`) % 9000) + 1000);
  return `${prefix}${noun}·${digits}`;
}
