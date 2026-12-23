'use client';

import React, { useState } from 'react';
import Image from '@/components/app-image';
import Link from 'next/link';
import { ArrowLeft, Package, RotateCcw, Truck, XCircle } from 'lucide-react';
import { formatJalaliDateTime, formatRial, formatToman, toFa } from '@/lib/format';
import { useStore } from '@/lib/store';
import { AccountTabs, NeedLogin } from '@/components/account-shell';
import { PageLoader } from '@/components/site-shell';

export default function AccountOrdersPage() {
  const { hydrated, user, orders, cancelOrder, toast } = useStore();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  if (!hydrated) return <PageLoader label="در حال خواندن سفارش‌ها…" />;

  if (!user) {
    return (
      <NeedLogin
        title="برای دیدن سفارش‌ها وارد شو"
        description="سفارش‌های نمایشی‌ات به حسابت گره خورده‌اند. با ورود نمایشی می‌توانی وضعیت، کد پیگیری و امکان لغو را ببینی."
      />
    );
  }

  const doCancel = (orderId: string, totalRial: number) => {
    const res = cancelOrder(orderId);
    if (!res.ok) {
      toast(res.error, 'error');
    } else {
      toast(`سفارش لغو شد و ${formatToman(totalRial / 10)} به کیف پول نمایشی برگشت.`, 'success');
    }
    setConfirmId(null);
  };

  return (
    <div className="container-page pt-8">
      <nav className="flex items-center gap-1.5 text-xs text-muted" aria-label="مسیر صفحه">
        <Link href="/account" className="hover:text-ink">حساب من</Link>
        <span>/</span>
        <span className="text-ink-soft">سفارش‌های من</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">سفارش‌ها</p>
          <h1 className="section-title mt-2">سفارش‌های نمایشی من</h1>
        </div>
        <Link href="/shop" className="btn btn-outline btn-sm">
          خرید تازه
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-6">
        <AccountTabs />
      </div>

      {orders.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center gap-4 rounded-[24px] border border-dashed border-line bg-surface/60 px-6 py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-paper text-accent ring-1 ring-line">
            <Package className="h-7 w-7" />
          </span>
          <h2 className="text-xl font-extrabold">هنوز سفارشی ثبت نکرده‌ای</h2>
          <p className="max-w-md text-sm leading-7 text-muted">
            یک لباس از فروشگاه یا یک ست آماده انتخاب کن؛ پرداخت نمایشی با کیف پول یا درگاه شبیه‌سازی‌شده انجام می‌شود.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn btn-primary">رفتن به فروشگاه</Link>
            <Link href="/looks" className="btn btn-outline">دیدن ست‌های آماده</Link>
          </div>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {orders.map((order) => {
            const cancelled = order.status === 'cancelled';
            return (
              <li key={order.id} className={`card overflow-hidden ${cancelled ? 'opacity-80' : ''}`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-paper/60 px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    <span className="font-mono text-sm font-extrabold text-ink" dir="ltr">{order.id}</span>
                    <span className="text-muted">{formatJalaliDateTime(order.createdAt)}</span>
                  </div>
                  <span
                    className={`pill ${
                      order.status === 'paid' ? 'bg-[#e8f0e6] text-sage' : 'bg-sand text-muted'
                    }`}
                  >
                    {order.status === 'paid' ? 'پرداخت‌شده (نمایشی)' : 'لغوشده · وجه برگشت'}
                  </span>
                </div>

                <div className="flex flex-col gap-5 p-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <ul className="flex flex-wrap gap-3">
                      {order.items.map((it) => (
                        <li key={`${it.productSlug}-${it.colorName}-${it.size}`} className="flex min-w-[220px] flex-1 items-center gap-3">
                          <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                            <Image src={it.image} alt={it.nameFa} fill sizes="56px" className="object-cover" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-ink">{it.nameFa}</p>
                            <p className="mt-0.5 text-[11px] text-muted">
                              {it.colorName} · سایز {toFa(it.size)} · {toFa(it.qty)} عدد
                            </p>
                            <p className="mt-0.5 text-xs font-bold text-ink-soft">{formatRial(it.unitPriceRial * it.qty)}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <Truck className="h-3.5 w-3.5" />
                        {order.shippingTitle} · {order.shippingEta}
                      </span>
                      <span>کد پیگیری نمایشی: <span className="font-mono text-ink-soft" dir="ltr">{order.trackingCode}</span></span>
                      <span>{order.paymentMethod === 'wallet' ? 'پرداخت از کیف پول نمایشی' : 'پرداخت از درگاه نمایشی'}</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-stretch gap-2 sm:flex-row sm:items-center lg:flex-col lg:items-end">
                    <p className="text-lg font-black text-ink sm:mr-3 lg:mr-0">{formatRial(order.totalRial)}</p>
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/order?id=${encodeURIComponent(order.id)}`} className="btn btn-dark btn-sm">
                        جزئیات سفارش
                      </Link>
                      {!cancelled &&
                        (confirmId === order.id ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-danger/30 bg-danger/[0.05] pr-3">
                            <span className="text-[11px] font-bold text-ink">مطمئنی؟</span>
                            <button
                              type="button"
                              onClick={() => doCancel(order.id, order.totalRial)}
                              className="rounded-full bg-danger px-3 py-1.5 text-[11px] font-bold text-white"
                            >
                              بله، لغو و برگشت وجه
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmId(null)}
                              className="pl-2 text-[11px] font-semibold text-muted"
                            >
                              انصراف
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmId(order.id)}
                            className="btn btn-light btn-sm !text-danger"
                          >
                            <XCircle className="h-4 w-4" />
                            لغو سفارش
                          </button>
                        ))}
                    </div>
                  </div>
                </div>

                {!cancelled && (
                  <p className="flex items-center gap-1.5 border-t border-dashed border-line px-5 py-2.5 text-[11px] text-muted">
                    <RotateCcw className="h-3.5 w-3.5 shrink-0 text-accent" />
                    در این دمو، لغو سفارش کل مبلغ را به کیف پول نمایشی برمی‌گرداند. بازگشت کالای واقعی تا {toFa(7)} روز پس از تحویل ممکن است.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
