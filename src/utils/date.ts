/** 日期相关纯函数：当日物种由本地日期唯一确定 */

const pad2 = (value: number) => String(value).padStart(2, '0');

/** 本地日期键 YYYY-MM-DD */
export function toDateKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** 距离 1970-01-01 的天数，作为「每日一种」的序号来源 */
export function dayNumber(dateKey: string): number {
  const [year, month, day] = dateKey.split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

/** 当日物种在物种库中的下标（同一本地日期恒定为同一个） */
export function speciesIndexForDate(dateKey: string, poolSize: number): number {
  return ((dayNumber(dateKey) % poolSize) + poolSize) % poolSize;
}

export function formatDateCN(dateKey: string): string {
  const [year, month, day] = dateKey.split('-');
  return `${year} 年 ${Number(month)} 月 ${Number(day)} 日`;
}

export function fromIsoDate(value: string): Date | null {
  const parsed = new Date(`${value}T12:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** 相对时间：刚刚 / n 分钟前 / n 小时前 / 昨天 / n 天前 / 月日 */
export function relativeTime(iso: string, now: number = Date.now()): string {
  const timestamp = new Date(iso).getTime();
  if (Number.isNaN(timestamp)) return '时间未知';
  const diffMinutes = Math.max(0, Math.floor((now - timestamp) / 60_000));
  if (diffMinutes < 1) return '刚刚';
  if (diffMinutes < 60) return `${diffMinutes} 分钟前`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} 小时前`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return '昨天';
  if (diffDays < 7) return `${diffDays} 天前`;
  const date = new Date(timestamp);
  return `${date.getMonth() + 1} 月 ${date.getDate()} 日`;
}

export function minutesAgoIso(minutes: number, now: number = Date.now()): string {
  return new Date(now - minutes * 60_000).toISOString();
}

/** 演示日期偏移：用于「演示日期切换」时保持星期与季节的合理性 */
export function shiftDateKey(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}
