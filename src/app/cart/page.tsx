'use client';

import React from 'react';
import Image from '@/components/app-image';
import Link from 'next/link';
import { ArrowLeft, Minus, Plus, ShieldCheck, ShoppingBag, Sparkles, Trash2, Truck } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD_TOMAN, SHIPPING_METHODS, getProduct, productImage, stockFor } from '@/lib/catalog';
import { formatRial, formatToman, rialToToman, toFa } from '@/lib/format';
import { useStore } from '@/lib/store';
import { PageLoader } from '@/components/site-shell';

export default function CartPage() {
  const { hydrated, cart, setQty, removeFromCart, cartSubtotalRial } = useStore();

  if (!hydrated) return <PageLoader label="در حال خواندن سبد خرید…" />;

  const subtotalToman = rialToToman(cartSubtotalRial);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD_TOMAN - subtotalToman);
  const progress = Math.min(100, Math.round((subtotalToman / FREE_SHIPPING_THRESHOLD_TOMAN) * 100));
  const freePost = subtotalToman >= FREE_SHIPPING_THRESHOLD_TOMAN;
  const minPost = SHIPPING_METHODS.find((m) => m.id === 'post')?.toman ?? 45_000;

  if (cart.length === 0) {
    return (
      <div className="container-page flex min-h-[58vh] flex-col items-center justify-center gap-5 py-16 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-surface text-accent ring-1 ring-line">
          <ShoppingBag className="h-9 w-9" />
        </span>
        <div>
          <h1 className="section-title">سبد خریدت خالی است</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
            هنوز چیزی انتخاب نکردی. از کالکشن‌ها شروع کن یا اول در اتاق پرو ببین هر لباس چطور می‌ایستد؛ دو پروی اول رایگان است.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/shop" className="btn btn-primary">
            رفتن به فروشگاه
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <Link href="/try-on" className="btn btn-outline">
            <Sparkles className="h-4 w-4 text-accent" />
            امتحان اتاق پرو
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page pt-8">
      <nav className="flex items-center gap-1.5 text-xs text-muted" aria-label="مسیر صفحه">
        <Link href="/" className="hover:text-ink">خانه</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-ink">فروشگاه</Link>
        <span>/</span>
        <span className="text-ink-soft">سبد خرید</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">سبد خرید</p>
          <h1 className="section-title mt-2">انتخاب‌های تو</h1>
        </div>
        <p className="text-sm text-muted">
          {toFa(cart.reduce((n, c) => n + c.qty, 0))} قلم کالا
        </p>
      </div>

      <div className="mt-7 grid items-start gap-7 lg:grid-cols-[1.5fr_1fr]">
        {/* اقلام */}
        <ul className="space-y-4">
          {cart.map((item) => {
            const product = getProduct(item.productSlug);
            if (!product) return null;
            const color = product.colors.find((c) => c.name === item.colorName) ?? product.colors[0];
            const stock = stockFor(product.slug, item.colorName, item.size);
            const lineRial = product.priceRial * item.qty;
            return (
              <li key={item.key} className="card flex gap-4 p-3 sm:p-4">
                <Link href={`/product/${product.slug}`} className="relative h-28 w-24 shrink-0 overflow-hidden rounded-2xl bg-sand sm:h-32 sm:w-28">
                  <Image src={productImage(product, 0)} alt={product.nameFa} fill sizes="112px" className="object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link href={`/product/${product.slug}`} className="block truncate text-[15px] font-extrabold text-ink hover:text-accent">
                        {product.nameFa}
                      </Link>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-3 w-3 rounded-full ring-1 ring-ink/15" style={{ backgroundColor: color.hex }} />
                          {item.colorName}
                        </span>
                        <span>سایز {toFa(item.size)}</span>
                        <span>واحد: {formatRial(product.priceRial)}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-danger/10 hover:text-danger"
                      aria-label={`حذف ${product.nameFa} از سبد`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                    <div className="flex items-center rounded-full border border-line bg-paper">
                      <button
                        type="button"
                        onClick={() => setQty(item.key, item.qty - 1)}
                        disabled={item.qty <= 1}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-ink disabled:opacity-35"
                        aria-label="کاهش تعداد"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center text-sm font-extrabold">{toFa(item.qty)}</span>
                      <button
                        type="button"
                        onClick={() => setQty(item.key, item.qty + 1)}
                        disabled={item.qty >= stock}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-ink disabled:opacity-35"
                        aria-label="افزایش تعداد"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-extrabold text-ink">{formatRial(lineRial)}</p>
                      {item.qty >= stock && <p className="text-[11px] text-warning">حداکثر موجودی: {toFa(stock)} عدد</p>}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* خلاصه */}
        <aside className="card sticky top-[calc(var(--demo-h)+var(--header-h)+1rem)] p-5 sm:p-6">
          <h2 className="text-lg font-extrabold">خلاصه‌ی سفارش</h2>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-muted">جمع کالاها</dt>
              <dd className="font-bold text-ink">{formatRial(cartSubtotalRial)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">هزینه‌ی ارسال</dt>
              <dd className="text-xs font-semibold text-ink-soft">
                {freePost ? 'رایگان (پست پیشتاز)' : `از ${formatToman(minPost)}`}
              </dd>
            </div>
            <div className="border-t border-dashed border-line pt-3">
              <div className="flex items-center justify-between">
                <dt className="font-bold text-ink">مبلغ قابل پرداخت</dt>
                <dd className="text-lg font-black text-ink">
                  {formatRial(cartSubtotalRial + (freePost ? 0 : minPost * 10))}
                  {!freePost && <span className="mr-1 text-[10px] font-medium text-muted">+ ارسال</span>}
                </dd>
              </div>
              <p className="mt-1 text-[11px] text-muted">هزینه‌ی نهایی ارسال با انتخاب روش ارسال در مرحله‌ی پرداخت مشخص می‌شود.</p>
            </div>
          </dl>

          {/* نوار ارسال رایگان */}
          <div className="mt-5 rounded-2xl bg-paper p-4 ring-1 ring-line">
            <div className="flex items-center gap-2 text-xs font-bold text-ink">
              <Truck className="h-4 w-4 text-accent" />
              {freePost ? 'ارسال پست پیشتاز برای سفارش تو رایگان شد.' : `${formatToman(remaining)} تا ارسال رایگان مانده`}
            </div>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-line/70">
              <div
                className={`h-full rounded-full transition-all duration-500 ${freePost ? 'bg-sage' : 'bg-accent'}`}
                style={{ width: `${Math.max(6, progress)}%` }}
              />
            </div>
          </div>

          <Link href="/checkout" className="btn btn-primary btn-lg mt-5 w-full">
            ادامه و پرداخت
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <Link href="/shop" className="mt-3 block text-center text-sm font-semibold text-ink-soft underline decoration-line underline-offset-4 hover:text-accent">
            ادامه‌ی خرید
          </Link>

          <p className="mt-5 flex items-start gap-2 rounded-2xl border border-dashed border-line px-3.5 py-3 text-[11px] leading-6 text-muted">
            <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-accent" />
            این یک دموی نمایشی است: پرداخت واقعی انجام نمی‌شود و اطلاعات کارت بانکی جایی وارد نمی‌شود. کیف پول تو با اعتبار
            نمایشی شارژ شده است.
          </p>
        </aside>
      </div>
    </div>
  );
}
