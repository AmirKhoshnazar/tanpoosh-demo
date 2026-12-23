import NextImage, { type ImageProps } from 'next/image';
import { asset } from '@/lib/asset';

/**
 * پوشش نازک روی next/image: مسیر عکس‌های محلی را با basePath هماهنگ می‌کند
 * (در خروجی استاتیک زیر مسیر مثل GitHub Pages، src رشته‌ای خودکار پیشوند نمی‌گیرد).
 */
export default function Image({ src, ...props }: ImageProps) {
  const resolved = typeof src === 'string' && src.startsWith('/') ? asset(src) : src;
  return <NextImage src={resolved} {...props} />;
}
