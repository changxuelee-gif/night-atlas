/** 32 位 FNV-1a，用于示例数据的确定性生成（同一输入永远得到同一结果） */
export function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function pickByHash<T>(list: readonly T[], seed: string): T {
  return list[hashString(seed) % list.length];
}
