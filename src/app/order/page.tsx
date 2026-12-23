'use client';

import React, { useEffect, useState } from 'react';
import Image from '@/components/app-image';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  MapPin,
  Package,
  Phone,
  RotateCcw,
  ShieldCheck,
  Truck,
  Wallet,
  XCircle,
} from 'lucide-react';
import { formatJalaliDateTime, formatRial, formatToman, maskMobile, toFa } from '@/lib/format';
import { useStore } from '@/lib/store';
import { PageLoader } from '@/components/site-shell';

export default function OrderPage() {
  // شناسه‌ی سفارش از ?id= خوانده می‌شود تا این صفحه هم در خروجی استاتیک کار کند.
  const [id, setId] = useState<string | null>(null);
  const { hydrated, orders, cancelOrder, toast } = useStore();
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let raw = params.get('id') ?? '';
    if (!raw) {
      // سازگاری با پیوندهای قدیمی /order/<id>
      const parts = window.location.pathname.replace(/\/+$/, '').split('/');
      raw = decodeURIComponent(parts[parts.length - 1] || '');
      if (raw === 'order') raw = '';
    }
    setId(raw);
  }, []);

  if (!hydrated || id === null) return <PageLoader label="در حال خواندن سفارش…" />;

  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <div className="container-page flex min-h-[55vh] flex-col items-center justify-center gap-4 py-16 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface text-accent ring-1 ring-line">
          <Package className="h-7 w-7" />
        </span>
        <h1 className="section-title">این سفارش پیدا نشد</h1>
        <p className="max-w-md text-sm leading-7 text-muted">
          سفارش‌های نمایشی فقط در همین مرورگر ذخیره می‌شوند. ممکن است این سفارش را ثبت نکرده باشی یا دمو را بازنشانی کرده باشی.
        </p>
        <Link href="/account/orders" className="btn btn-primary">
          سفارش‌های من
        </Link>
      </div>
    );
  }

  const cancelled = order.status === 'cancelled';
  const cancelledAt = cancelled ? order.createdAt : null;

  const doCancel = () => {
    const res = cancelOrder(order.id);
    if (!res.ok) {
      toast(res.error, 'error');
    } else {
      toast(`${formatToman(order.totalRial / 10)} به کیف پول نمایشی برگشت.`, 'success');
    }
    setConfirming(false);
  };

  const copyTracking = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard
        .writeText(order.trackingCode)
        .then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        })
        .catch(() => toast('کپی نشد؛ کد را دستی یادداشت کن.', 'info'));
    }
  };

  return (
    <div className="container-page pt-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted" aria-label="مسیر صفحه">
        <Link href="/account" className="hover:text-ink">حساب من</Link>
        <span>/</span>
        <Link href="/account/orders" className="hover:text-ink">سفارش‌ها</Link>
        <span>/</span>
        <span className="text-ink-soft">{order.id}</span>
      </nav>

      {/* هدر وضعیت */}
      <section
        className={`relative mt-5 overflow-hidden rounded-[26px] border p-6 sm:p-8 ${
          cancelled ? 'border-line bg-surface' : 'border-sage/30 bg-[#f2f7f0]'
        }`}
      >
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <span
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${
                cancelled ? 'bg-paper text-muted ring-1 ring-line' : 'bg-sage text-white'
              }`}
            >
              {cancelled ? <XCircle className="h-7 w-7" /> : <CheckCircle2 className="h-7 w-7" />}
            </span>
            <div>
              <p className="eyebrow !text-ink-soft">سفارش نمایشی</p>
              <h1 className="mt-2 text-2xl font-black text-ink sm:text-3xl">
                {cancelled ? 'این سفارش لغو شده است' : 'سفارش نمایشی‌ات ثبت شد!'}
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-7 text-ink-soft">
                {cancelled
                  ? 'مبلغ سفارش به کیف پول نمایشی‌ات برگشت داده شده است. سفارش‌های نمایشی ارسال فیزیکی ندارند.'
                  : `کد پیگیری نمایشی ساخته شد و مبلغ از ${order.paymentMethod === 'wallet' ? 'کیف پول نمایشی' : 'درگاه نمایشی'} کسر شد. این سفارش ارسال واقعی ندارد.`}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-2 rounded-2xl border border-line bg-paper/80 px-4 py-3 sm:items-end">
            <span className="text-[11px] text-muted">کد پیگیری نمایشی</span>
            <button
              type="button"
              onClick={copyTracking}
              className="inline-flex items-center gap-2 font-mono text-base font-extrabold tracking-wider text-ink hover:text-accent"
              dir="ltr"
              title="کپی کد پیگیری"
            >
              {order.trackingCode}
              {copied ? <Check className="h-4 w-4 text-sage" /> : <Copy className="h-4 w-4 text-muted" />}
            </button>
            <span className="text-[11px] text-muted">ثبت: {formatJalaliDateTime(order.createdAt)}</span>
          </div>
        </div>
      </section>

      {cancelled && (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-line bg-surface px-4 py-3 text-xs leading-6 text-muted">
          <RotateCcw className="mt-1 h-4 w-4 shrink-0 text-accent" />
          <span>
            {formatRial(order.totalRial)} به کیف پول نمایشی برگشت. می‌توانی مبلغ را در{' '}
            <Link href="/account/wallet" className="font-bold text-accent underline underline-offset-4">کیف پول</Link> ببینی
            {cancelledAt ? '' : ''}.
          </span>
        </div>
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-6">
          {/* پیگیری */}
          {!cancelled && (
            <section className="card p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-lg font-extrabold">
                <Truck className="h-5 w-5 text-accent" />
                وضعیت ارسال (نمایشی)
              </h2>
              <ol className="mt-5 grid gap-4 sm:grid-cols-4">
                {[
                  { icon: CheckCircle2, title: 'پرداخت نمایشی', desc: 'انجام شد', state: 'done' },
                  { icon: Package, title: 'آماده‌سازی سفارش', desc: '۱ روز کاری', state: 'current' },
                  { icon: Truck, title: `ارسال با ${order.shippingTitle}`, desc: order.shippingEta, state: 'next' },
                  { icon: MapPin, title: 'تحویل به گیرنده', desc: 'با کد پیگیری', state: 'next' },
                ].map((s, i) => (
                  <li key={s.title} className="relative flex items-start gap-2.5 sm:flex-col sm:gap-2">
                    <span
                      className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        s.state === 'done'
                          ? 'bg-sage text-white'
                          : s.state === 'current'
                            ? 'bg-ink text-paper'
                            : 'bg-paper text-muted ring-1 ring-line'
                      }`}
                    >
                      <s.icon className="h-4 w-4" />
                    </span>
                    {i < 3 && <span className="absolute right-9 top-4 hidden h-px w-[calc(100%-2.25rem)] bg-line sm:block" />}
                    <div>
                      <p className={`text-sm font-bold ${s.state === 'next' ? 'text-muted' : 'text-ink'}`}>{s.title}</p>
                      <p className="mt-0.5 text-[11px] text-muted">{s.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-5 rounded-xl bg-paper px-3.5 py-2.5 text-[11px] leading-6 text-muted ring-1 ring-line">
                این مراحل نمایشی‌اند؛ در این دمو هیچ سیستمی برای ارسال واقعی، بارکد یا پیامک پیگیری وجود ندارد. زمان‌ها تقریبی‌اند.
              </p>
            </section>
          )}

          {/* اقلام */}
          <section className="card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <Package className="h-5 w-5 text-accent" />
              اقلام سفارش
            </h2>
            <ul className="mt-4 divide-y divide-line">
              {order.items.map((it, idx) => (
                <li key={`${it.productSlug}-${it.colorName}-${it.size}`} className="flex items-center gap-3.5 py-3.5 first:pt-0 last:pb-0">
                  <Link href={`/product/${it.productSlug}`} className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-sand">
                    <Image src={it.image} alt={it.nameFa} fill sizes="64px" className="object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/product/${it.productSlug}`} className="block truncate text-sm font-bold text-ink hover:text-accent">
                      {it.nameFa}
                    </Link>
                    <p className="mt-1 text-xs text-muted">
                      {it.colorName} · سایز {toFa(it.size)} · {toFa(it.qty)} عدد
                    </p>
                    {cancelled && (
                      <p className="mt-1 text-[11px] font-semibold text-muted">لغو شده</p>
                    )}
                  </div>
                  <div className="shrink-0 text-left">
                    <p className="text-sm font-extrabold text-ink">{formatRial(it.unitPriceRial * it.qty)}</p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {formatRial(it.unitPriceRial)} × {toFa(it.qty)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* آدرس */}
          <section className="card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <MapPin className="h-5 w-5 text-accent" />
              اطلاعات گیرنده و نشانی
            </h2>
            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-[11px] text-muted">گیرنده</p>
                <p className="mt-0.5 font-bold text-ink">{order.address.fullName}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-soft" dir="ltr">
                  <Phone className="h-3.5 w-3.5 text-muted" />
                  {maskMobile(order.address.mobile)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-muted">نشانی</p>
                <p className="mt-0.5 leading-7 text-ink-soft">
                  {order.address.province}، {order.address.city}
                  <br />
                  {order.address.line}
                  <br />
                  کد پستی: <span dir="ltr">{toFa(order.address.postalCode)}</span>
                </p>
                {order.address.note && <p className="mt-1 text-xs text-muted">توضیح: {order.address.note}</p>}
              </div>
            </div>
          </section>
        </div>

        {/* خلاصه پرداخت */}
        <aside className="space-y-4 lg:sticky lg:top-[calc(var(--demo-h)+var(--header-h)+1rem)]">
          <section className="card p-5 sm:p-6">
            <h2 className="text-lg font-extrabold">خلاصه‌ی پرداخت</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted">جمع کالاها</dt>
                <dd className="font-bold text-ink">{formatRial(order.subtotalRial)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">ارسال ({order.shippingTitle})</dt>
                <dd className="font-bold text-ink">{order.shippingRial === 0 ? 'رایگان' : formatRial(order.shippingRial)}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-line pt-3">
                <dt className="font-bold text-ink">مبلغ کل</dt>
                <dd className="text-xl font-black text-ink">{formatRial(order.totalRial)}</dd>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-paper px-3.5 py-2.5 ring-1 ring-line">
                <dt className="flex items-center gap-1.5 text-xs text-muted">
                  {order.paymentMethod === 'wallet' ? <Wallet className="h-4 w-4 text-accent" /> : <CreditCard className="h-4 w-4 text-accent" />}
                  روش پرداخت
                </dt>
                <dd className="text-xs font-bold text-ink">
                  {order.paymentMethod === 'wallet' ? 'کیف پول نمایشی' : 'درگاه نمایشی'}
                </dd>
              </div>
            </dl>
            <p className="mt-3 flex items-start gap-2 text-[11px] leading-6 text-muted">
              <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-accent" />
              پرداخت نمایشی بود و هیچ تراکنش بانکی واقعی انجام نشده است.
            </p>
          </section>

          {!cancelled && (
            <section className="card p-5 sm:p-6">
              <h3 className="text-sm font-extrabold">سفارش را لغو می‌کنی؟</h3>
              <p className="mt-1.5 text-xs leading-6 text-muted">
                تا {toFa(7)} روز پس از تحویل، بازگشت یا تعویض سایز ممکن است. در این دمو، لغو سفارش کل مبلغ پرداختی را به کیف پول
                نمایشی برمی‌گرداند.
              </p>
              {!confirming ? (
                <button type="button" onClick={() => setConfirming(true)} className="btn btn-light btn-sm mt-3 w-full !text-danger">
                  <RotateCcw className="h-4 w-4" />
                  لغو سفارش نمایشی و بازگشت وجه
                </button>
              ) : (
                <div className="mt-3 rounded-2xl border border-danger/25 bg-danger/[0.05] p-3.5">
                  <p className="text-xs font-bold leading-6 text-ink">
                    مطمئنی؟ {formatToman(order.totalRial / 10)} به کیف پول نمایشی برمی‌گردد و سفارش لغو می‌شود.
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <button type="button" onClick={doCancel} className="btn btn-primary btn-sm h-10">
                      بله، لغو کن
                    </button>
                    <button type="button" onClick={() => setConfirming(false)} className="btn btn-light btn-sm h-10">
                      انصراف
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          <div className="flex flex-col gap-2.5">
            <Link href="/shop" className="btn btn-primary w-full">
              ادامه‌ی خرید
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="grid grid-cols-2 gap-2.5">
              <Link href="/account/orders" className="btn btn-light btn-sm h-11">
                سفارش‌های من
              </Link>
              <Link href="/account/wallet" className="btn btn-light btn-sm h-11">
                کیف پول
              </Link>
            </div>
          </div>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted">
            <Clock className="h-3.5 w-3.5" />
            این اطلاعات فقط در همین مرورگر ذخیره شده است
          </p>
        </aside>
      </div>
    </div>
  );
}
