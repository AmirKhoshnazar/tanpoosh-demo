// ساخت خروجی کاملاً استاتیک در پوشه‌ی out/ (بدون سرور و بدون پایگاه‌داده)
// اجرا:  npm run build:static
// اگر سایت زیر مسیر زیرین منتشر می‌شود:  NEXT_PUBLIC_BASE_PATH=/repo-name npm run build:static
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nextBin = path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next');
if (!existsSync(nextBin)) {
  console.error('next پیدا نشد؛ اول npm install را اجرا کن.');
  process.exit(1);
}

const res = spawnSync(process.execPath, [nextBin, 'build'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, STATIC_EXPORT: '1' },
});
process.exit(res.status ?? 1);
