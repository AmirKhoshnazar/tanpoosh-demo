'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Clock,
  LogOut,
  Package,
  Pencil,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  Wallet,
  X,
} from 'lucide-react';
import { TRYON_FREE_ATTEMPTS, TRYON_PRICE_TOMAN } from '@/lib/catalog';
import { formatJalaliDateTime, formatRial, formatToman, maskMobile, toFa } from '@/lib/format';
import { useStore } from '@/lib/store';
import { AccountTabs, NeedLogin } from '@/components/account-shell';
import { PageLoader } from '@/components/site-shell';

export default function AccountPage() {
  const { hydrated, user, logout, updateProfile, orders, tryOnJobs, freeTryOnsUsed, walletToman, cartCount, toast } = useStore();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [wasLoggedIn, setWasLoggedIn] = useState(false);

  useEffect(() => {
    if (user) setWasLoggedIn(true);
  }, [user]);

  if (!hydrated) return <PageLoader label="در حال خواندن حساب…" />;

  if (!user) {
    return (
      <NeedLogin
        title={wasLoggedIn ? 'از حساب نمایشی خارج شدی' : 'برای دیدن پیشخوان وارد شو'}
        description="سفارش‌ها، کیف پول و سابقه‌ی پروهای نمایشی‌ات در همین مرورگر نگه داشته می‌شوند. با کد یک‌بارمصرف نمایشی وارد شو."
      />
    );
  }

  const activeOrders = orders.filter((o) => o.status === 'paid');
  const totalSpent = orders.filter((o) => o.status === 'paid').reduce((s, o) => s + o.totalRial, 0);
  const freeLeft = Math.max(0, TRYON_FREE_ATTEMPTS - freeTryOnsUsed);
  const lastOrder = orders[0];

  const startEdit = () => {
    setName(user.name);
    setEditing(true);
  };

  const saveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast('نام را کامل‌تر وارد کن.', 'error');
      return;
    }
    updateProfile(name);
    setEditing(false);
    toast('نام نمایشی‌ات به‌روز شد.', 'success');
  };

  return (
    <div className="container-page pt-8">
      <nav className="flex items-center gap-1.5 text-xs text-muted" aria-label="مسیر صفحه">
        <Link href="/" className="hover:text-ink">خانه</Link>
        <span>/</span>
        <span className="text-ink-soft">حساب من</span>
      </nav>

      <div className="mt-4 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ink text-2xl font-black text-paper">
            {user.name.trim().charAt(0) || 'ت'}
          </span>
          <div>
            <p className="eyebrow">پیشخوان</p>
            <h1 className="section-title mt-1.5 !text-[1.7rem] sm:!text-[2.1rem]">سلام، {user.name}</h1>
            <p className="mt-1 text-xs text-muted">
              <span dir="ltr">{maskMobile(user.mobile)}</span> · ورود نمایشی
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            toast('از حساب نمایشی خارج شدی.', 'info');
          }}
          className="btn btn-light btn-sm"
        >
          <LogOut className="h-4 w-4" />
          خروج از حساب
        </button>
      </div>

      <div className="mt-6">
        <AccountTabs />
      </div>

      {/* آمار */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card p-4 sm:p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
            <Wallet className="h-4 w-4" />
          </span>
          <p className="mt-3 text-xs text-muted">موجودی کیف پول نمایشی</p>
          <p className="mt-0.5 text-lg font-black text-ink sm:text-xl">{formatToman(walletToman)}</p>
          <Link href="/account/wallet" className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-accent hover:text-accent-dark">
            مدیریت کیف پول <ArrowLeft className="h-3 w-3" />
          </Link>
        </div>
        <div className="card p-4 sm:p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8f0e6] text-sage">
            <Package className="h-4 w-4" />
          </span>
          <p className="mt-3 text-xs text-muted">سفارش‌های فعال</p>
          <p className="mt-0.5 text-lg font-black text-ink sm:text-xl">{toFa(activeOrders.length)} سفارش</p>
          <Link href="/account/orders" className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-accent hover:text-accent-dark">
            همه‌ی سفارش‌ها <ArrowLeft className="h-3 w-3" />
          </Link>
        </div>
        <div className="card p-4 sm:p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
            <Sparkles className="h-4 w-4" />
          </span>
          <p className="mt-3 text-xs text-muted">پروهای رایگان باقی‌مانده</p>
          <p className="mt-0.5 text-lg font-black text-ink sm:text-xl">
            {freeLeft > 0 ? `${toFa(freeLeft)} از ${toFa(TRYON_FREE_ATTEMPTS)}` : 'تمام شده'}
          </p>
          <Link href="/try-on" className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-accent hover:text-accent-dark">
            {freeLeft > 0 ? 'رفتن به اتاق پرو' : `هر پرو ${formatToman(TRYON_PRICE_TOMAN)}`} <ArrowLeft className="h-3 w-3" />
          </Link>
        </div>
        <div className="card p-4 sm:p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sand text-ink-soft">
            <Check className="h-4 w-4" />
          </span>
          <p className="mt-3 text-xs text-muted">مجموع خرید نمایشی</p>
          <p className="mt-0.5 text-lg font-black text-ink sm:text-xl">{formatRial(totalSpent)}</p>
          <p className="mt-1 text-[11px] text-muted">{toFa(cartCount)} قلم در سبد خرید</p>
        </div>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        {/* پروفایل */}
        <section className="card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <UserIcon className="h-5 w-5 text-accent" />
              اطلاعات حساب
            </h2>
            {!editing && (
              <button type="button" onClick={startEdit} className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:text-accent-dark">
                <Pencil className="h-3.5 w-3.5" />
                ویرایش نام
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={saveName} className="mt-4 space-y-3">
              <div>
                <label className="label" htmlFor="acc-name">نام نمایشی</label>
                <input id="acc-name" value={name} onChange={(e) => setName(e.target.value)} className="field" autoFocus />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn btn-primary btn-sm">
                  <Check className="h-4 w-4" /> ذخیره
                </button>
                <button type="button" onClick={() => setEditing(false)} className="btn btn-light btn-sm">
                  <X className="h-4 w-4" /> انصراف
                </button>
              </div>
            </form>
          ) : (
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-dashed border-line pb-3">
                <dt className="text-muted">نام نمایشی</dt>
                <dd className="font-bold text-ink">{user.name}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-line pb-3">
                <dt className="text-muted">شماره‌ی موبایل</dt>
                <dd className="font-bold text-ink" dir="ltr">{user.mobile}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">روش ورود</dt>
                <dd className="font-bold text-ink">کد یک‌بارمصرف نمایشی</dd>
              </div>
            </dl>
          )}

          <p className="mt-5 rounded-2xl border border-dashed border-line bg-paper/70 px-4 py-3 text-[11px] leading-6 text-muted">
            این حساب واقعی نیست و فقط در حافظه‌ی مرورگر همین دستگاه ذخیره می‌شود. با بازنشانی دمو از پایین صفحه، همه‌چیز پاک
            می‌شود.
          </p>
        </section>

        {/* سفارش آخر */}
        <section className="card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <Clock className="h-5 w-5 text-accent" />
              آخرین سفارش
            </h2>
            <Link href="/account/orders" className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:text-accent-dark">
              همه <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          {lastOrder ? (
            <Link href={`/order?id=${encodeURIComponent(lastOrder.id)}`} className="mt-4 block rounded-2xl border border-line bg-paper p-4 transition-colors hover:border-ink/30 hover:bg-white">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-sm font-extrabold text-ink" dir="ltr">{lastOrder.id}</span>
                <span
                  className={`pill ${
                    lastOrder.status === 'paid' ? 'bg-[#e8f0e6] text-sage' : 'bg-sand text-muted'
                  }`}
                >
                  {lastOrder.status === 'paid' ? 'پرداخت‌شده (نمایشی)' : 'لغوشده'}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted">{formatJalaliDateTime(lastOrder.createdAt)}</p>
              <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                <span className="text-ink-soft">
                  {toFa(lastOrder.items.reduce((n, it) => n + it.qty, 0))} قلم · {lastOrder.shippingTitle}
                </span>
                <span className="font-black text-ink">{formatRial(lastOrder.totalRial)}</span>
              </div>
            </Link>
          ) : (
            <div className="mt-4 flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-paper/60 px-5 py-9 text-center">
              <Package className="h-7 w-7 text-muted" />
              <p className="text-sm font-bold text-ink">هنوز سفارشی ثبت نکرده‌ای</p>
              <p className="max-w-xs text-xs leading-6 text-muted">از فروشگاه یا ست‌های آماده انتخاب کن و خرید نمایشی‌ات را کامل کن.</p>
              <Link href="/shop" className="btn btn-dark btn-sm mt-1">
                رفتن به فروشگاه
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/cart" className="btn btn-light btn-sm">
              سبد خرید ({toFa(cartCount)})
            </Link>
            <Link href="/try-on" className="btn btn-light btn-sm">
              <Sparkles className="h-4 w-4 text-accent" />
              اتاق پرو
            </Link>
            <Link href="/account/wallet" className="btn btn-light btn-sm">
              <Wallet className="h-4 w-4 text-accent" />
              کیف پول
            </Link>
          </div>
        </section>
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-sage/25 bg-[#f2f7f1] px-5 py-4 text-xs leading-6 text-ink-soft">
        <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-sage" />
        <p>
          این پیشخوان نمایشی است؛ سفارش‌ها، پرداخت‌ها و پروهای مجازی واقعی نیستند و هیچ اطلاعاتی به سرور فرستاده نمی‌شود. آخرین
          پروهای ثبت‌شده: {toFa(tryOnJobs.length)} مورد.
        </p>
      </div>
    </div>
  );
}
