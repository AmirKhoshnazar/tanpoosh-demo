'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, Info, Lock, RefreshCw, ShieldCheck, Smartphone } from 'lucide-react';
import { isValidIranianMobile, normalizeDigits, toFa } from '@/lib/format';
import { useStore } from '@/lib/store';
import { PageLoader } from '@/components/site-shell';

const DEMO_CODE = '123456';

function LoginInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const nextUrl = sp.get('next') || '/account';
  const { hydrated, user, login, toast } = useStore();

  const [step, setStep] = useState<'mobile' | 'code'>('mobile');
  const [mobile, setMobile] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [demoCode, setDemoCode] = useState(DEMO_CODE);
  const [resendLeft, setResendLeft] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step === 'code') {
      codeRef.current?.focus();
    }
  }, [step]);

  useEffect(() => {
    if (resendLeft <= 0) return;
    const t = window.setInterval(() => setResendLeft((v) => Math.max(0, v - 1)), 1000);
    return () => window.clearInterval(t);
  }, [resendLeft]);

  const cleanMobile = useMemo(() => normalizeDigits(mobile).replace(/\D/g, ''), [mobile]);

  if (!hydrated) return <PageLoader label="در حال آماده‌سازی ورود نمایشی…" />;

  if (user) {
    return (
      <div className="container-page flex min-h-[55vh] flex-col items-center justify-center gap-4 py-16 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e8f0e6] text-sage">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <h1 className="section-title">وارد حساب نمایشی‌ات شده‌ای</h1>
        <p className="max-w-md text-sm leading-7 text-muted">
          با شماره‌ی <span dir="ltr" className="font-bold text-ink">{user.mobile}</span> وارد شده‌ای. می‌توانی به پیشخوان بروی یا
          از حساب خارج شوی.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href={nextUrl} className="btn btn-primary">
            ادامه
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <Link href="/account" className="btn btn-outline">
            پیشخوان من
          </Link>
        </div>
      </div>
    );
  }

  const sendCode = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isValidIranianMobile(cleanMobile)) {
      setError('شماره‌ی موبایل را درست وارد کن؛ مثلاً ۰۹۱۲۱۲۳۴۵۶۷.');
      return;
    }
    setMobile(cleanMobile);
    setCode('');
    setDemoCode(DEMO_CODE);
    setStep('code');
    setResendLeft(20);
    toast('کد یک‌بارمصرف نمایشی ساخته شد (پیامک واقعی ارسال نمی‌شود).', 'info');
  };

  const resend = () => {
    setDemoCode(DEMO_CODE);
    setCode('');
    setError('');
    setResendLeft(20);
    toast('کد نمایشی دوباره همان ۱۲۳۴۵۶ است.', 'info');
  };

  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const entered = normalizeDigits(code).replace(/\D/g, '');
    if (entered.length !== 6) {
      setError('کد ۶ رقمی را کامل وارد کن.');
      return;
    }
    if (entered !== demoCode) {
      setError(`کد نمایشی ${toFa(demoCode)} است. این کد در بالای همین صفحه نمایش داده شده.`);
      return;
    }
    login(mobile, name.trim() || undefined);
    toast('ورود نمایشی موفق بود.', 'success');
    router.push(nextUrl);
  };

  const inputMobile = (val: string) => {
    const n = normalizeDigits(val).replace(/\D/g, '').slice(0, 11);
    setMobile(n);
  };

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mx-auto grid max-w-5xl items-stretch gap-6 lg:grid-cols-[1fr_0.9fr]">
        <div className="card p-6 sm:p-9">
          <p className="eyebrow">ورود / ثبت‌نام نمایشی</p>
          <h1 className="section-title mt-3">
            {step === 'mobile' ? 'شماره‌ی موبایلت را وارد کن.' : 'کد ۶ رقمی را وارد کن.'}
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted">
            {step === 'mobile'
              ? 'بدون رمز عبور و بدون پیامک واقعی. شماره‌ی موبایل فقط برای همین دموی نمایشی روی مرورگر خودت ذخیره می‌شود.'
              : 'این یک کد نمایشی است؛ در نسخه‌ی واقعی، کد به پیامک فرستاده می‌شود و فقط یک بار اعتبار دارد.'}
          </p>

          {/* نشانگر مرحله */}
          <div className="mt-6 flex items-center gap-2 text-xs font-bold">
            <span className="flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-paper">۱. شماره موبایل</span>
            <span className="h-px w-6 bg-line" />
            <span className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 ${step === 'code' ? 'bg-ink text-paper' : 'bg-surface text-muted ring-1 ring-line'}`}>
              ۲. کد تأیید
            </span>
          </div>

          {step === 'mobile' ? (
            <form onSubmit={sendCode} className="mt-6 space-y-4" noValidate>
              <div>
                <label className="label" htmlFor="mobile">شماره‌ی موبایل</label>
                <div className="relative">
                  <input
                    id="mobile"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    dir="ltr"
                    value={mobile}
                    onChange={(e) => inputMobile(e.target.value)}
                    placeholder="09121234567"
                    className="field text-left text-base tracking-wider"
                    aria-invalid={Boolean(error)}
                  />
                  <Smartphone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                </div>
                {error && <p className="mt-1.5 text-xs leading-6 text-danger">{error}</p>}
              </div>

              <div>
                <label className="label" htmlFor="name">
                  نام نمایشی <span className="font-normal text-muted">(اختیاری)</span>
                </label>
                <input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="field"
                  placeholder="مثلاً امیر"
                  autoComplete="name"
                />
              </div>

              <button type="submit" className="btn btn-primary btn-lg w-full">
                دریافت کد نمایشی
                <ArrowLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobile('09121234567');
                  setName('امیر');
                  toast('شماره‌ی نمونه پر شد؛ دکمه را بزن تا کد نمایشی را ببینی.', 'info');
                }}
                className="mx-auto block text-xs font-semibold text-accent underline decoration-accent/30 underline-offset-4 hover:text-accent-dark"
              >
                شماره‌ی نمونه را پر کن
              </button>
            </form>
          ) : (
            <form onSubmit={verify} className="mt-6 space-y-4" noValidate>
              <div className="rounded-2xl border border-dashed border-accent/40 bg-accent-soft/60 p-4">
                <p className="flex items-center gap-2 text-xs font-bold text-accent-dark">
                  <Info className="h-4 w-4" />
                  کد تأیید نمایشی تو
                </p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span dir="ltr" className="text-2xl font-black tracking-[0.35em] text-ink">
                    {demoCode}
                  </span>
                  <span className="text-[11px] leading-5 text-ink-soft">
                    به‌جای پیامک واقعی،
                    <br />
                    همین‌جا نمایش داده می‌شود
                  </span>
                </div>
              </div>

              <p className="text-xs text-muted">
                شماره‌ی مقصد: <span dir="ltr" className="font-bold text-ink">{mobile}</span>{' '}
                <button
                  type="button"
                  onClick={() => {
                    setStep('mobile');
                    setError('');
                    setCode('');
                  }}
                  className="mr-1 font-bold text-accent hover:text-accent-dark"
                >
                  ویرایش
                </button>
              </p>

              <div>
                <label className="label" htmlFor="code">کد ۶ رقمی</label>
                <input
                  id="code"
                  ref={codeRef}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  dir="ltr"
                  value={code}
                  onChange={(e) => setCode(normalizeDigits(e.target.value).replace(/\D/g, '').slice(0, 6))}
                  placeholder="------"
                  className="field text-center text-xl tracking-[0.5em]"
                  aria-invalid={Boolean(error)}
                  maxLength={6}
                />
                {error && <p className="mt-1.5 text-xs leading-6 text-danger">{error}</p>}
              </div>

              <button type="submit" className="btn btn-primary btn-lg w-full">
                تأیید و ورود نمایشی
                <ArrowLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setCode(DEMO_CODE)}
                  className="font-bold text-accent underline decoration-accent/30 underline-offset-4 hover:text-accent-dark"
                >
                  پر کردن خودکار کد {toFa(DEMO_CODE)}
                </button>
                <button
                  type="button"
                  onClick={resend}
                  disabled={resendLeft > 0}
                  className="inline-flex items-center gap-1.5 font-semibold text-ink-soft disabled:opacity-45"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {resendLeft > 0 ? `ارسال مجدد تا ${toFa(resendLeft)} ثانیه` : 'ارسال مجدد کد نمایشی'}
                </button>
              </div>
            </form>
          )}
        </div>

        <aside className="flex flex-col justify-between gap-6 rounded-[26px] bg-ink p-7 text-paper sm:p-9">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-paper/15 bg-paper/5 px-3 py-1 text-[11px] font-semibold text-paper/80">
              <Lock className="h-3.5 w-3.5 text-accent-soft" />
              امنیت نمایشی
            </span>
            <h2 className="mt-4 text-2xl font-black leading-[1.6]">چرا ورود با کد یک‌بارمصرف؟</h2>
            <p className="mt-3 text-sm leading-7 text-paper/65">
              چون نه رمزی لازم است نه ایمیلی؛ فقط شماره‌ی موبایل. در این دمو، کد به‌جای پیامک در همان صفحه نشان داده می‌شود تا
              جریان کامل را بدون سرویس واقعی امتحان کنی.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-paper/75">
              {[
                'کیف پول نمایشی با ۵۰۰٬۰۰۰ تومان اعتبار هدیه',
                'پیگیری سفارش‌های نمایشی و امکان لغو با برگشت وجه',
                'دو پرو مجازی رایگان در اتاق پرو خصوصی',
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-paper/10 bg-paper/5 p-4 text-xs leading-6 text-paper/60">
            اطلاعات حساب و کد تأیید فقط در حافظه‌ی مرورگر خودت (localStorage) می‌ماند و به هیچ سروری فرستاده نمی‌شود.
          </div>
        </aside>
      </div>

      <p className="mx-auto mt-6 max-w-5xl text-center text-xs text-muted">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-ink">
          <ArrowRight className="h-3.5 w-3.5" />
          بازگشت به صفحه‌ی اصلی
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader label="در حال آماده‌سازی ورود نمایشی…" />}>
      <LoginInner />
    </Suspense>
  );
}
