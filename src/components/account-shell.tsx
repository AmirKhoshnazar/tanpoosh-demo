'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, LayoutDashboard, Lock, Package, Wallet } from 'lucide-react';
import { useStore } from '@/lib/store';

const TABS = [
  { href: '/account', label: 'پیشخوان', icon: LayoutDashboard },
  { href: '/account/orders', label: 'سفارش‌های من', icon: Package },
  { href: '/account/wallet', label: 'کیف پول', icon: Wallet },
];

export function AccountTabs() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-2 overflow-x-auto pb-1 no-scrollbar" aria-label="بخش‌های حساب">
      {TABS.map((t) => {
        const active = t.href === '/account' ? pathname === '/account' : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
              active ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-ink-soft hover:bg-white'
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function NeedLogin({ title, description }: { title: string; description: string }) {
  return (
    <div className="container-page flex min-h-[55vh] flex-col items-center justify-center gap-5 py-16 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-surface text-accent ring-1 ring-line">
        <Lock className="h-9 w-9" />
      </span>
      <div>
        <h1 className="section-title">{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">{description}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/login?next=/account" className="btn btn-primary">
          ورود / ثبت‌نام نمایشی
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <Link href="/" className="btn btn-outline">
          بازگشت به خانه
        </Link>
      </div>
      <p className="max-w-sm text-[11px] leading-6 text-muted">
        ورود با شماره‌ی موبایل و کد یک‌بارمصرف نمایشی انجام می‌شود؛ پیامک واقعی ارسال نمی‌شود.
      </p>
    </div>
  );
}

export function useRequireUser() {
  const store = useStore();
  return { ...store, ready: store.hydrated, isLoggedIn: Boolean(store.user) };
}
