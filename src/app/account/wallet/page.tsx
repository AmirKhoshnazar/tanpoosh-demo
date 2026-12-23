'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  CreditCard,
  Gift,
  Info,
  Plus,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { INITIAL_WALLET_TOMAN } from '@/lib/catalog';
import { formatJalaliDateTime, formatNumber, formatToman, normalizeDigits } from '@/lib/format';
import { useStore, type LedgerKind } from '@/lib/store';
import { AccountTabs, NeedLogin } from '@/components/account-shell';
import { PageLoader } from '@/components/site-shell';

const TOP_UPS = [200_000, 500_000, 1_000_000];

const KIND_META: Record<LedgerKind, { label: string; icon: React.ElementType; tone: string }> = {
  gift: { label: 'هدیه', icon: Gift, tone: 'bg-accent-soft text-accent-dark' },
  charge: { label: 'شارژ نمایشی', icon: Plus, tone: 'bg-[#e8f0e6] text-sage' },
  tryon: { label: 'پرو مجازی', icon: Sparkles, tone: 'bg-sand text-ink-soft' },
  refund: { label: 'بازگشت وجه', icon: ArrowDownLeft, tone: 'bg-[#e8f0e6] text-sage' },
  order: { label: 'سفارش', icon: ArrowUpRight, tone: 'bg-accent-soft text-accent-dark' },
};

export default function WalletPage() {
  const { hydrated, user, walletToman, ledger, topUpWallet, toast } = useStore();
  const [custom, setCustom] = useState('');
  const [gatewayAmount, setGatewayAmount] = useState<number | null>(null);
  const [filter, setFilter] = useState<'all' | 'in' | 'out'>('all');

  const filtered = useMemo(() => {
    if (filter === 'in') return ledger.filter((e) => e.amountToman > 0);
    if (filter === 'out') return ledger.filter((e) => e.amountToman < 0);
    return ledger;
  }, [ledger, filter]);

  const totals = useMemo(() => {
    const credit = ledger.filter((e) => e.amountToman > 0).reduce((s, e) => s + e.amountToman, 0);
    const debit = ledger.filter((e) => e.amountToman < 0).reduce((s, e) => s + Math.abs(e.amountToman), 0);
    return { credit, debit };
  }, [ledger]);

  if (!hydrated) return <PageLoader label="در حال خواندن کیف پول…" />;

  if (!user) {
    return (
      <NeedLogin
        title="برای دیدن کیف پول وارد شو"
        description="کیف پول نمایشی تو با ۵۰۰٬۰۰۰ تومان اعتبار هدیه شروع می‌شود. با ورود نمایشی می‌توانی موجودی، تراکنش‌ها و شارژ نمایشی را ببینی."
      />
    );
  }

  const startTopUp = (amount: number) => {
    if (!Number.isFinite(amount) || amount < 10_000) {
      toast('حداقل مبلغ شارژ نمایشی ۱۰٬۰۰۰ تومان است.', 'error');
      return;
    }
    if (amount > 5_000_000) {
      toast('برای این دمو حداکثر شارژ نمایشی هر بار ۵٬۰۰۰٬۰۰۰ تومان است.', 'error');
      return;
    }
    setGatewayAmount(Math.round(amount));
  };

  const confirmTopUp = () => {
    if (!gatewayAmount) return;
    topUpWallet(gatewayAmount, 'شارژ نمایشی کیف پول (درگاه شبیه‌سازی‌شده)');
    toast(`${formatToman(gatewayAmount)} به کیف پول نمایشی اضافه شد.`, 'success');
    setGatewayAmount(null);
    setCustom('');
  };

  const customAmount = Number(normalizeDigits(custom).replace(/\D/g, ''));

  return (
    <div className="container-page pt-8">
      <nav className="flex items-center gap-1.5 text-xs text-muted" aria-label="مسیر صفحه">
        <Link href="/account" className="hover:text-ink">حساب من</Link>
        <span>/</span>
        <span className="text-ink-soft">کیف پول</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">کیف پول نمایشی</p>
          <h1 className="section-title mt-2">اعتبار و تراکنش‌ها</h1>
        </div>
        <p className="text-xs text-muted">اعتبار اولیه‌ی هدیه: {formatToman(INITIAL_WALLET_TOMAN)}</p>
      </div>

      <div className="mt-6">
        <AccountTabs />
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        {/* موجودی و شارژ */}
        <div className="space-y-5">
          <section className="relative overflow-hidden rounded-[26px] bg-ink p-6 text-paper sm:p-7">
            <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-accent/40 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -right-10 h-52 w-52 rounded-full bg-[#5d7a63]/25 blur-3xl" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-paper/70">
                  <Wallet className="h-4 w-4 text-accent-soft" />
                  موجودی کیف پول نمایشی
                </span>
                <span className="rounded-full border border-paper/15 px-2.5 py-0.5 text-[10px] font-bold text-paper/70">بدون پول واقعی</span>
              </div>
              <p className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">{formatToman(walletToman)}</p>
              <p className="mt-2 text-xs leading-6 text-paper/60">
                قابل استفاده برای پرداخت سفارش‌های نمایشی و پروهای مجازی ({formatToman(15_000)} برای هر پرو بعد از دو پروی رایگان).
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-paper/10 bg-paper/[0.06] px-4 py-3">
                  <p className="flex items-center gap-1.5 text-[11px] text-paper/60">
                    <ArrowDownLeft className="h-3.5 w-3.5 text-accent-soft" /> مجموع اعتبار
                  </p>
                  <p className="mt-1 text-sm font-extrabold">{formatToman(totals.credit)}</p>
                </div>
                <div className="rounded-2xl border border-paper/10 bg-paper/[0.06] px-4 py-3">
                  <p className="flex items-center gap-1.5 text-[11px] text-paper/60">
                    <ArrowUpRight className="h-3.5 w-3.5 text-accent-soft" /> مجموع مصرف
                  </p>
                  <p className="mt-1 text-sm font-extrabold">{formatToman(totals.debit)}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-extrabold">
              <CreditCard className="h-5 w-5 text-accent" />
              شارژ نمایشی کیف پول
            </h2>
            <p className="mt-1.5 text-xs leading-6 text-muted">
              برای امتحان‌کردن جریان پرداخت، موجودی نمایشی اضافه کن. این کار فقط یک عدد در مرورگر خودت است و به هیچ درگاهی وصل
              نمی‌شود.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {TOP_UPS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => startTopUp(amount)}
                  className="rounded-2xl border border-line bg-surface px-2 py-3 text-center transition-colors hover:border-ink/40 hover:bg-white"
                >
                  <span className="block text-sm font-extrabold text-ink">{formatNumber(amount)}</span>
                  <span className="mt-0.5 block text-[10px] text-muted">تومان</span>
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                startTopUp(customAmount);
              }}
              className="mt-3 flex gap-2"
            >
              <div className="relative flex-1">
                <input
                  inputMode="numeric"
                  dir="ltr"
                  value={custom}
                  onChange={(e) => setCustom(normalizeDigits(e.target.value).replace(/\D/g, '').slice(0, 8))}
                  placeholder="مبلغ دلخواه (تومان)"
                  className="field !min-h-[44px] text-left text-sm"
                  aria-label="مبلغ دلخواه شارژ نمایشی به تومان"
                />
              </div>
              <button type="submit" className="btn btn-dark btn-sm h-11 shrink-0">
                <Plus className="h-4 w-4" />
                شارژ نمایشی
              </button>
            </form>
            <p className="mt-3 flex items-start gap-2 text-[11px] leading-6 text-muted">
              <Info className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" />
              مبلغ هر شارژ نمایشی بین ۱۰٬۰۰۰ تا ۵٬۰۰۰٬۰۰۰ تومان است. در نسخه‌ی واقعی، این مرحله به درگاه بانکی متصل می‌شود.
            </p>
          </section>
        </div>

        {/* تراکنش‌ها */}
        <section className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold">تراکنش‌های کیف پول</h2>
            <div className="flex items-center gap-1.5 rounded-full bg-paper p-1 ring-1 ring-line">
              {(
                [
                  { key: 'all', label: 'همه' },
                  { key: 'in', label: 'اعتبار' },
                  { key: 'out', label: 'مصرف' },
                ] as const
              ).map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                    filter === f.key ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="mt-8 rounded-2xl border border-dashed border-line bg-paper/60 px-5 py-10 text-center text-sm text-muted">
              تراکنشی در این دسته نیست.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {filtered.map((entry) => {
                const meta = KIND_META[entry.kind] ?? KIND_META.charge;
                const Icon = meta.icon;
                const positive = entry.amountToman > 0;
                return (
                  <li key={entry.id} className="flex items-center gap-3.5 py-3.5 first:pt-2 last:pb-0">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.tone}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-ink">{entry.title}</p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {meta.label} · {formatJalaliDateTime(entry.createdAt)}
                      </p>
                    </div>
                    <span className={`shrink-0 text-sm font-extrabold ${positive ? 'text-sage' : 'text-ink'}`} dir="ltr">
                      {positive ? '+' : '−'}
                      {formatToman(Math.abs(entry.amountToman))}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          <p className="mt-5 rounded-2xl border border-dashed border-line bg-paper/70 px-4 py-3 text-[11px] leading-6 text-muted">
            همه‌ی مبالغ به تومان و نمایشی‌اند. تراکنش‌های لغو سفارش و بازگشت وجه پرو هم در همین دفتر ثبت می‌شوند.
          </p>
        </section>
      </div>

      <div className="mt-8">
        <Link href="/shop" className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-accent">
          <ArrowLeft className="h-4 w-4" />
          رفتن به فروشگاه و خرید نمایشی
        </Link>
      </div>

      {/* مودال درگاه نمایشی شارژ */}
      {gatewayAmount !== null && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="درگاه نمایشی شارژ کیف پول">
          <button type="button" className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={() => setGatewayAmount(null)} aria-label="بستن" />
          <div className="relative w-full max-w-sm animate-fade-up overflow-hidden rounded-[26px] border border-line bg-surface shadow-float">
            <div className="bg-ink px-5 py-4 text-paper">
              <p className="text-sm font-extrabold">درگاه پرداخت نمایشی · شارژ کیف پول</p>
              <p className="mt-0.5 text-[10px] text-paper/60">بدون تراکنش واقعی؛ فقط برای امتحان دمو</p>
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between rounded-2xl bg-paper px-4 py-3 ring-1 ring-line">
                <span className="text-xs text-muted">مبلغ شارژ نمایشی</span>
                <span className="text-lg font-black text-ink">{formatToman(gatewayAmount)}</span>
              </div>
              <p className="mt-4 rounded-2xl bg-accent-soft/60 px-4 py-3 text-xs leading-6 text-ink-soft">
                در نسخه‌ی واقعی به درگاه بانکی می‌رفتی. در این دمو با تأیید زیر، موجودی کیف پول نمایشی‌ات فوراً افزایش می‌یابد.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button type="button" onClick={confirmTopUp} className="btn btn-primary h-11">
                  تأیید و افزایش موجودی
                </button>
                <button type="button" onClick={() => setGatewayAmount(null)} className="btn btn-light h-11">
                  انصراف
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
