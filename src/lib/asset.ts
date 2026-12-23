/**
 * پیشوند مسیر دارایی‌ها برای انتشار استاتیک زیر مسیر زیرین (مثل GitHub Pages).
 * وقتی NEXT_PUBLIC_BASE_PATH خالی باشد، همان مسیر ریشه برگردانده می‌شود.
 * این تابع idempotent است؛ مسیری که از قبل پیشوند دارد دوباره پیشوند نمی‌گیرد.
 */
const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').trim().replace(/\/+$/, '');

export function asset(path: string): string {
  if (!BASE_PATH || !path.startsWith('/')) return path;
  if (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`)) return path;
  return `${BASE_PATH}${path}`;
}
