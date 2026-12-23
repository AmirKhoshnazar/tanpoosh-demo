'use client';

import React, { useMemo, useState } from 'react';
import Image from '@/components/app-image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Heart,
  Minus,
  Package,
  Plus,
  RefreshCw,
  Rotate3d,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  Zap,
} from 'lucide-react';
import {
  BOTTOM_SIZES,
  FREE_SHIPPING_THRESHOLD_TOMAN,
  KIND_LABELS,
  PRODUCTS,
  RETURN_WINDOW_DAYS,
  SHIPPING_METHODS,
  TOP_SIZES,
  colorSupportsTryOn,
  getProduct,
  relatedProducts,
  sizesFor,
  stockFor,
} from '@/lib/catalog';
import { formatNumber, formatRial, formatToman, toFa } from '@/lib/format';
import { useStore } from '@/lib/store';
import GarmentViewer from '@/components/three/GarmentViewer';
import ProductCard, { discountPercent } from '@/components/product-card';

const SIZE_CHART_TOP: Record<string, { chest: string; length: string }> = {
  S: { chest: '۹۲–۹۶', length: '۶۸' },
  M: { chest: '۹۸–۱۰۲', length: '۷۰' },
  L: { chest: '۱۰۴–۱۰۸', length: '۷۲' },
  XL: { chest: '۱۱۰–۱۱۴', length: '۷۴' },
  XXL: { chest: '۱۱۶–۱۲۰', length: '۷۶' },
};
const SIZE_CHART_BOTTOM: Record<string, { waist: string; inseam: string }> = {
  '30': { waist: '۷۶–۷۸', inseam: '۸۰' },
  '32': { waist: '۸۱–۸۳', inseam: '۸۱' },
  '34': { waist: '۸۶–۸۸', inseam: '۸۲' },
  '36': { waist: '۹۱–۹۳', inseam: '۸۳' },
  '38': { waist: '۹۶–۹۸', inseam: '۸۴' },
};

function Accordion({
  title,
  icon: Icon,
  open,
  onToggle,
  children,
}: {
  title: string;
  icon: React.ElementType;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-line last:border-b-0">
      <button type="button" onClick={onToggle} className="flex w-full items-center justify-between gap-3 py-4 text-right" aria-expanded={open}>
        <span className="flex items-center gap-2.5 text-sm font-bold text-ink">
          <Icon className="h-4 w-4 text-accent" />
          {title}
        </span>
        <ChevronDown className={`h-4 w-4 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="animate-fade-in pb-5 pr-7 text-sm leading-7 text-ink-soft">{children}</div>}
    </div>
  );
}

export default function ProductPage({ slug }: { slug: string }) {
  const router = useRouter();
  const product = getProduct(slug);

  const { addToCart } = useStore();
  const [colorName, setColorName] = useState<string>(() => product?.colors[0]?.name ?? '');
  const [size, setSize] = useState<string>('');
  const [view, setView] = useState<string>('photo-0');
  const [qty, setQty] = useState(1);
  const [open, setOpen] = useState<string | null>('desc');

  const color = product?.colors.find((c) => c.name === colorName) ?? product?.colors[0];
  const sizes = useMemo(() => (product ? sizesFor(product) : []), [product]);

  // انتخاب اولیه‌ی اولین سایز موجود
  const initialSize = useMemo(() => {
    if (!product) return '';
    for (const s of sizesFor(product)) {
      if (stockFor(product.slug, product.colors[0].name, s) > 0) return s;
    }
    return sizesFor(product)[0];
  }, [product]);
  const effectiveSize = size || initialSize;
  const stock = product ? stockFor(product.slug, color?.name ?? '', effectiveSize) : 0;

  if (!product || !color) {
    return (
      <div className="container-page flex min-h-[55vh] flex-col items-center justify-center gap-4 py-20 text-center">
        <p className="text-6xl">🧥</p>
        <h1 className="text-2xl font-extrabold">این محصول پیدا نشد</h1>
        <p className="max-w-md text-sm leading-7 text-muted">
          ممکن است لینک اشتباه باشد یا محصول از کالکشن حذف شده باشد. از فروشگاه، لباس‌های دیگر را ببین.
        </p>
        <Link href="/shop" className="btn btn-primary">
          بازگشت به فروشگاه
        </Link>
      </div>
    );
  }

  const related = relatedProducts(product, 4);
  const discount = discountPercent(product);
  const tryOnOk = colorSupportsTryOn(product, color.name);
  const collection = product.collectionSlug;

  const selectColor = (name: string) => {
    setColorName(name);
    setQty(1);
    // اگر سایز فعلی برای رنگ جدید ناموجود بود، اولین سایز موجود را انتخاب کن
    if (stockFor(product.slug, name, effectiveSize) <= 0) {
      const next = sizes.find((s) => stockFor(product.slug, name, s) > 0);
      setSize(next ?? sizes[0]);
    }
  };

  const selectSize = (s: string) => {
    setSize(s);
    setQty(1);
  };

  const handleAdd = (goCheckout = false) => {
    if (stock <= 0) return;
    const ok = addToCart(product.slug, color.name, effectiveSize, qty);
    if (ok && goCheckout) router.push('/checkout');
  };

  const galleryTiles = [
    ...product.images.map((src, i) => ({ type: 'photo' as const, src, key: `photo-${i}`, label: `عکس ${toFa(i + 1)}` })),
    { type: '3d' as const, key: '3d', label: 'نمای سه‌بعدی' },
  ];

  return (
    <div className="container-page pb-8 pt-6">
      {/* مسیر */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted" aria-label="مسیر صفحه">
        <Link href="/" className="hover:text-ink">خانه</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-ink">فروشگاه</Link>
        <span>/</span>
        <Link href={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-ink">{product.category}</Link>
        <span>/</span>
        <span className="text-ink-soft">{product.nameFa}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
        {/* گالری */}
        <div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[26px] border border-line/80 bg-sand">
            {view === '3d' ? (
              <>
                <div className="absolute inset-0 bg-[radial-gradient(115%_95%_at_28%_8%,#fffaf1_0%,#f0e6d4_48%,#dccbb2_100%)]" />
                <GarmentViewer
                  kind={product.kind}
                  slug={product.slug}
                  color={color.hex}
                  pattern={product.pattern}
                  autoRotate
                  interactive
                  className="absolute inset-0"
                />
                <div className="pointer-events-none absolute right-4 top-4 flex flex-wrap gap-2">
                  <span className="pill bg-paper/85 text-ink backdrop-blur">
                    <Rotate3d className="h-3.5 w-3.5 text-accent" />
                    نمای سه‌بعدی · {KIND_LABELS[product.kind]}
                  </span>
                </div>
                <div className="pointer-events-none absolute bottom-4 right-4 left-4 flex items-center justify-between gap-2">
                  <span className="pill bg-paper/85 text-ink backdrop-blur">بکش تا بچرخد</span>
                  <span className="rounded-full bg-ink/70 px-3 py-1 text-[11px] font-medium text-paper backdrop-blur">
                    {color.name} · عکس واقعی محصول
                  </span>
                </div>
              </>
            ) : (
              <>
                <Image
                  key={view}
                  src={product.images[Number(view.replace('photo-', ''))] ?? product.images[0]}
                  alt={`${product.nameFa} — ${color.name}`}
                  fill
                  priority
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="animate-fade-in object-cover"
                />
                <div className="absolute right-4 top-4 flex flex-col items-start gap-2">
                  {discount > 0 && <span className="pill bg-ink text-paper shadow-soft">٪{toFa(discount)} تخفیف</span>}
                  {product.tryonEnabled && (
                    <span className="pill bg-paper/90 text-ink shadow-soft backdrop-blur">
                      <Sparkles className="h-3.5 w-3.5 text-accent" />
                      قابل پرو مجازی
                    </span>
                  )}
                </div>
                <div className="absolute bottom-4 left-4 rounded-full bg-paper/85 px-3 py-1 text-[11px] font-medium text-ink-soft backdrop-blur">
                  عکس واقعی محصول
                </div>
              </>
            )}
          </div>

          <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
            {galleryTiles.map((tile) => {
              const active = view === tile.key;
              if (tile.type === '3d') {
                return (
                  <button
                    key={tile.key}
                    type="button"
                    onClick={() => setView('3d')}
                    className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl border-2 bg-[radial-gradient(120%_100%_at_30%_10%,#fffaf1,#e8dcc8)] text-[10px] font-bold transition-all ${
                      active ? 'border-ink text-ink' : 'border-transparent text-ink-soft hover:border-line'
                    }`}
                  >
                    <Rotate3d className="h-6 w-6 text-accent" />
                    سه‌بعدی
                  </button>
                );
              }
              return (
                <button
                  key={tile.key}
                  type="button"
                  onClick={() => setView(tile.key)}
                  aria-label={`نمایش ${tile.label}`}
                  className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-2xl border-2 transition-all ${
                    active ? 'border-ink' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <Image src={tile.src} alt="" fill sizes="64px" className="object-cover" />
                </button>
              );
            })}
          </div>

          <div className="mt-5 hidden items-center gap-3 rounded-2xl border border-dashed border-line bg-surface/70 px-4 py-3 text-xs leading-6 text-muted lg:flex">
            <Rotate3d className="h-5 w-5 shrink-0 text-accent" />
            <span>
              عکس‌ها واقعی‌اند و نمای سه‌بعدی از روی عکس واقعی همین لباس با رنگ انتخابی ساخته می‌شود تا حجم، چین‌ها و جزئیات را از زوایای مختلف ببینی.
            </span>
          </div>
        </div>

        {/* اطلاعات محصول */}
        <div className="lg:sticky lg:top-[calc(var(--demo-h)+var(--header-h)+1.25rem)] lg:self-start">
          <div className="flex flex-wrap items-center gap-2">
            <span className="pill bg-surface text-ink-soft ring-1 ring-line">{product.category}</span>
            <span className="pill bg-accent-soft text-accent-dark">{KIND_LABELS[product.kind]}</span>
            {product.tryonEnabled ? (
              <span className="pill bg-[#e8f0e6] text-sage">
                <Sparkles className="h-3.5 w-3.5" />
                اتاق پرو دارد
              </span>
            ) : (
              <span className="pill bg-surface text-muted ring-1 ring-line">بدون پرو مجازی</span>
            )}
          </div>

          <h1 className="mt-4 text-[1.85rem] font-black leading-[1.5] text-ink sm:text-4xl">{product.nameFa}</h1>
          <p className="mt-3 text-[15px] leading-8 text-ink-soft">{product.shortDescriptionFa}</p>

          <div className="mt-5 flex flex-wrap items-end gap-3">
            <span className="text-3xl font-black text-ink">{formatRial(product.priceRial)}</span>
            {product.compareAtPriceRial && (
              <>
                <span className="pb-1 text-base text-muted line-through">{formatRial(product.compareAtPriceRial)}</span>
                <span className="mb-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-white">
                  {formatToman((product.compareAtPriceRial - product.priceRial) / 10)} صرفه‌جویی
                </span>
              </>
            )}
          </div>
          <p className="mt-1.5 text-xs text-muted">قیمت نمایشی · پرداخت با کیف پول یا درگاه نمایشی</p>

          {/* رنگ */}
          <div className="mt-7">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-ink">
                رنگ: <span className="font-medium text-ink-soft">{color.name}</span>
              </p>
              <span className="text-xs text-muted">{toFa(product.colors.length)} رنگ</span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              {product.colors.map((c) => {
                const selected = c.name === color.name;
                const supported = colorSupportsTryOn(product, c.name);
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => selectColor(c.name)}
                    aria-label={`رنگ ${c.name}`}
                    aria-pressed={selected}
                    title={c.name}
                    className={`relative h-10 w-10 rounded-full transition-all ${
                      selected ? 'scale-110 ring-2 ring-ink ring-offset-2 ring-offset-paper' : 'ring-1 ring-ink/15 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  >
                    {product.tryonEnabled && !supported && (
                      <span className="absolute -bottom-1 -left-1 flex h-4 w-4 items-center justify-center rounded-full bg-paper text-[9px] font-bold text-muted ring-1 ring-line" title="این رنگ پرو مجازی ندارد">
                        —
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {product.tryonEnabled && !tryOnOk && (
              <p className="mt-3 rounded-xl bg-surface px-3 py-2 text-xs leading-6 text-muted ring-1 ring-line">
                این رنگ در اتاق پرو پشتیبانی نمی‌شود؛ برای پرو مجازی یکی از رنگ‌های دیگر را انتخاب کن.
              </p>
            )}
          </div>

          {/* سایز */}
          <div className="mt-7">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-ink">سایز</p>
              <details className="group relative">
                <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs font-semibold text-accent">
                  <Ruler className="h-3.5 w-3.5" />
                  راهنمای سایز
                </summary>
                <div className="absolute left-0 top-7 z-20 w-72 rounded-2xl border border-line bg-surface p-4 shadow-lift">
                  <p className="mb-2 text-xs font-bold text-ink">جدول سایز (سانتی‌متر)</p>
                  {product.sizeSystem === 'bottom' ? (
                    <table className="w-full text-center text-[11px]">
                      <thead className="text-muted">
                        <tr><th className="py-1 font-medium">سایز</th><th className="py-1 font-medium">دور کمر</th><th className="py-1 font-medium">قد پا</th></tr>
                      </thead>
                      <tbody>
                        {BOTTOM_SIZES.map((s) => (
                          <tr key={s} className="border-t border-line/70">
                            <td className="py-1 font-bold">{toFa(s)}</td>
                            <td className="py-1">{SIZE_CHART_BOTTOM[s].waist}</td>
                            <td className="py-1">{SIZE_CHART_BOTTOM[s].inseam}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <table className="w-full text-center text-[11px]">
                      <thead className="text-muted">
                        <tr><th className="py-1 font-medium">سایز</th><th className="py-1 font-medium">دور سینه</th><th className="py-1 font-medium">قد لباس</th></tr>
                      </thead>
                      <tbody>
                        {TOP_SIZES.map((s) => (
                          <tr key={s} className="border-t border-line/70">
                            <td className="py-1 font-bold">{s}</td>
                            <td className="py-1">{SIZE_CHART_TOP[s].chest}</td>
                            <td className="py-1">{SIZE_CHART_TOP[s].length}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  <p className="mt-2 text-[10px] leading-5 text-muted">ارقام تقریبی و نمایشی‌اند؛ برای انتخاب دقیق‌تر به راهنمای اندازه‌ی هر لباس توجه کن.</p>
                </div>
              </details>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {sizes.map((s) => {
                const sStock = stockFor(product.slug, color.name, s);
                const selected = s === effectiveSize;
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={sStock <= 0}
                    onClick={() => selectSize(s)}
                    className={`relative min-w-[52px] rounded-xl border px-3.5 py-2 text-sm font-bold transition-all ${
                      selected
                        ? 'border-ink bg-ink text-paper shadow-soft'
                        : sStock <= 0
                          ? 'cursor-not-allowed border-line bg-paper text-muted/50 line-through'
                          : 'border-line bg-surface text-ink hover:border-ink/50 hover:bg-white'
                    }`}
                  >
                    {product.sizeSystem === 'bottom' ? toFa(s) : s}
                  </button>
                );
              })}
            </div>
            <p className={`mt-3 text-xs font-semibold ${stock <= 0 ? 'text-danger' : stock <= 3 ? 'text-warning' : 'text-sage'}`}>
              {stock <= 0
                ? 'این ترکیب رنگ و سایز فعلاً ناموجود است؛ رنگ یا سایز دیگری را امتحان کن.'
                : stock <= 3
                  ? `تنها ${toFa(stock)} عدد از این ترکیب در انبار مانده`
                  : 'موجود در انبار · آماده‌ی ارسال'}
            </p>
            <p className="mt-1.5 text-[11px] text-muted">
              مدل قد {toFa(product.modelHeightCm)} سانتی‌متر است و سایز {toFa(product.modelSize)} را پوشیده.
            </p>
          </div>

          {/* تعداد + خرید */}
          <div className="mt-7 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-full border border-line bg-surface">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-ink disabled:opacity-35"
                  aria-label="کاهش تعداد"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-extrabold">{toFa(qty)}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(stock || 1, q + 1))}
                  disabled={qty >= stock}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-ink disabled:opacity-35"
                  aria-label="افزایش تعداد"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button type="button" onClick={() => handleAdd(false)} disabled={stock <= 0} className="btn btn-primary h-12 flex-1">
                <ShoppingBag className="h-[18px] w-[18px]" />
                افزودن به سبد خرید
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => handleAdd(true)} disabled={stock <= 0} className="btn btn-dark h-12">
                <Zap className="h-4 w-4" />
                خرید سریع
              </button>
              {product.tryonEnabled ? (
                <Link
                  href={tryOnOk ? `/try-on?product=${product.slug}&color=${encodeURIComponent(color.name)}` : '#'}
                  aria-disabled={!tryOnOk}
                  onClick={(e) => {
                    if (!tryOnOk) e.preventDefault();
                  }}
                  className={`btn btn-outline h-12 ${!tryOnOk ? 'pointer-events-none opacity-45' : ''}`}
                >
                  <Sparkles className="h-4 w-4 text-accent" />
                  پرو مجازی
                </Link>
              ) : (
                <span className="flex h-12 items-center justify-center rounded-full border border-dashed border-line px-3 text-xs text-muted">
                  پرو مجازی ندارد
                </span>
              )}
            </div>
          </div>

          {/* مزیت‌ها */}
          <ul className="mt-6 grid grid-cols-1 gap-2.5 rounded-2xl border border-line bg-surface/70 p-4 text-xs text-ink-soft sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-accent" />
              ارسال رایگان بالای {formatToman(FREE_SHIPPING_THRESHOLD_TOMAN)}
            </li>
            <li className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 shrink-0 text-accent" />
              {toFa(RETURN_WINDOW_DAYS)} روز ضمانت بازگشت
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-accent" />
              پرداخت نمایشی امن
            </li>
          </ul>

          {/* جزئیات */}
          <div className="mt-6 rounded-2xl border border-line bg-surface/60 px-4 sm:px-5">
            <Accordion title="توضیحات محصول" icon={Package} open={open === 'desc'} onToggle={() => setOpen(open === 'desc' ? null : 'desc')}>
              <p>{product.descriptionFa}</p>
              <p className="mt-2 text-xs text-muted">توضیحات و مشخصات این صفحه نمونه‌ی نمایشی است.</p>
            </Accordion>
            <Accordion title="جنس، دوخت و نگهداری" icon={Check} open={open === 'fabric'} onToggle={() => setOpen(open === 'fabric' ? null : 'fabric')}>
              <p><span className="font-bold text-ink">جنس:</span> {product.fabric}</p>
              <p className="mt-1.5"><span className="font-bold text-ink">نگهداری:</span> {product.care}</p>
            </Accordion>
            <Accordion title="ارسال و زمان تحویل" icon={Truck} open={open === 'shipping'} onToggle={() => setOpen(open === 'shipping' ? null : 'shipping')}>
              <ul className="space-y-2">
                {SHIPPING_METHODS.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 border-b border-dashed border-line/80 pb-2 last:border-0 last:pb-0">
                    <span>
                      <span className="font-bold text-ink">{m.title}</span>
                      <span className="mr-2 text-xs text-muted">{m.desc}</span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-ink-soft">{m.toman === 0 ? 'رایگان' : formatToman(m.toman)} · {m.eta}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted">سفارش‌های بالای {formatToman(FREE_SHIPPING_THRESHOLD_TOMAN)} ارسال رایگان دارند. زمان‌ها تقریبی و نمایشی‌اند.</p>
            </Accordion>
            <Accordion title="بازگشت و تعویض" icon={RefreshCw} open={open === 'returns'} onToggle={() => setOpen(open === 'returns' ? null : 'returns')}>
              <p>
                تا {toFa(RETURN_WINDOW_DAYS)} روز پس از تحویل، در صورت سالم بودن لباس و برچسب‌ها، امکان بازگشت یا تعویض سایز
                وجود دارد. هزینه‌ی بازگشت به‌عهده‌ی مشتری است، مگر اینکه کالا ایراد داشته باشد. در این دمو، لغو سفارش از
                بخش «سفارش‌های من» مبلغ را به کیف پول نمایشی برمی‌گرداند.
              </p>
            </Accordion>
          </div>
        </div>
      </div>

      {/* محصولات مرتبط */}
      <section className="mt-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">شاید خوشت بیاید</p>
            <h2 className="section-title mt-3 !text-[1.6rem] sm:!text-[2rem]">این‌ها را هم ببین</h2>
          </div>
          <Link href={collection ? `/shop?collection=${collection}` : '/shop'} className="btn btn-outline btn-sm shrink-0">
            کالکشن مرتبط
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 lg:grid-cols-4">
          {related.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      {PRODUCTS.length > 0 && (
        <div className="mt-16 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-line bg-surface/60 px-5 py-4 text-sm">
          <span className="flex items-center gap-2 text-ink-soft">
            <Heart className="h-4 w-4 text-accent" />
            این محصول را نمی‌دانی با چه ست کنی؟
          </span>
          <Link href="/looks" className="btn btn-dark btn-sm">
            دیدن ست‌های آماده
            <ArrowRight className="h-4 w-4 rotate-180" />
          </Link>
        </div>
      )}
    </div>
  );
}
