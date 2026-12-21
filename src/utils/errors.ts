/** 统一错误：所有面向用户的失败都收敛到这里 */
export type AppErrorCode =
  | 'GEO_DENIED'
  | 'GEO_TIMEOUT'
  | 'GEO_UNAVAILABLE'
  | 'GEO_UNSUPPORTED'
  | 'OUT_OF_RADIUS'
  | 'ALREADY_LIT'
  | 'CONTENT_EMPTY'
  | 'CONTENT_SHORT'
  | 'CONTENT_LONG'
  | 'STORAGE_FAILED'
  | 'SOUND_FAILED';

const MESSAGES: Record<AppErrorCode, string> = {
  GEO_DENIED: '定位权限被拒绝。你可以重试授权，或使用「模拟到达此处」继续演示。',
  GEO_TIMEOUT: '定位超时，可能处于室内或信号较弱。可以重试，或直接模拟到达。',
  GEO_UNAVAILABLE: '当前设备无法获取位置。请改用「模拟到达此处」。',
  GEO_UNSUPPORTED: '当前浏览器不支持定位。请改用「模拟到达此处」。',
  OUT_OF_RADIUS: '当前位置超出 300 米点亮范围。',
  ALREADY_LIT: '今晚你已经点亮过这个物种，同一设备每晚仅可点亮一次。',
  CONTENT_EMPTY: '请先写下一句话。',
  CONTENT_SHORT: '至少写 2 个字，让这条记录有内容。',
  CONTENT_LONG: '最多 60 个字，请精简一下。',
  STORAGE_FAILED: '本地存储写入失败，本次记录只保留在当前页面。',
  SOUND_FAILED: '示例音效播放失败，不影响点亮记录。',
};

export class AppError extends Error {
  readonly code: AppErrorCode;

  constructor(code: AppErrorCode) {
    super(MESSAGES[code]);
    this.name = 'AppError';
    this.code = code;
  }
}

export function errorMessage(code: AppErrorCode): string {
  return MESSAGES[code];
}

export function toAppErrorMessage(error: unknown): string {
  if (error instanceof AppError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return '发生未知错误，请稍后重试。';
}

/** 一句话内容校验：2–60 字（去除首尾空白后按字符计） */
export function validateRecordContent(raw: string): { ok: true; value: string } | { ok: false; error: AppErrorCode } {
  const value = raw.trim();
  if (value.length === 0) return { ok: false, error: 'CONTENT_EMPTY' };
  if (value.length < 2) return { ok: false, error: 'CONTENT_SHORT' };
  if (value.length > 60) return { ok: false, error: 'CONTENT_LONG' };
  return { ok: true, value };
}
