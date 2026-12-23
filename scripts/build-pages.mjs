// ساخت خروجی استاتیک برای GitHub Pages (پروژه‌ی https://<user>.github.io/tanpoosh-demo/)
// خروجی در docs/ قرار می‌گیرد؛ GitHub Pages روی شاخه‌ی main و پوشه‌ی /docs تنظیم می‌شود.
// اجرا:  npm run build:pages
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nextBin = path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next');
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '/tanpoosh-demo').replace(/\/+$/, '');
const outDir = path.join(root, 'out');
const docsDir = path.join(root, 'docs');

if (!existsSync(nextBin)) {
  console.error('next not found; run npm install first.');
  process.exit(1);
}

const res = spawnSync(process.execPath, [nextBin, 'build'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, STATIC_EXPORT: '1', NEXT_PUBLIC_BASE_PATH: basePath },
});
if ((res.status ?? 1) !== 0) process.exit(res.status ?? 1);

if (!existsSync(path.join(outDir, 'index.html'))) {
  console.error('static export did not produce out/index.html');
  process.exit(1);
}

rmSync(docsDir, { recursive: true, force: true });
mkdirSync(docsDir, { recursive: true });
cpSync(outDir, docsDir, { recursive: true });
writeFileSync(path.join(docsDir, '.nojekyll'), '');
console.log(`GitHub Pages bundle ready in docs/ (basePath=${basePath})`);
