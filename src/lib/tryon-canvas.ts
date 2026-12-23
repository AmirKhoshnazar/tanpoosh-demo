/**
 * شبیه‌ساز نمایشی اتاق پرو: عکس کاربر را روی canvas می‌کشد و «عکس واقعی لباس»
 * (برش شفاف محصول با رنگ انتخاب‌شده) را با سایه، لبه‌ی نرم و جای قابل‌تنظیم
 * روی آن می‌نشاند؛ سپس برچسب «نتیجه نمایشی» و یادآوری «شبیه‌سازی استایل، نه
 * تضمین اندازه» را حک می‌کند. هیچ پردازش واقعی هوش مصنوعی یا ارسال شبکه‌ای در
 * کار نیست؛ همه‌چیز داخل مرورگر انجام می‌شود.
 */

import { asset } from '@/lib/asset';

export const TRYON_W = 900;
export const TRYON_H = 1125;

export interface TryOnPlacement {
  /** مرکز لباس روی بوم، نرمال‌شده بین ۰ و ۱ */
  x: number;
  y: number;
  /** ضریب اندازه نسبت به اندازه‌ی پیش‌فرض */
  scale: number;
}

export interface TryOnRenderInput {
  photo: CanvasImageSource & { width: number; height: number };
  kind: 'top' | 'bottom';
  garmentSlug: string;
  colorHex: string;
  colorIndex?: number;
  productNameFa: string;
  colorName: string;
  pattern?: 'jersey' | 'weave' | 'knit' | 'denim' | 'smooth';
  placement?: TryOnPlacement;
}

const DEFAULT_CENTER_Y_TOP: Record<string, number> = {
  'short-trench-coat': 0.49,
  'oversized-hoodie': 0.47,
  'wool-blazer': 0.45,
  turtleneck: 0.46,
};

export function defaultTryOnPlacement(kind: 'top' | 'bottom', slug: string): TryOnPlacement {
  if (kind === 'bottom') {
    return { x: 0.5, y: slug === 'straight-jeans' ? 0.68 : 0.69, scale: 1 };
  }
  return { x: 0.5, y: DEFAULT_CENTER_Y_TOP[slug] ?? 0.45, scale: 1 };
}

export function clampPlacement(p: TryOnPlacement): TryOnPlacement {
  return {
    x: Math.min(0.95, Math.max(0.05, p.x)),
    y: Math.min(0.95, Math.max(0.05, p.y)),
    scale: Math.min(1.8, Math.max(0.5, p.scale)),
  };
}

function cutoutUrl(slug: string, colorIndex: number): string {
  return asset(`/images/cutouts/${slug}-${Math.max(0, colorIndex)}.webp`);
}

/** بارگذاری (و کش‌کردن) تصویر برش‌خورده‌ی لباس با رنگ انتخاب‌شده. */
const cutoutCache = new Map<string, Promise<HTMLImageElement>>();
function loadCutout(slug: string, colorIndex: number): Promise<HTMLImageElement> {
  const url = cutoutUrl(slug, colorIndex);
  const cached = cutoutCache.get(url);
  if (cached) return cached;
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`cutout-load-failed:${url}`));
    img.src = url;
  });
  cutoutCache.set(url, promise);
  return promise;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** اندازه و جای پیش‌فرض لباس روی بوم ۴:۵ بر اساس نوع لباس و ابعاد برش محصول. */
function fitGarmentBox(
  kind: 'top' | 'bottom',
  slug: string,
  imgW: number,
  imgH: number,
  placement: TryOnPlacement,
): Box {
  const aspect = imgW / Math.max(1, imgH);
  let maxW: number;
  let maxH: number;
  if (kind === 'bottom') {
    maxW = 0.46 * TRYON_W;
    maxH = (slug === 'straight-jeans' ? 0.46 : 0.5) * TRYON_H;
  } else if (slug === 'short-trench-coat') {
    maxW = 0.44 * TRYON_W;
    maxH = 0.68 * TRYON_H;
  } else if (slug === 'oversized-hoodie') {
    maxW = 0.5 * TRYON_W;
    maxH = 0.56 * TRYON_H;
  } else if (slug === 'wool-blazer') {
    maxW = 0.52 * TRYON_W;
    maxH = 0.6 * TRYON_H;
  } else if (aspect > 1.05) {
    // پیراهن‌های تخت‌پهن‌شده با آستین باز
    maxW = 0.6 * TRYON_W;
    maxH = 0.46 * TRYON_H;
  } else {
    maxW = 0.52 * TRYON_W;
    maxH = 0.56 * TRYON_H;
  }
  let w = maxW;
  let h = w / aspect;
  if (h > maxH) {
    h = maxH;
    w = h * aspect;
  }
  w *= placement.scale;
  h *= placement.scale;
  return {
    x: placement.x * TRYON_W - w / 2,
    y: placement.y * TRYON_H - h / 2,
    w,
    h,
  };
}

/** سیلوئت تیره از دل برش شفاف می‌سازد تا سایه‌ی نرم زیر لباس بیفتد. */
function silhouetteOf(img: HTMLImageElement): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth || img.width;
  c.height = img.naturalHeight || img.height;
  const cx = c.getContext('2d');
  if (cx) {
    cx.drawImage(img, 0, 0, c.width, c.height);
    cx.globalCompositeOperation = 'source-in';
    cx.fillStyle = '#0d0a07';
    cx.fillRect(0, 0, c.width, c.height);
  }
  return c;
}

export async function renderMockTryOn(input: TryOnRenderInput): Promise<string> {
  const W = TRYON_W;
  const H = TRYON_H;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas-2d-unavailable');

  try {
    await document.fonts.ready;
  } catch {
    /* ignore */
  }

  const placement = clampPlacement(
    input.placement ?? defaultTryOnPlacement(input.kind, input.garmentSlug),
  );

  // ۱) عکس کاربر با برش cover
  const src = input.photo;
  const sw = src.width || W;
  const sh = src.height || H;
  const scale = Math.max(W / sw, H / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  ctx.drawImage(src, (W - dw) / 2, (H - dh) / 2, dw, dh);

  // ۲) لایه‌ی گرم‌کننده‌ی رنگ برای هماهنگی با فضای استودیو
  ctx.fillStyle = 'rgba(23, 18, 12, 0.08)';
  ctx.fillRect(0, 0, W, H);

  // ۳) عکس واقعی لباس (برش شفاف با رنگ انتخاب‌شده) + سایه‌ی نرم
  let cutout: HTMLImageElement | null = null;
  try {
    cutout = await loadCutout(input.garmentSlug, input.colorIndex ?? 0);
  } catch {
    try {
      cutout = await loadCutout(input.garmentSlug, 0);
    } catch {
      cutout = null;
    }
  }

  if (cutout) {
    const box = fitGarmentBox(input.kind, input.garmentSlug, cutout.naturalWidth, cutout.naturalHeight, placement);
    const silhouette = silhouetteOf(cutout);

    // سایه‌ی پهن و نرم زیر لباس
    ctx.save();
    const blur = Math.max(8, box.w * 0.035);
    ctx.filter = `blur(${blur}px)`;
    ctx.globalAlpha = 0.42;
    ctx.drawImage(silhouette, box.x + box.w * 0.015, box.y + box.h * 0.035, box.w, box.h);
    ctx.filter = `blur(${Math.max(4, blur * 0.45)}px)`;
    ctx.globalAlpha = 0.28;
    ctx.drawImage(silhouette, box.x, box.y + box.h * 0.018, box.w, box.h);
    ctx.restore();

    // خود لباس؛ کمی نرم‌تر و هم‌رنگ‌تر با نور عکس
    ctx.save();
    ctx.globalAlpha = 0.985;
    if ('filter' in ctx) ctx.filter = 'saturate(0.97) contrast(1.015)';
    ctx.drawImage(cutout, box.x, box.y, box.w, box.h);
    ctx.restore();
  }

  // ۴) وینیت ملایم
  const vignette = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.25, W / 2, H / 2, H * 0.75);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(15,10,5,0.34)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);

  // ۵) نوار بالا: برچسب نمایشی (عرض قرص بر اساس اندازه‌ی متن محاسبه می‌شود تا متن بیرون نزند)
  ctx.save();
  const badgeText = 'اتاق پرو نمایشی · نتیجه شبیه‌سازی‌شده';
  ctx.font = '700 25px Vazirmatn, Tahoma, sans-serif';
  const badgeTextW = ctx.measureText(badgeText).width;
  const badgePadX = 22;
  const badgeDotSpace = 28;
  const badgeW = Math.min(W - 68, badgeTextW + badgePadX * 2 + badgeDotSpace);
  const badgeX = W - 34 - badgeW;
  const badgeH = 56;
  const badgeY = 34;
  roundRect(ctx, badgeX, badgeY, badgeW, badgeH, badgeH / 2);
  ctx.fillStyle = 'rgba(244, 239, 230, 0.92)';
  ctx.fill();
  ctx.fillStyle = '#B4472A';
  ctx.beginPath();
  ctx.arc(badgeX + badgePadX + 9, badgeY + badgeH / 2, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#171512';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, badgeX + badgeW - badgePadX, badgeY + badgeH / 2 + 1, badgeW - badgePadX * 2 - badgeDotSpace);
  ctx.restore();

  // ۶) واترمارک مورب تکراری
  ctx.save();
  ctx.translate(W / 2, H * 0.56);
  ctx.rotate(-Math.PI / 7);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 82px Estedad, Vazirmatn, Tahoma, sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.strokeStyle = 'rgba(23, 21, 18, 0.26)';
  ctx.lineWidth = 2;
  for (const [dx, dy] of [
    [0, 0],
    [0, -260],
    [0, 260],
  ] as const) {
    ctx.strokeText('نتیجه نمایشی', dx, dy);
    ctx.fillText('نتیجه نمایشی', dx, dy);
  }
  ctx.restore();

  // ۷) نوار پایین: نام محصول + سلب مسئولیت
  ctx.save();
  const grad = ctx.createLinearGradient(0, H - 250, 0, H);
  grad.addColorStop(0, 'rgba(23, 18, 12, 0)');
  grad.addColorStop(0.55, 'rgba(23, 18, 12, 0.72)');
  grad.addColorStop(1, 'rgba(23, 18, 12, 0.92)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, H - 250, W, 250);

  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#F4EFE6';
  ctx.font = '800 36px Vazirmatn, Tahoma, sans-serif';
  ctx.fillText(input.productNameFa, W - 44, H - 128);
  ctx.fillStyle = 'rgba(244, 239, 230, 0.8)';
  ctx.font = '500 25px Vazirmatn, Tahoma, sans-serif';
  ctx.fillText(`رنگ: ${input.colorName} · خروجی شبیه‌سازی‌شده`, W - 44, H - 86);

  roundRect(ctx, 44, H - 70, W - 88, 46, 14);
  ctx.fillStyle = 'rgba(180, 71, 42, 0.92)';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '700 24px Vazirmatn, Tahoma, sans-serif';
  ctx.fillText('این تصویر شبیه‌سازی استایل است؛ نه تضمین اندازه', W / 2, H - 39);
  ctx.restore();

  return canvas.toDataURL('image/jpeg', 0.9);
}

/** خواندن فایل عکس به‌صورت تصویر قابل کشیدن روی canvas (فقط در مرورگر). */
export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve(img);
      // آدرس شیء پس از بارگذاری آزاد می‌شود؛ خود تصویر در حافظه می‌ماند.
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('image-load-failed'));
    };
    img.src = url;
  });
}
