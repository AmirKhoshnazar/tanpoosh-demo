import type { NextConfig } from 'next';

// برای خروجی کاملاً استاتیک (GitHub Pages یا هر هاست فایل ثابت):
//   STATIC_EXPORT=1 npm run build   →  پوشه‌ی out/
// اگر سایت زیر مسیر زیرین منتشر می‌شود (مثل /tanpoosh-demo)، NEXT_PUBLIC_BASE_PATH را همان مسیر بگذارید.
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').trim().replace(/\/+$/, '');
const isStaticExport = process.env.STATIC_EXPORT === '1';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  outputFileTracingRoot: process.cwd(),
  ...(isStaticExport
    ? {
        output: 'export' as const,
        trailingSlash: true,
        basePath: basePath || undefined,
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
