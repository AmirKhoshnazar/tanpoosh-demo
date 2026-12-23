'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from '@/components/app-image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Image as ImageIcon,
  Info,
  Loader2,
  Lock,
  RefreshCw,
  RotateCcw,
  ScanFace,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Wallet,
  Wand2,
} from 'lucide-react';
import {
  TRYON_FREE_ATTEMPTS,
  TRYON_PRICE_TOMAN,
  colorSupportsTryOn,
  getProduct,
  productImage,
  tryOnProducts,
  type Product,
} from '@/lib/catalog';
import { formatJalaliDateTime, formatToman, toFa } from '@/lib/format';
import { useStore } from '@/lib/store';
import { clampPlacement, defaultTryOnPlacement, loadImageFromFile, renderMockTryOn, type TryOnPlacement } from '@/lib/tryon-canvas';
import { asset } from '@/lib/asset';
import { PageLoader } from '@/components/site-shell';

type Phase = 'idle' | 'ready' | 'processing' | 'done';

const PROCESS_STEPS = [
  'بررسی عکس در مرورگر خودت…',
  'جداکردن لباس و رنگ انتخاب‌شده…',
  'شبیه‌سازی استایل روی تن…',
  'حک برچسب «نتیجه نمایشی» و ذخیره‌ی موقت…',
];

const REPORT_REASONS = [
  'نتیجه با عکس هم‌خوانی ندارد',
  'لباس روی عکس درست قرار نگرفته',
  'کیفیت خروجی پایین است',
  'مشکل دیگری دارم',
];

const MAX_FILE_MB = 15;

interface PhotoInfo {
  name: string;
  width: number;
  height: number;
  sizeKb: number;
}

function TryOnInner() {
  const sp = useSearchParams();
  const {
    hydrated,
    user,
    walletToman,
    freeTryOnsUsed,
    tryOnJobs,
    startTryOn,
    refundTryOn,
    toast,
  } = useStore();

  const products = useMemo(() => tryOnProducts(), []);

  const initial = useMemo(() => {
    const productParam = sp.get('product');
    const colorParam = sp.get('color');
    const p = productParam ? products.find((x) => x.slug === productParam) : undefined;
    const product = p ?? products.find((x) => x.slug === 'oversized-hoodie') ?? products[0];
    let color = product.colors.find((c) => colorSupportsTryOn(product, c.name))?.name ?? '';
    if (colorParam && product.colors.some((c) => c.name === colorParam && colorSupportsTryOn(product, c.name))) {
      color = colorParam;
    }
    return { productSlug: product.slug, colorName: color };
  }, [sp, products]);

  const [productSlug, setProductSlug] = useState(initial.productSlug);
  const [colorName, setColorName] = useState(initial.colorName);
  const [consent, setConsent] = useState(false);

  const [photoInfo, setPhotoInfo] = useState<PhotoInfo | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const photoImgRef = useRef<HTMLImageElement | null>(null);
  const photoUrlRef = useRef<string | null>(null);

  const [phase, setPhase] = useState<Phase>('idle');
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);

  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultJobId, setResultJobId] = useState<string | null>(null);
  const [resultMeta, setResultMeta] = useState<{ productSlug: string; colorName: string; chargedToman: number } | null>(null);
  const [placement, setPlacement] = useState<TryOnPlacement>({ x: 0.5, y: 0.45, scale: 1 });

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reportNote, setReportNote] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const timersRef = useRef<number[]>([]);
  const renderedPlacementRef = useRef('');
  const liveSeqRef = useRef(0);
  const dragRef = useRef<{ px: number; py: number; x: number; y: number; scale: number } | null>(null);

  const product = getProduct(productSlug) ?? products[0];
  const color = product.colors.find((c) => c.name === colorName) ?? product.colors.find((c) => colorSupportsTryOn(product, c.name)) ?? product.colors[0];

  const tryOnKind = product.kind === 'trousers' || product.kind === 'jeans' ? ('bottom' as const) : ('top' as const);

  // ?? ??????? ?????? ??? ??????? ???? ??? ??? ????? ??????
  useEffect(() => {
    setPlacement(defaultTryOnPlacement(tryOnKind, product.slug));
    renderedPlacementRef.current = '';
  }, [product.slug, tryOnKind]);

  const usedFree = Math.min(freeTryOnsUsed, TRYON_FREE_ATTEMPTS);
  const remainingFree = Math.max(0, TRYON_FREE_ATTEMPTS - usedFree);
  const nextIsFree = remainingFree > 0;
  const nextPrice = nextIsFree ? 0 : TRYON_PRICE_TOMAN;
  const walletEnough = walletToman >= nextPrice;
  const latestJob = resultJobId ? tryOnJobs.find((j) => j.id === resultJobId) : undefined;
  const resultRefunded = latestJob?.status === 'refunded';

  // پاک‌کردن تایمرها و آدرس شیء در زمان خروج
  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    };
  }, []);

  const selectProduct = (slug: string) => {
    const p = getProduct(slug);
    if (!p) return;
    setProductSlug(slug);
    const firstSupported = p.colors.find((c) => colorSupportsTryOn(p, c.name));
    setColorName(firstSupported?.name ?? p.colors[0].name);
    if (phase === 'ready' || phase === 'done') {
      // نتیجه‌ی قبلی مربوط به لباس دیگری است
      setPhase(photoUrl ? 'ready' : 'idle');
      setResultUrl(null);
      setResultJobId(null);
      setResultMeta(null);
      setReportOpen(false);
    }
  };

  const selectColor = (name: string) => {
    setColorName(name);
    if (phase === 'done') {
      setPhase(photoUrl ? 'ready' : 'idle');
      setResultUrl(null);
      setResultJobId(null);
      setResultMeta(null);
      setReportOpen(false);
    }
  };

  const clearPhoto = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    if (photoUrlRef.current) {
      URL.revokeObjectURL(photoUrlRef.current);
      photoUrlRef.current = null;
    }
    photoImgRef.current = null;
    setPhotoUrl(null);
    setPhotoInfo(null);
    setPhase('idle');
    setResultUrl(null);
    setResultJobId(null);
    setResultMeta(null);
    setReportOpen(false);
    setError(null);
    setStepIndex(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onPickFile = async (file: File | null | undefined) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError({ message: 'فقط فایل تصویری (JPG، PNG یا WebP) قابل استفاده است.' });
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setError({ message: `حجم عکس نباید بیشتر از ${toFa(MAX_FILE_MB)} مگابایت باشد.` });
      return;
    }
    try {
      const img = await loadImageFromFile(file);
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
      photoImgRef.current = img;
      const url = URL.createObjectURL(file);
      photoUrlRef.current = url;
      setPhotoUrl(url);
      setPhotoInfo({
        name: file.name,
        width: img.naturalWidth,
        height: img.naturalHeight,
        sizeKb: Math.round(file.size / 1024),
      });
      setPhase('ready');
      setResultUrl(null);
      setResultJobId(null);
      setResultMeta(null);
      setReportOpen(false);
      setError(null);
    } catch {
      setError({ message: 'خواندن این عکس ممکن نشد. یک عکس JPG یا PNG دیگر امتحان کن.' });
    }
  };

  const resetResultOnly = () => {
    setPhase(photoUrl ? 'ready' : 'idle');
    setResultUrl(null);
    setResultJobId(null);
    setResultMeta(null);
    setReportOpen(false);
    setError(null);
  };

  const generate = useCallback(() => {
    if (!hydrated) return;
    setError(null);
    if (!consent) {
      setError({ message: 'برای ادامه باید رضایت‌نامه‌ی استفاده از عکس را تأیید کنی.' });
      return;
    }
    if (!photoImgRef.current || !photoUrl) {
      setError({ message: 'اول یک عکس از خودت انتخاب کن.' });
      return;
    }
    if (phase === 'processing') return;

    const res = startTryOn(product.slug, color.name);
    if (!res.ok) {
      setError({ message: res.error, code: res.code });
      toast(res.error, 'error');
      return;
    }
    const { job, chargedToman } = res.data!;

    setPhase('processing');
    setStepIndex(0);
    setResultUrl(null);
    setResultJobId(null);
    setResultMeta(null);
    setReportOpen(false);

    const stepMs = 620;
    PROCESS_STEPS.forEach((_, i) => {
      if (i === 0) return;
      const t = window.setTimeout(() => setStepIndex(i), i * stepMs);
      timersRef.current.push(t);
    });

    const totalMs = PROCESS_STEPS.length * stepMs + 120;
    const finishTimer = window.setTimeout(async () => {
      try {
        const img = photoImgRef.current;
        if (!img) throw new Error('no-photo');
        const dataUrl = await renderMockTryOn({
          photo: img,
          kind: tryOnKind,
          garmentSlug: product.slug,
          colorHex: color.hex,
          colorIndex: product.colors.findIndex((c) => c.name === color.name),
          productNameFa: product.nameFa,
          colorName: color.name,
          pattern: product.pattern,
          placement,
        });
        renderedPlacementRef.current = JSON.stringify(placement);
        setResultUrl(dataUrl);
        setResultJobId(job.id);
        setResultMeta({ productSlug: product.slug, colorName: color.name, chargedToman });
        setPhase('done');
        if (chargedToman > 0) {
          toast(`${formatToman(chargedToman)} بابت پرو مجازی از کیف پول نمایشی کسر شد.`, 'info');
        } else {
          toast('پرو نمایشی رایگان ثبت شد.', 'success');
        }
      } catch {
        setPhase('ready');
        const refund = refundTryOn(job.id, 'خطای فنی در تولید خروجی نمایشی');
        if (refund.ok) {
          toast('تولید خروجی ناموفق بود؛ مبلغ پرو به کیف پول برگشت.', 'error');
        } else {
          toast('تولید خروجی ناموفق بود. دوباره امتحان کن.', 'error');
        }
      }
    }, totalMs);
    timersRef.current.push(finishTimer);
  }, [color, consent, hydrated, phase, photoUrl, placement, product, refundTryOn, startTryOn, toast, tryOnKind]);

  // When the placement or size changes after the result is shown, re-composite locally (no new job, no charge).
  useEffect(() => {
    if (phase !== 'done' || !resultJobId) return;
    const key = JSON.stringify(placement);
    if (key === renderedPlacementRef.current) return;
    const img = photoImgRef.current;
    if (!img) return;
    const seq = ++liveSeqRef.current;
    const timer = window.setTimeout(async () => {
      try {
        const dataUrl = await renderMockTryOn({
          photo: img,
          kind: tryOnKind,
          garmentSlug: product.slug,
          colorHex: color.hex,
          colorIndex: product.colors.findIndex((c) => c.name === color.name),
          productNameFa: product.nameFa,
          colorName: color.name,
          pattern: product.pattern,
          placement,
        });
        if (seq === liveSeqRef.current) {
          renderedPlacementRef.current = key;
          setResultUrl(dataUrl);
        }
      } catch {
        /* If the live re-composite fails, keep the previous result. */
      }
    }, 50);
    return () => window.clearTimeout(timer);
  }, [color, phase, placement, product, resultJobId, tryOnKind]);

  const onResultPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'done' || !resultUrl) return;
    dragRef.current = { px: e.clientX, py: e.clientY, x: placement.x, y: placement.y, scale: placement.scale };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onResultPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    const next = clampPlacement({
      x: drag.x + (e.clientX - drag.px) / rect.width,
      y: drag.y + (e.clientY - drag.py) / rect.height,
      scale: drag.scale,
    });
    setPlacement(next);
  };

  const endResultDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  const submitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resultJobId) return;
    const reason = reportNote.trim() ? `${reportReason} — ${reportNote.trim()}` : reportReason;
    const res = refundTryOn(resultJobId, reason);
    if (!res.ok) {
      toast(res.error, 'error');
      return;
    }
    const amount = res.data?.refundedToman ?? 0;
    if (amount > 0) {
      toast(`${formatToman(amount)} به کیف پول نمایشی برگشت.`, 'success');
    } else {
      toast('این پرو رایگان بود؛ سهمیه‌ی پرو رایگانت برگشت.', 'success');
    }
    setReportOpen(false);
    setReportNote('');
  };

  if (!hydrated) return <PageLoader label="در حال آماده‌سازی اتاق پرو…" />;

  const busy = phase === 'processing';
  const canGenerateBase = Boolean(consent && photoUrl && product && color && phase !== 'processing');
  const blockedReason = !consent
    ? 'تأیید رضایت‌نامه لازم است.'
    : !photoUrl
      ? 'اول عکس را انتخاب کن.'
      : !nextIsFree && !user
        ? 'برای پروهای پولی باید وارد حساب شوی.'
        : !nextIsFree && !walletEnough
          ? 'موجودی کیف پول نمایشی کافی نیست.'
          : null;

  return (
    <div className="pb-6">
      {/* ---------------------------------- Header --------------------------------- */}
      <section className="relative overflow-hidden border-b border-line bg-ink text-paper">
        <Image
          src={asset('/images/editorial/hero.jpg')}
          alt=""
          aria-hidden
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_28%] opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-ink/95 via-ink/80 to-ink/55" />
        <div className="container-page relative py-10 sm:py-14">
          <nav className="flex items-center gap-1.5 text-xs text-paper/60" aria-label="مسیر صفحه">
            <Link href="/" className="hover:text-paper">خانه</Link>
            <span>/</span>
            <span className="text-paper/85">اتاق پرو خصوصی</span>
          </nav>
          <div className="mt-5 grid items-end gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <p className="eyebrow !text-accent-soft">اتاق پرو خصوصی · نمایشی</p>
              <h1 className="section-title mt-3 !text-paper">قبل از خرید ببین چطور می‌ایستد.</h1>
              <p className="mt-4 max-w-2xl text-sm leading-8 text-paper/75 sm:text-[15px]">
                عکست را انتخاب کن، لباس و رنگش را بردار و نتیجه‌ی شبیه‌سازی‌شده را ببین. در این دمو عکس از مرورگر خودت خارج
                نمی‌شود؛ خروجی با برچسب «نتیجه نمایشی» ساخته می‌شود و شبیه‌سازی واقعی هوش مصنوعی نیست.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-paper/12 bg-paper/[0.07] p-4 backdrop-blur">
                <p className="flex items-center gap-1.5 text-[11px] text-paper/60">
                  <Sparkles className="h-3.5 w-3.5 text-accent-soft" /> اعتبار پرو
                </p>
                <p className="mt-1.5 text-xl font-black text-paper">
                  {nextIsFree ? `${toFa(remainingFree)} پرو رایگان` : formatToman(TRYON_PRICE_TOMAN)}
                </p>
                <p className="mt-1 text-[11px] leading-5 text-paper/55">
                  {nextIsFree ? `از ${toFa(TRYON_FREE_ATTEMPTS)} پروی رایگان` : 'برای هر پرو، از کیف پول'}
                </p>
              </div>
              <div className="rounded-2xl border border-paper/12 bg-paper/[0.07] p-4 backdrop-blur">
                <p className="flex items-center gap-1.5 text-[11px] text-paper/60">
                  <Wallet className="h-3.5 w-3.5 text-accent-soft" /> کیف پول نمایشی
                </p>
                <p className="mt-1.5 text-xl font-black text-paper">{formatToman(walletToman)}</p>
                <p className="mt-1 text-[11px] leading-5 text-paper/55">
                  <Link href="/account/wallet" className="underline decoration-paper/30 underline-offset-4 hover:text-paper">
                    مدیریت کیف پول
                  </Link>
                </p>
              </div>
              <div className="col-span-2 flex items-center gap-2 rounded-2xl border border-paper/10 bg-paper/[0.04] px-4 py-2.5 text-[11px] leading-5 text-paper/65">
                <ShieldCheck className="h-4 w-4 shrink-0 text-accent-soft" />
                عکس‌ها فقط در حافظه‌ی مرورگر پردازش می‌شوند و ذخیره یا ارسال نمی‌شوند.
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page pt-8">
        <div className="grid items-start gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          {/* -------------------------------- کنترل‌ها -------------------------------- */}
          <div className="space-y-5">
            {/* گام ۱: لباس */}
            <section className="card p-5 sm:p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-xs font-black text-paper">۱</span>
                <h2 className="text-base font-extrabold sm:text-lg">لباس را انتخاب کن</h2>
                <span className="mr-auto text-[11px] text-muted">{toFa(products.length)} لباس قابل پرو</span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                {products.map((p) => {
                  const active = p.slug === product.slug;
                  return (
                    <button
                      key={p.slug}
                      type="button"
                      disabled={busy}
                      onClick={() => selectProduct(p.slug)}
                      aria-pressed={active}
                      title={p.nameFa}
                      className={`group relative overflow-hidden rounded-2xl border-2 p-1.5 text-right transition-all disabled:opacity-60 ${
                        active ? 'border-ink bg-paper shadow-soft' : 'border-transparent bg-paper/60 hover:border-line'
                      }`}
                    >
                      <span className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-sand">
                        <Image src={productImage(p, 0)} alt={p.nameFa} fill sizes="120px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                        {active && (
                          <span className="absolute left-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-paper">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </span>
                      <span className={`mt-1.5 block truncate px-0.5 text-[11px] font-bold ${active ? 'text-ink' : 'text-ink-soft'}`}>
                        {p.nameFa}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-start justify-between gap-3 rounded-2xl bg-paper px-4 py-3 ring-1 ring-line">
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-ink">{product.nameFa}</p>
                  <p className="mt-0.5 text-xs text-muted">{product.category} · {product.fabric}</p>
                </div>
                <Link href={`/product/${product.slug}`} className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-accent hover:text-accent-dark">
                  صفحه‌ی محصول
                  <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>

            {/* گام ۲: رنگ */}
            <section className="card p-5 sm:p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-xs font-black text-paper">۲</span>
                <h2 className="text-base font-extrabold sm:text-lg">رنگ را انتخاب کن</h2>
              </div>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {product.colors.map((c) => {
                  const supported = colorSupportsTryOn(product, c.name);
                  const active = c.name === color.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      disabled={!supported || busy}
                      onClick={() => selectColor(c.name)}
                      aria-pressed={active}
                      title={supported ? c.name : `${c.name} — این رنگ پرو مجازی ندارد`}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition-all disabled:cursor-not-allowed disabled:opacity-45 ${
                        active ? 'border-ink bg-ink text-paper shadow-soft' : 'border-line bg-surface text-ink-soft hover:bg-white'
                      }`}
                    >
                      <span
                        className={`h-5 w-5 rounded-full ring-1 ${active ? 'ring-paper/40' : 'ring-ink/15'}`}
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                      {!supported && <span className="text-[10px] font-medium">(بدون پرو)</span>}
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-[11px] leading-6 text-muted">
                فقط رنگ‌هایی که در اتاق پرو پشتیبانی می‌شوند فعال‌اند؛ رنگ‌های غیرفعال در این دمو مدل شبیه‌سازی ندارند.
              </p>
            </section>

            {/* گام ۳: عکس */}
            <section className="card p-5 sm:p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-xs font-black text-paper">۳</span>
                <h2 className="text-base font-extrabold sm:text-lg">عکست را انتخاب کن</h2>
              </div>

              {/* رضایت‌نامه */}
              <label
                className={`mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${
                  consent ? 'border-sage/40 bg-[#f3f7f1]' : 'border-line bg-paper'
                }`}
              >
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-[#B4472A]"
                />
                <span className="text-[13px] leading-7 text-ink-soft">
                  <span className="font-bold text-ink">رضایت می‌دهم</span> عکسم فقط در همین مرورگر برای شبیه‌سازی نمایشی پرو پردازش
                  شود. می‌دانم این یک دموی نمایشی است، عکس به سرور فرستاده یا ذخیره نمی‌شود و می‌توانم هر زمان آن را حذف کنم.
                </span>
              </label>

              {/* آپلود */}
              <div className="mt-4">
                <input
                  ref={fileInputRef}
                  id="tryon-photo"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={!consent || busy}
                  onChange={(e) => {
                    void onPickFile(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                {!photoUrl ? (
                  <label
                    htmlFor="tryon-photo"
                    aria-disabled={!consent}
                    className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
                      consent
                        ? 'cursor-pointer border-line bg-paper/60 hover:border-accent/60 hover:bg-white'
                        : 'cursor-not-allowed border-line/70 bg-paper/30 opacity-60'
                    }`}
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
                      <Upload className="h-5 w-5" />
                    </span>
                    <span className="text-sm font-bold text-ink">
                      {consent ? 'انتخاب عکس از دستگاه' : 'اول رضایت‌نامه را تأیید کن'}
                    </span>
                    <span className="max-w-sm text-[11px] leading-6 text-muted">
                      عکس تمام‌قد یا از کمر به بالا، با نور کافی و پس‌زمینه‌ی ساده بهتر جواب می‌دهد. JPG، PNG یا WebP تا {toFa(MAX_FILE_MB)} مگابایت.
                    </span>
                  </label>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-paper px-4 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                        <ImageIcon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-ink">{photoInfo?.name ?? 'عکس انتخاب‌شده'}</p>
                        <p className="mt-0.5 text-[11px] text-muted">
                          {photoInfo ? `${toFa(photoInfo.width)}×${toFa(photoInfo.height)} پیکسل · ${toFa(photoInfo.sizeKb)} کیلوبایت` : ''} · فقط در مرورگر
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="tryon-photo"
                        className={`btn btn-light btn-sm ${busy ? 'pointer-events-none opacity-50' : 'cursor-pointer'}`}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        تعویض عکس
                      </label>
                      <button type="button" onClick={clearPhoto} disabled={busy} className="btn btn-light btn-sm !px-2.5" aria-label="حذف عکس">
                        <Trash2 className="h-4 w-4 text-danger" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-danger/25 bg-danger/[0.06] px-4 py-3 text-xs leading-6 text-danger">
                  <AlertCircle className="mt-1 h-4 w-4 shrink-0" />
                  <div>
                    <p className="font-bold">{error.message}</p>
                    {error.code === 'auth' && (
                      <Link href="/login?next=/try-on" className="mt-1.5 inline-flex items-center gap-1 font-bold underline underline-offset-4">
                        <Smartphone className="h-3.5 w-3.5" /> ورود با کد یک‌بارمصرف نمایشی
                      </Link>
                    )}
                    {error.code === 'balance' && (
                      <Link href="/account/wallet" className="mt-1.5 inline-flex items-center gap-1 font-bold underline underline-offset-4">
                        <Wallet className="h-3.5 w-3.5" /> افزایش موجودی کیف پول نمایشی
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* دکمه‌ی اجرا */}
            <section className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold text-ink">هزینه‌ی این پرو</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {nextIsFree
                      ? `از ${toFa(TRYON_FREE_ATTEMPTS)} پروی رایگان استفاده نشده: ${toFa(remainingFree)} باقی مانده.`
                      : `پروهای رایگان تمام شده؛ هر پرو ${formatToman(TRYON_PRICE_TOMAN)} از کیف پول کم می‌شود.`}
                  </p>
                </div>
                <span className={`pill text-sm ${nextIsFree ? 'bg-[#e8f0e6] text-sage' : 'bg-accent-soft text-accent-dark'}`}>
                  {nextIsFree ? 'رایگان' : formatToman(TRYON_PRICE_TOMAN)}
                </span>
              </div>

              <button
                type="button"
                onClick={generate}
                disabled={!canGenerateBase || (!nextIsFree && !walletEnough)}
                className="btn btn-primary btn-lg mt-4 w-full"
              >
                {busy ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    در حال شبیه‌سازی استایل…
                  </>
                ) : (
                  <>
                    <Wand2 className="h-5 w-5" />
                    {phase === 'done' ? 'پرو دوباره با همین عکس' : 'شبیه‌سازی پرو'}
                    {nextIsFree ? ' (رایگان)' : ` (${formatToman(TRYON_PRICE_TOMAN)} از کیف پول)`}
                  </>
                )}
              </button>

              {blockedReason && !busy && (
                <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted">
                  <Info className="h-3.5 w-3.5 shrink-0" />
                  {blockedReason}{' '}
                  {blockedReason.includes('وارد حساب') && (
                    <Link href="/login?next=/try-on" className="font-bold text-accent underline underline-offset-4">ورود</Link>
                  )}
                  {blockedReason.includes('کیف پول') && (
                    <Link href="/account/wallet" className="font-bold text-accent underline underline-offset-4">شارژ نمایشی</Link>
                  )}
                </p>
              )}

              <p className="mt-3 text-center text-[11px] leading-6 text-muted">
                با هر بار شبیه‌سازی یک پرو ثبت می‌شود. اگر خروجی مشکل داشت، از دکمه‌ی «ثبت مشکل» زیر نتیجه استفاده کن تا هزینه برگردد.
              </p>
            </section>
          </div>

          {/* --------------------------------- نتیجه --------------------------------- */}
          <div className="lg:sticky lg:top-[calc(var(--demo-h)+var(--header-h)+1rem)]">
            <section className="overflow-hidden rounded-[26px] border border-line bg-surface">
              <div
                className={`relative aspect-[4/5] w-full select-none overflow-hidden bg-[#e9dfcf] ${
                  phase === 'done' && resultUrl ? 'cursor-grab touch-none active:cursor-grabbing' : ''
                }`}
                onPointerDown={onResultPointerDown}
                onPointerMove={onResultPointerMove}
                onPointerUp={endResultDrag}
                onPointerCancel={endResultDrag}
              >
                {resultUrl && phase === 'done' ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={resultUrl} alt="نتیجه‌ی نمایشی پرو مجازی" draggable={false} className="pointer-events-none h-full w-full object-cover" />
                    {/* برچسب «نتیجه نمایشی» و سلب مسئولیت روی خود تصویر حک شده‌اند */}
                    {resultRefunded && (
                      <div className="pointer-events-none absolute left-3 top-3">
                        <span className="pill bg-[#e8f0e6] text-sage shadow-soft">وجه برگشت داده شد</span>
                      </div>
                    )}
                  </>
                ) : phase === 'processing' ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-ink/90 p-6 text-center text-paper">
                    {photoUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photoUrl} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-105 object-cover opacity-25 blur-[2px]" />
                    )}
                    <div className="relative flex h-20 w-20 items-center justify-center">
                      <span className="absolute inset-0 animate-ping rounded-full bg-accent/40" />
                      <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-paper text-accent">
                        <Sparkles className="h-7 w-7 animate-pulse" />
                      </span>
                    </div>
                    <div className="relative w-full max-w-xs">
                      <p className="text-sm font-extrabold">{PROCESS_STEPS[stepIndex]}</p>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-paper/20">
                        <div
                          className="h-full rounded-full bg-accent transition-all duration-500"
                          style={{ width: `${Math.min(100, ((stepIndex + 1) / PROCESS_STEPS.length) * 100)}%` }}
                        />
                      </div>
                      <p className="mt-3 text-[11px] leading-6 text-paper/60">
                        همه‌ی پردازش در مرورگر خودت انجام می‌شود؛ شبیه‌سازی نمایشی است.
                      </p>
                    </div>
                  </div>
                ) : photoUrl ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoUrl} alt="پیش‌نمایش عکس انتخاب‌شده" className="h-full w-full object-cover" />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-ink/15" />
                    <div className="absolute bottom-4 right-4 left-4 flex items-center gap-2 rounded-2xl bg-paper/90 px-4 py-3 text-ink backdrop-blur">
                      <Camera className="h-4 w-4 shrink-0 text-accent" />
                      <p className="text-[11px] leading-5">
                        پیش‌نمایش عکس تو؛ هنوز شبیه‌سازی نشده. لباس و رنگ را بررسی کن و دکمه‌ی «شبیه‌سازی پرو» را بزن.
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(120%_100%_at_30%_10%,#fbf6ec_0%,#eadfcd_55%,#dccdb6_100%)] p-8 text-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-paper text-accent shadow-soft ring-1 ring-line">
                      <ScanFace className="h-9 w-9" />
                    </div>
                    <div>
                      <p className="text-lg font-extrabold text-ink">نتیجه‌ی پرو اینجا ظاهر می‌شود</p>
                      <p className="mx-auto mt-2 max-w-xs text-xs leading-6 text-muted">
                        سه گام سمت راست را کامل کن: لباس، رنگ و عکس. خروجی با برچسب «نتیجه نمایشی» ساخته می‌شود.
                      </p>
                    </div>
                    <div className="pointer-events-none absolute inset-0 diagonal-stripes opacity-30" />
                  </div>
                )}
              </div>

              {/* نوار توضیح و اکشن‌ها */}
              <div className="p-4 sm:p-5">
                <div className="flex items-start gap-2.5 rounded-2xl border border-accent/25 bg-accent-soft/50 px-4 py-3">
                  <Info className="mt-1 h-4 w-4 shrink-0 text-accent" />
                  <p className="text-[12px] font-semibold leading-6 text-ink-soft">
                    این تصویر شبیه‌سازی استایل است؛ نه تضمین اندازه. نتیجه‌ی نمایشی، جای عکس واقعی محصول و راهنمای سایز را نمی‌گیرد.
                  </p>
                </div>

                {phase === 'done' && resultUrl && (
                  <div className="mt-3 rounded-2xl border border-line bg-paper px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[12px] font-extrabold text-ink">جای لباس را روی عکس تنظیم کن</p>
                      <button
                        type="button"
                        onClick={() => setPlacement(defaultTryOnPlacement(tryOnKind, product.slug))}
                        className="rounded-full px-2.5 py-1 text-[11px] font-bold text-accent underline decoration-accent/40 underline-offset-4 hover:bg-accent-soft"
                      >
                        بازنشانی
                      </button>
                    </div>
                    <p className="mt-1 text-[11px] leading-5 text-muted">
                      لباس را مستقیم روی عکس بکش تا جابه‌جا شود؛ با لغزنده اندازه‌اش را کم و زیاد کن. این تنظیم رایگان است و پروی جدیدی ثبت نمی‌کند.
                    </p>
                    <div className="mt-2.5 flex items-center gap-3">
                      <span className="shrink-0 text-[11px] font-bold text-ink-soft">اندازه‌ی لباس</span>
                      <input
                        type="range"
                        min={0.5}
                        max={1.8}
                        step={0.02}
                        value={placement.scale}
                        onChange={(e) => setPlacement((prev) => clampPlacement({ ...prev, scale: Number(e.target.value) }))}
                        className="h-1.5 flex-1 cursor-pointer accent-[#B4472A]"
                        aria-label="اندازه‌ی لباس روی عکس"
                      />
                      <span className="w-10 text-left text-[11px] font-bold tabular-nums text-muted">{Math.round(placement.scale * 100)}٪</span>
                    </div>
                  </div>
                )}

                {phase === 'done' && resultUrl && (
                  <>
                    {resultMeta && (
                      <dl className="mt-4 grid grid-cols-2 gap-2.5 text-[11px]">
                        <div className="rounded-xl bg-paper px-3 py-2 ring-1 ring-line">
                          <dt className="text-muted">لباس و رنگ</dt>
                          <dd className="mt-0.5 font-bold text-ink">
                            {getProduct(resultMeta.productSlug)?.nameFa ?? '—'} · {resultMeta.colorName}
                          </dd>
                        </div>
                        <div className="rounded-xl bg-paper px-3 py-2 ring-1 ring-line">
                          <dt className="text-muted">هزینه‌ی این پرو</dt>
                          <dd className="mt-0.5 font-bold text-ink">
                            {resultRefunded
                              ? 'برگشت داده شد'
                              : resultMeta.chargedToman > 0
                                ? formatToman(resultMeta.chargedToman)
                                : 'رایگان'}
                          </dd>
                        </div>
                      </dl>
                    )}

                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      <a href={resultUrl} download={`tanpoosh-tryon-demo-${resultJobId ?? 'result'}.jpg`} className="btn btn-dark btn-sm h-11">
                        <Download className="h-4 w-4" />
                        دانلود خروجی
                      </a>
                      <button type="button" onClick={generate} className="btn btn-light btn-sm h-11">
                        <RotateCcw className="h-4 w-4" />
                        پرو دوباره
                      </button>
                    </div>

                    {!resultRefunded ? (
                      <div className="mt-3">
                        {!reportOpen ? (
                          <button
                            type="button"
                            onClick={() => setReportOpen(true)}
                            className="flex w-full items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold text-ink-soft underline decoration-line underline-offset-4 hover:text-accent"
                          >
                            <AlertCircle className="h-3.5 w-3.5" />
                            نتیجه خوب نبود؟ ثبت مشکل و بازگشت وجه
                          </button>
                        ) : (
                          <form onSubmit={submitReport} className="animate-fade-in rounded-2xl border border-line bg-paper p-4">
                            <p className="text-xs font-extrabold text-ink">ثبت مشکل و درخواست بازگشت وجه</p>
                            <p className="mt-1 text-[11px] leading-5 text-muted">
                              در این دمو، بازگشت وجه فوری است: مبلغ پرو به کیف پول نمایشی برمی‌گردد و اگر رایگان بوده، سهمیه‌ات برمی‌گردد.
                            </p>
                            <label className="label mt-3" htmlFor="reason">مشکل چه بود؟</label>
                            <select
                              id="reason"
                              value={reportReason}
                              onChange={(e) => setReportReason(e.target.value)}
                              className="field no-native-select !min-h-[42px] !py-1.5 !text-xs"
                            >
                              {REPORT_REASONS.map((r) => (
                                <option key={r} value={r}>{r}</option>
                              ))}
                            </select>
                            <label className="label mt-2.5" htmlFor="note">توضیح بیشتر (اختیاری)</label>
                            <textarea
                              id="note"
                              value={reportNote}
                              onChange={(e) => setReportNote(e.target.value)}
                              rows={2}
                              className="field !min-h-[68px] !text-xs"
                              placeholder="مثلاً: رنگ روی عکس با لباس فرق داشت"
                            />
                            <div className="mt-3 grid grid-cols-2 gap-2">
                              <button type="submit" className="btn btn-primary btn-sm h-10">
                                ثبت و بازگشت وجه
                              </button>
                              <button type="button" onClick={() => setReportOpen(false)} className="btn btn-light btn-sm h-10">
                                انصراف
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    ) : (
                      <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-sage">
                        <CheckCircle2 className="h-4 w-4" />
                        این پرو بازگشت وجه شده است.
                      </p>
                    )}

                    <p className="mt-3 text-center text-[10px] leading-5 text-muted">
                      خروجی دانلودشده هم برچسب «نتیجه نمایشی» و سلب مسئولیت دارد. این فایل فقط تا زمانی که این صفحه را ترک کنی در حافظه‌ی مرورگر می‌ماند.
                    </p>
                  </>
                )}

                {(phase === 'idle' || phase === 'ready') && (
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    {[
                      { icon: Upload, label: 'انتخاب عکس در مرورگر' },
                      { icon: Lock, label: 'بدون ارسال به سرور' },
                      { icon: Sparkles, label: 'خروجی با برچسب نمایشی' },
                    ].map((b) => (
                      <div key={b.label} className="rounded-xl bg-paper px-2 py-3 ring-1 ring-line">
                        <b.icon className="mx-auto h-4 w-4 text-accent" />
                        <p className="mt-1.5 text-[10px] font-semibold leading-4 text-ink-soft">{b.label}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>

        {/* --------------------------------- تاریخچه -------------------------------- */}
        <section className="mt-14">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">سابقه‌ی پرو</p>
              <h2 className="section-title mt-3 !text-[1.5rem] sm:!text-[1.9rem]">پروهای نمایشی تو</h2>
            </div>
            <p className="text-xs leading-6 text-muted">
              خروجی‌ها ذخیره نمی‌شوند؛ فقط مشخصات هر پرو (لباس، هزینه و وضعیت) در همین مرورگر می‌ماند.
            </p>
          </div>

          {tryOnJobs.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center gap-2 rounded-[24px] border border-dashed border-line bg-surface/60 px-6 py-12 text-center">
              <Clock className="h-7 w-7 text-muted" />
              <p className="text-sm font-bold text-ink">هنوز پرویی ثبت نکرده‌ای</p>
              <p className="max-w-md text-xs leading-6 text-muted">
                اولین پروی تو رایگان است. عکس و لباس را انتخاب کن تا نتیجه‌ی نمایشی همین‌جا ثبت شود.
              </p>
            </div>
          ) : (
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tryOnJobs.map((job) => {
                const p = getProduct(job.productSlug);
                const c = p?.colors.find((x) => x.name === job.colorName);
                const isCurrent = job.id === resultJobId;
                return (
                  <li
                    key={job.id}
                    className={`flex items-center gap-3.5 rounded-2xl border p-3 transition-colors ${
                      isCurrent ? 'border-ink/25 bg-surface shadow-soft' : 'border-line bg-surface/70'
                    }`}
                  >
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                      {p && <Image src={productImage(p, 0)} alt={job.productNameFa} fill sizes="56px" className="object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-ink">{job.productNameFa}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted">
                        <span className="h-2.5 w-2.5 rounded-full ring-1 ring-ink/15" style={{ backgroundColor: c?.hex ?? '#ccc' }} />
                        {job.colorName} · {formatJalaliDateTime(job.createdAt)}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {job.status === 'refunded' ? (
                          <span className="pill !py-0 bg-[#e8f0e6] !text-[10px] text-sage">بازگشت وجه</span>
                        ) : (
                          <span className="pill !py-0 bg-paper !text-[10px] text-ink-soft ring-1 ring-line">انجام‌شده</span>
                        )}
                        <span className="text-[10px] text-muted">
                          {job.chargedToman > 0 ? formatToman(job.chargedToman) : 'رایگان'}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* ---------------------------------- اطمینان -------------------------------- */}
        <section className="mt-14 grid gap-4 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: 'حریم خصوصی عکس',
              text: 'عکس فقط با رضایت تو و در حافظه‌ی مرورگر استفاده می‌شود؛ جایی آپلود، ذخیره یا به سرویس دیگری ارسال نمی‌شود. با حذف عکس یا بستن صفحه، از بین می‌رود.',
            },
            {
              icon: Wallet,
              title: 'شفافیت هزینه',
              text: `دو پروی اول رایگان است. هر پروی بعدی ${formatToman(TRYON_PRICE_TOMAN)} از کیف پول کم می‌شود و در صورت مشکل، با ثبت گزارش برمی‌گردد.`,
            },
            {
              icon: Info,
              title: 'محدودیت دمو',
              text: 'این اتاق پرو یک شبیه‌سازی نمایشی است؛ از هوش مصنوعی واقعی استفاده نمی‌کند و نتیجه‌اش راهنمای اندازه یا جایگزین عکس واقعی محصول نیست.',
            },
          ].map((card) => (
            <div key={card.title} className="card p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
                <card.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3 text-base font-extrabold">{card.title}</h3>
              <p className="mt-2 text-[13px] leading-7 text-muted">{card.text}</p>
            </div>
          ))}
        </section>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-line bg-surface/60 px-5 py-4 text-sm">
          <span className="text-ink-soft">از نتیجه‌ی نمایشی راضی بودی؟ رنگ و سایزت را از صفحه‌ی محصول انتخاب کن.</span>
          <div className="flex flex-wrap gap-2">
            <Link href={`/product/${product.slug}`} className="btn btn-dark btn-sm">
              صفحه‌ی {product.nameFa}
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <Link href={`/try-on?product=${product.slug}&color=${encodeURIComponent(color.name)}`} className="btn btn-light btn-sm">
              شروع تازه
              <ArrowRight className="h-4 w-4 rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TryOnPage() {
  return (
    <Suspense fallback={<PageLoader label="در حال آماده‌سازی اتاق پرو…" />}>
      <TryOnInner />
    </Suspense>
  );
}
