'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  Home,
  Info,
  LogIn,
  Menu,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  User as UserIcon,
  Wallet,
  X,
} from 'lucide-react';
import { DEMO_BANNER } from '@/lib/catalog';
import { formatToman } from '@/lib/format';
import { useStore } from '@/lib/store';

export const NAV_LINKS = [
  { href: '/', label: 'خانه' },
  { href: '/shop', label: 'فروشگاه' },
  { href: '/collections', label: 'کالکشن‌ها' },
  { href: '/looks', label: 'ست‌ها' },
  { href: '/try-on', label: 'اتاق پرو' },
  { href: '/about', label: 'داستان ما' },
];

export function DemoBanner() {
  return (
    <div className="fixed inset-x-0 top-0 z-50 flex h-[var(--demo-h)] items-center justify-center gap-2.5 bg-ink px-3 text-[11px] font-medium text-paper sm:text-xs">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
      </span>
      <span className="font-semibold tracking-wide">{DEMO_BANNER}</span>
      <span className="hidden text-paper/60 md:inline">· همه‌ی قیمت‌ها، موجودی‌ها و تصاویر نمونه‌اند</span>
      <Link href="/faq" className="mr-1 hidden text-paper/80 underline decoration-paper/30 underline-offset-4 hover:text-white sm:inline">
        جزئیات
      </Link>
    </div>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="تن‌پوش — صفحه‌ی اصلی">
      <span
        className={`relative flex h-10 w-10 items-center justify-center rounded-full text-lg font-black transition-transform duration-300 group-hover:-rotate-6 ${
          dark ? 'bg-paper text-ink' : 'bg-ink text-paper'
        }`}
        style={{ fontFamily: 'var(--font-estedad)' }}
      >
        ت
        <span className="absolute -bottom-0.5 -left-0.5 h-3 w-3 rounded-full border-2 border-paper bg-accent transition-transform group-hover:scale-125" />
      </span>
      <span className="leading-tight">
        <span className={`block text-xl font-black ${dark ? 'text-paper' : 'text-ink'}`} style={{ fontFamily: 'var(--font-estedad)' }}>
          تَن‌پوش
        </span>
        <span className={`block text-[10px] font-medium tracking-wide ${dark ? 'text-paper/60' : 'text-muted'}`}>کمد کوچک، ست‌های تمام‌وقت</span>
      </span>
    </Link>
  );
}

function IconBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -top-1.5 -left-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold leading-none text-white">
      {count.toLocaleString('fa-IR')}
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { cartCount, hydrated, user, walletToman, logout } = useStore();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <>
      <header
        className={`sticky top-[var(--demo-h)] z-40 border-b transition-colors duration-300 ${
          scrolled ? 'border-line/80 bg-paper/90 backdrop-blur-md' : 'border-transparent bg-paper'
        }`}
      >
        <div className="container-page flex h-[var(--header-h)] items-center justify-between gap-3">
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink hover:bg-white"
              aria-label="باز کردن منو"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>

          <Logo />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="ناوبری اصلی">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
                    active ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-ink/5'
                  }`}
                >
                  {link.label}
                  {link.href === '/try-on' && !active && (
                    <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/shop"
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-transparent text-ink-soft transition-colors hover:border-line hover:bg-surface sm:flex"
              aria-label="جست‌وجوی محصولات"
            >
              <Search className="h-[18px] w-[18px]" />
            </Link>

            <Link
              href="/account/wallet"
              className="hidden items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-2 text-xs font-bold text-ink transition-colors hover:bg-white xl:inline-flex"
              title="کیف پول نمایشی"
            >
              <Wallet className="h-4 w-4 text-accent" />
              {hydrated ? formatToman(walletToman) : 'کیف پول'}
            </Link>

            <Link
              href="/cart"
              className={`relative flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
                pathname.startsWith('/cart') ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-ink hover:bg-white'
              }`}
              aria-label="سبد خرید"
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              <span className="hidden sm:inline">سبد</span>
              {hydrated && <IconBadge count={cartCount} />}
            </Link>

            {hydrated && user ? (
              <div className="hidden items-center gap-1.5 md:flex">
                <Link
                  href="/account"
                  className={`flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
                    pathname.startsWith('/account') ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-ink hover:bg-white'
                  }`}
                >
                  <UserIcon className="h-[18px] w-[18px]" />
                  <span className="max-w-24 truncate">{user.name}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                  }}
                  className="hidden h-10 rounded-full px-2.5 text-xs font-medium text-muted hover:text-ink xl:block"
                  title="خروج از حساب"
                >
                  خروج
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-paper transition-colors hover:bg-ink-soft md:inline-flex"
              >
                <LogIn className="h-4 w-4" />
                ورود
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* کشوی منوی موبایل */}
      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="بستن منو"
            className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm animate-fade-in flex-col bg-paper shadow-float">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <Logo />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface"
                aria-label="بستن"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <nav className="space-y-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 text-base font-bold transition-colors ${
                      isActive(link.href) ? 'bg-ink text-paper' : 'text-ink hover:bg-white'
                    }`}
                  >
                    {link.label}
                    <ChevronLeft className="h-4 w-4 opacity-60" />
                  </Link>
                ))}
              </nav>

              <div className="mt-6 space-y-2.5">
                {hydrated && user ? (
                  <>
                    <div className="rounded-2xl border border-line bg-surface p-4">
                      <p className="text-xs text-muted">وارد شده با</p>
                      <p className="mt-0.5 font-bold">{user.name}</p>
                      <p className="text-xs text-muted" dir="ltr">
                        {user.mobile}
                      </p>
                    </div>
                    <Link href="/account" className="btn btn-dark w-full">
                      <UserIcon className="h-4 w-4" /> حساب کاربری
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setOpen(false);
                      }}
                      className="btn btn-light w-full"
                    >
                      خروج از حساب
                    </button>
                  </>
                ) : (
                  <Link href="/login" className="btn btn-primary w-full">
                    <LogIn className="h-4 w-4" /> ورود / ثبت‌نام با کد یک‌بارمصرف
                  </Link>
                )}
                <Link href="/account/wallet" className="btn btn-light w-full">
                  <Wallet className="h-4 w-4 text-accent" />
                  کیف پول: {hydrated ? formatToman(walletToman) : '—'}
                </Link>
              </div>
            </div>
            <p className="border-t border-line px-5 py-4 text-[11px] leading-6 text-muted">
              این یک دموی نمایشی است؛ پرداخت، پیامک و پرو مجازی واقعی نیستند و اطلاعات فقط در همین مرورگر ذخیره می‌شود.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  const { cartCount, hydrated, user } = useStore();

  const items = [
    { href: '/', label: 'خانه', icon: Home, match: (p: string) => p === '/' },
    { href: '/shop', label: 'فروشگاه', icon: Store, match: (p: string) => p.startsWith('/shop') || p.startsWith('/product') || p.startsWith('/collections') },
    { href: '/try-on', label: 'اتاق پرو', icon: Sparkles, center: true, match: (p: string) => p.startsWith('/try-on') },
    { href: '/cart', label: 'سبد', icon: ShoppingBag, badge: hydrated ? cartCount : 0, match: (p: string) => p.startsWith('/cart') },
    { href: user ? '/account' : '/login', label: user ? 'حساب' : 'ورود', icon: UserIcon, match: (p: string) => p.startsWith('/account') || p.startsWith('/login') },
  ];

  return (
    <nav
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur-md md:hidden"
      aria-label="ناوبری موبایل"
    >
      <div className="grid h-[var(--mobile-nav-h)] grid-cols-5">
        {items.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          if (item.center) {
            return (
              <Link key={item.href} href={item.href} className="relative flex flex-col items-center justify-end pb-1.5">
                <span
                  className={`absolute -top-5 flex h-14 w-14 items-center justify-center rounded-full border-4 border-paper shadow-lift transition-transform active:scale-95 ${
                    active ? 'bg-accent-dark text-white' : 'bg-accent text-white'
                  }`}
                >
                  <Sparkles className="h-6 w-6" />
                </span>
                <span className={`text-[11px] font-bold ${active ? 'text-accent' : 'text-ink-soft'}`}>{item.label}</span>
              </Link>
            );
          }
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                active ? 'text-accent' : 'text-muted'
              }`}
            >
              <span className="relative">
                <Icon className="h-[21px] w-[21px]" />
                {'badge' in item && item.badge ? (
                  <span className="absolute -top-1.5 -left-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-none text-white">
                    {Number(item.badge).toLocaleString('fa-IR')}
                  </span>
                ) : null}
              </span>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function ResetDemoButton({ dark = false }: { dark?: boolean }) {
  const { resetDemo } = useStore();
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => {
          setConfirming(true);
          window.setTimeout(() => setConfirming(false), 4000);
        }}
        className={`inline-flex items-center gap-1.5 text-xs underline-offset-4 hover:underline ${dark ? 'text-paper/60 hover:text-paper' : 'text-muted hover:text-ink'}`}
      >
        <RotateCcw className="h-3.5 w-3.5" />
        بازنشانی دمو
      </button>
    );
  }
  return (
    <span className="inline-flex items-center gap-2 text-xs">
      <span className={dark ? 'text-paper/80' : 'text-ink'}>مطمئنی؟ سبد، سفارش‌ها و کیف پول پاک می‌شوند.</span>
      <button
        type="button"
        onClick={() => {
          resetDemo();
          setConfirming(false);
        }}
        className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-white"
      >
        بله، بازنشانی
      </button>
      <button type="button" onClick={() => setConfirming(false)} className={`text-[11px] ${dark ? 'text-paper/60' : 'text-muted'}`}>
        انصراف
      </button>
    </span>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-paper">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-sm text-sm leading-7 text-paper/65">
            تن‌پوش یک کمد کپسولی پوشاک مردانه است: تعداد کمتری لباس، با کیفیت بالاتر، که با هم ست می‌شوند. این نسخه یک
            <span className="text-paper"> دموی نمایشی </span>
            است و پرداخت، پیامک، پایگاه‌داده و پرو مجازی واقعی ندارد.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-full border border-paper/15 px-3 py-1 text-[11px] text-paper/70">بدون پایگاه‌داده</span>
            <span className="rounded-full border border-paper/15 px-3 py-1 text-[11px] text-paper/70">بدون پرداخت واقعی</span>
            <span className="rounded-full border border-paper/15 px-3 py-1 text-[11px] text-paper/70">پرو نمایشی</span>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold text-paper">فروشگاه</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-paper/65">
            <li><Link className="hover:text-paper" href="/shop">همه‌ی محصولات</Link></li>
            <li><Link className="hover:text-paper" href="/collections">کالکشن‌ها</Link></li>
            <li><Link className="hover:text-paper" href="/looks">ست‌های آماده</Link></li>
            <li><Link className="hover:text-paper" href="/shop?sort=price-asc">ارزان‌ترین‌ها</Link></li>
            <li><Link className="hover:text-paper" href="/try-on">اتاق پرو خصوصی</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-paper">حساب من</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-paper/65">
            <li><Link className="hover:text-paper" href="/login">ورود با کد یک‌بارمصرف</Link></li>
            <li><Link className="hover:text-paper" href="/account">پیشخوان</Link></li>
            <li><Link className="hover:text-paper" href="/account/orders">سفارش‌های من</Link></li>
            <li><Link className="hover:text-paper" href="/account/wallet">کیف پول</Link></li>
            <li><Link className="hover:text-paper" href="/cart">سبد خرید</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-paper">راهنما</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-paper/65">
            <li><Link className="hover:text-paper" href="/about">داستان تن‌پوش</Link></li>
            <li><Link className="hover:text-paper" href="/faq">ارسال، بازگشت و راهنما</Link></li>
            <li><Link className="hover:text-paper" href="/faq#tryon">حریم خصوصی اتاق پرو</Link></li>
            <li><Link className="hover:text-paper" href="/faq#wallet">کیف پول و پرداخت</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-paper/10">
        <div className="container-page flex flex-col items-start justify-between gap-3 py-5 text-xs text-paper/50 sm:flex-row sm:items-center">
          <p>© ۱۴۰۵ تن‌پوش — دموی نمایشی. تصاویر از Unsplash برای نمایش استفاده شده‌اند.</p>
          <ResetDemoButton dark />
        </div>
      </div>
    </footer>
  );
}

export function Toaster() {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[100] flex flex-col items-center gap-2 px-4 md:bottom-8">
      {toasts.map((t) => {
        const Icon = t.tone === 'success' ? CheckCircle2 : t.tone === 'error' ? AlertCircle : Info;
        const toneClass =
          t.tone === 'success'
            ? 'border-sage/30 bg-[#f2f7f1] text-[#2c5139]'
            : t.tone === 'error'
              ? 'border-danger/30 bg-[#fcf1ef] text-[#8c211a]'
              : 'border-line bg-surface text-ink';
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => dismissToast(t.id)}
            className={`pointer-events-auto flex max-w-md animate-fade-up items-start gap-2.5 rounded-2xl border px-4 py-3 text-right text-sm font-medium shadow-lift ${toneClass}`}
          >
            <Icon className="mt-0.5 h-5 w-5 shrink-0" />
            <span className="leading-6">{t.message}</span>
          </button>
        );
      })}
    </div>
  );
}

export function PageLoader({ label = 'در حال بارگذاری…' }: { label?: string }) {
  return (
    <div className="container-page flex min-h-[50vh] flex-col items-center justify-center gap-3 py-20 text-muted">
      <span className="h-9 w-9 animate-spin rounded-full border-2 border-line border-t-accent" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
