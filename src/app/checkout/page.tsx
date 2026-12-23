'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from '@/components/app-image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Check,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import {
  FREE_SHIPPING_THRESHOLD_TOMAN,
  SHIPPING_METHODS,
  getProduct,
  productImage,
  type ShippingMethod,
} from '@/lib/catalog';
import { formatRial, formatToman, isValidIranianMobile, normalizeDigits, rialToToman, toFa, tomanToRial } from '@/lib/format';
import { useStore, type Address } from '@/lib/store';
import { PageLoader } from '@/components/site-shell';

const PROVINCES = [
  'تهران', 'البرز', 'اصفهان', 'فارس', 'خراسان رضوی', 'آذربایجان شرقی', 'آذربایجان غربی', 'گیلان', 'مازندران',
  'خوزستان', 'کرمان', 'یزد', 'قم', 'همدان', 'کرمانشاه', 'سیستان و بلوچستان', 'هرمزگان', 'اردبیل', 'مرکزی',
  'قزوین', 'گلستان', 'لرستان', 'بوشهر', 'زنجان', 'کردستان', 'چهارمحال و بختیاری', 'سمنان', 'خراسان شمالی',
  'خراسان جنوبی', 'ایلام', 'کهگیلویه و بویراحمد',
];

type PaymentMethod = 'wallet' | 'gateway';

interface GatewayState {
  open: boolean;
  pending: boolean;
  failed: boolean;
}

function MockGateway({
  amountRial,
  state,
  onSuccess,
  onFail,
  onCancel,
}: {
  amountRial: number;
  state: GatewayState;
  onSuccess: () => void;
  onFail: () => void;
  onCancel: () => void;
}) {
  if (!state.open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="درگاه پرداخت نمایشی">
      <button type="button" className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={state.pending ? undefined : onCancel} aria-label="بستن درگاه" />
      <div className="relative w-full max-w-sm animate-fade-up overflow-hidden rounded-[26px] border border-line bg-surface shadow-float">
        <div className="flex items-center justify-between bg-ink px-5 py-4 text-paper">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-paper/10">
              <CreditCard className="h-5 w-5 text-accent-soft" />
            </span>
            <div>
              <p className="text-sm font-extrabold">درگاه پرداخت نمایشی</p>
              <p className="text-[10px] text-paper/60">شبیه‌سازی‌شده برای دمو · بدون تراکنش واقعی</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={state.pending}
            className="flex h-8 w-8 items-center justify-center rounded-full text-paper/70 hover:bg-paper/10 hover:text-paper disabled:opacity-40"
            aria-label="بستن"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between rounded-2xl bg-paper px-4 py-3 ring-1 ring-line">
            <span className="text-xs text-muted">مبلغ قابل پرداخت</span>
            <span className="text-lg font-black text-ink">{formatRial(amountRial)}</span>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label className="label" htmlFor="gw-card">شماره‌ی کارت</label>
              <input id="gw-card" dir="ltr" className="field text-left" defaultValue="6037-9975-1234-5678" readOnly />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="label" htmlFor="gw-month">ماه</label>
                <input id="gw-month" dir="ltr" className="field text-center" defaultValue="08" readOnly />
              </div>
              <div>
                <label className="label" htmlFor="gw-year">سال</label>
                <input id="gw-year" dir="ltr" className="field text-center" defaultValue="07" readOnly />
              </div>
              <div>
                <label className="label" htmlFor="gw-cvv">CVV2</label>
                <input id="gw-cvv" dir="ltr" className="field text-center" defaultValue="•••" readOnly />
              </div>
            </div>
          </div>

          {state.failed && (
            <p className="mt-4 flex items-start gap-2 rounded-2xl bg-danger/10 px-3.5 py-2.5 text-xs leading-6 text-danger">
              <AlertCircle className="mt-1 h-4 w-4 shrink-0" />
              تراکنش نمایشی ناموفق بود (شبیه‌سازی خطای بانک). می‌توانی دوباره امتحان کنی یا از کیف پول پرداخت کنی.
            </p>
          )}

          <div className="mt-5 flex flex-col gap-2.5">
            <button type="button" onClick={onSuccess} disabled={state.pending} className="btn btn-primary h-12 w-full">
              {state.pending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  در حال تأیید نمایشی…
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  پرداخت موفق نمایشی
                </>
              )}
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" onClick={onFail} disabled={state.pending} className="btn btn-light btn-sm">
                شبیه‌سازی خطای بانکی
              </button>
              <button type="button" onClick={onCancel} disabled={state.pending} className="btn btn-light btn-sm">
                انصراف از پرداخت
              </button>
            </div>
          </div>

          <p className="mt-4 text-center text-[10px] leading-5 text-muted">
            این صفحه صرفاً یک شبیه‌سازی است؛ هیچ اتصالی به بانک یا درگاه واقعی وجود ندارد و اطلاعات کارت ذخیره نمی‌شود.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const { hydrated, user, cart, cartSubtotalRial, walletToman, placeOrder, addToCart, removeFromCart, toast } = useStore();

  const [form, setForm] = useState({
    fullName: '',
    province: '',
    city: '',
    line: '',
    postalCode: '',
    note: '',
  });
  const [shippingId, setShippingId] = useState<string>('post');
  const [payment, setPayment] = useState<PaymentMethod>('wallet');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [gateway, setGateway] = useState<GatewayState>({ open: false, pending: false, failed: false });

  // پیش‌پر کردن نام از حساب
  useEffect(() => {
    if (user && !form.fullName) {
      setForm((f) => ({ ...f, fullName: user.name === 'کاربر تن‌پوش' ? '' : user.name }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const method: ShippingMethod = SHIPPING_METHODS.find((m) => m.id === shippingId) ?? SHIPPING_METHODS[0];
  const subtotalToman = rialToToman(cartSubtotalRial);
  const freeShipping = method.id !== 'pickup' && subtotalToman >= FREE_SHIPPING_THRESHOLD_TOMAN;
  const shippingRial = method.id === 'pickup' || freeShipping ? 0 : tomanToRial(method.toman);
  const totalRial = cartSubtotalRial + shippingRial;
  const totalToman = rialToToman(totalRial);
  const walletEnough = walletToman >= totalToman;

  // اگر موجودی کیف پول کافی نیست، درگاه نمایشی انتخاب شود
  useEffect(() => {
    if (payment === 'wallet' && !walletEnough) setPayment('gateway');
  }, [payment, walletEnough]);

  const items = useMemo(
    () =>
      cart
        .map((c) => {
          const p = getProduct(c.productSlug);
          return p ? { ...c, product: p } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [cart],
  );

  if (!hydrated) return <PageLoader label="در حال آماده‌سازی پرداخت…" />;

  if (!user) {
    return (
      <div className="container-page flex min-h-[58vh] flex-col items-center justify-center gap-5 py-16 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-surface text-accent ring-1 ring-line">
          <Lock className="h-9 w-9" />
        </span>
        <div>
          <h1 className="section-title">برای نهایی کردن سفارش وارد شو</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
            ورود با شماره‌ی موبایل و کد یک‌بارمصرفِ نمایشی انجام می‌شود؛ بدون پیامک واقعی. سبد خریدت دست‌نخورده می‌ماند.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/login?next=/checkout" className="btn btn-primary">
            ورود / ثبت‌نام نمایشی
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <Link href="/cart" className="btn btn-outline">
            بازگشت به سبد
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page flex min-h-[55vh] flex-col items-center justify-center gap-4 py-16 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface text-accent ring-1 ring-line">
          <ShoppingBag className="h-7 w-7" />
        </span>
        <h1 className="section-title">سبد خرید خالی است</h1>
        <p className="max-w-md text-sm leading-7 text-muted">برای ثبت سفارش اول باید چیزی به سبد اضافه کنی.</p>
        <Link href="/shop" className="btn btn-primary">رفتن به فروشگاه</Link>
      </div>
    );
  }

  const setField = (key: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  };

  const validate = (): Address | null => {
    const next: Record<string, string> = {};
    if (form.fullName.trim().length < 3) next.fullName = 'نام و نام خانوادگی را کامل وارد کن.';
    if (!form.province) next.province = 'استان را انتخاب کن.';
    if (form.city.trim().length < 2) next.city = 'نام شهر را وارد کن.';
    if (form.line.trim().length < 10) next.line = 'نشانی را کامل‌تر وارد کن (حداقل ۱۰ نویسه).';
    const postal = normalizeDigits(form.postalCode);
    if (!/^\d{10}$/.test(postal)) next.postalCode = 'کد پستی باید ۱۰ رقم باشد.';
    if (!isValidIranianMobile(user.mobile)) next.mobile = 'شماره‌ی موبایل حساب معتبر نیست.';
    setErrors(next);
    if (Object.keys(next).length > 0) {
      toast('لطفاً خطاهای فرم را برطرف کن.', 'error');
      return null;
    }
    return {
      fullName: form.fullName.trim(),
      mobile: normalizeDigits(user.mobile),
      province: form.province,
      city: form.city.trim(),
      line: form.line.trim(),
      postalCode: postal,
      note: form.note.trim() || undefined,
    };
  };

  const finish = (address: Address, payMethod: PaymentMethod) => {
    const res = placeOrder({ address, shippingId: method.id, paymentMethod: payMethod });
    if (!res.ok) {
      toast(res.error, 'error');
      setSubmitting(false);
      setGateway({ open: false, pending: false, failed: false });
      return;
    }
    toast('سفارش نمایشی ثبت شد.', 'success');
    router.push(`/order?id=${encodeURIComponent(res.data!.order.id)}`);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const address = validate();
    if (!address) return;
    setSubmitting(true);
    if (payment === 'wallet') {
      finish(address, 'wallet');
    } else {
      setGateway({ open: true, pending: false, failed: false });
      setSubmitting(false);
    }
  };

  const gatewayPay = () => {
    const address = validate();
    if (!address) {
      setGateway({ open: false, pending: false, failed: false });
      return;
    }
    setGateway({ open: true, pending: true, failed: false });
    window.setTimeout(() => {
      finish(address, 'gateway');
      setGateway({ open: false, pending: false, failed: false });
    }, 1300);
  };

  const inputClass = (key: string) => `field ${errors[key] ? '[aria-invalid=true]' : ''}`;

  return (
    <div className="container-page pt-8">
      <nav className="flex items-center gap-1.5 text-xs text-muted" aria-label="مسیر صفحه">
        <Link href="/" className="hover:text-ink">خانه</Link>
        <span>/</span>
        <Link href="/cart" className="hover:text-ink">سبد خرید</Link>
        <span>/</span>
        <span className="text-ink-soft">پرداخت</span>
      </nav>

      <div className="mt-4">
        <p className="eyebrow">مرحله‌ی آخر</p>
        <h1 className="section-title mt-2">اطلاعات ارسال و پرداخت</h1>
      </div>

      <form onSubmit={submit} noValidate className="mt-8 grid items-start gap-7 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {/* آدرس */}
          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
                <MapPin className="h-5 w-5" />
              </span>
              <h2 className="text-lg font-extrabold">اطلاعات گیرنده و نشانی</h2>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="fullName">نام و نام خانوادگی گیرنده</label>
                <input
                  id="fullName"
                  value={form.fullName}
                  onChange={(e) => setField('fullName', e.target.value)}
                  className={inputClass('fullName')}
                  aria-invalid={Boolean(errors.fullName)}
                  placeholder="مثلاً سارا محمدی"
                  autoComplete="name"
                />
                {errors.fullName && <p className="mt-1.5 text-xs text-danger">{errors.fullName}</p>}
              </div>
              <div>
                <label className="label" htmlFor="mobile">شماره‌ی موبایل</label>
                <div className="relative">
                  <input id="mobile" dir="ltr" value={user.mobile} readOnly className="field bg-paper/70 text-left" aria-invalid={Boolean(errors.mobile)} />
                  <span className="absolute left-3 top-1/2 flex -translate-y-1/2 items-center gap-1 text-[10px] font-semibold text-muted">
                    <Lock className="h-3 w-3" /> حساب
                  </span>
                </div>
                {errors.mobile && <p className="mt-1.5 text-xs text-danger">{errors.mobile}</p>}
              </div>
              <div>
                <label className="label" htmlFor="province">استان</label>
                <div className="relative">
                  <select
                    id="province"
                    value={form.province}
                    onChange={(e) => setField('province', e.target.value)}
                    className={`field no-native-select appearance-none pl-9 ${errors.province ? 'border-danger' : ''}`}
                    aria-invalid={Boolean(errors.province)}
                  >
                    <option value="" disabled>انتخاب استان</option>
                    {PROVINCES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                  <svg className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                    <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                  </svg>
                </div>
                {errors.province && <p className="mt-1.5 text-xs text-danger">{errors.province}</p>}
              </div>
              <div>
                <label className="label" htmlFor="city">شهر</label>
                <input id="city" value={form.city} onChange={(e) => setField('city', e.target.value)} className={inputClass('city')} aria-invalid={Boolean(errors.city)} placeholder="مثلاً تهران" autoComplete="address-level2" />
                {errors.city && <p className="mt-1.5 text-xs text-danger">{errors.city}</p>}
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="line">نشانی کامل پستی</label>
                <textarea
                  id="line"
                  value={form.line}
                  onChange={(e) => setField('line', e.target.value)}
                  className={inputClass('line')}
                  aria-invalid={Boolean(errors.line)}
                  placeholder="خیابان، کوچه، پلاک، واحد"
                  rows={3}
                  autoComplete="street-address"
                />
                {errors.line && <p className="mt-1.5 text-xs text-danger">{errors.line}</p>}
              </div>
              <div>
                <label className="label" htmlFor="postalCode">کد پستی (۱۰ رقم)</label>
                <input
                  id="postalCode"
                  dir="ltr"
                  inputMode="numeric"
                  value={form.postalCode}
                  onChange={(e) => setField('postalCode', e.target.value)}
                  className={`${inputClass('postalCode')} text-left`}
                  aria-invalid={Boolean(errors.postalCode)}
                  placeholder="1234567890"
                  autoComplete="postal-code"
                />
                {errors.postalCode && <p className="mt-1.5 text-xs text-danger">{errors.postalCode}</p>}
              </div>
              <div>
                <label className="label" htmlFor="note">توضیح برای پیک (اختیاری)</label>
                <input id="note" value={form.note} onChange={(e) => setField('note', e.target.value)} className="field" placeholder="مثلاً زنگ واحد خراب است" />
              </div>
            </div>
          </section>

          {/* روش ارسال */}
          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
                <Truck className="h-5 w-5" />
              </span>
              <h2 className="text-lg font-extrabold">روش ارسال</h2>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {SHIPPING_METHODS.map((m) => {
                const active = shippingId === m.id;
                const free = m.id !== 'pickup' && subtotalToman >= FREE_SHIPPING_THRESHOLD_TOMAN;
                return (
                  <label
                    key={m.id}
                    className={`relative flex cursor-pointer flex-col rounded-2xl border p-4 transition-all ${
                      active ? 'border-ink bg-paper shadow-soft' : 'border-line bg-surface hover:border-ink/30'
                    }`}
                  >
                    <input type="radio" name="shipping" value={m.id} checked={active} onChange={() => setShippingId(m.id)} className="sr-only" />
                    <span className="flex items-center justify-between">
                      <span className="font-extrabold text-ink">{m.title}</span>
                      <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${active ? 'border-ink bg-ink text-paper' : 'border-line'}`}>
                        {active && <Check className="h-3 w-3" />}
                      </span>
                    </span>
                    <span className="mt-1 text-xs text-muted">{m.desc}</span>
                    <span className="mt-3 text-xs font-bold text-ink-soft">{m.eta}</span>
                    <span className="mt-1 text-sm font-extrabold text-ink">{m.id === 'pickup' || free ? 'رایگان' : formatToman(m.toman)}</span>
                    {free && m.id !== 'pickup' && (
                      <span className="mt-2 inline-flex w-fit rounded-full bg-[#e8f0e6] px-2 py-0.5 text-[10px] font-bold text-sage">شامل ارسال رایگان</span>
                    )}
                  </label>
                );
              })}
            </div>
          </section>

          {/* پرداخت */}
          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
                <CreditCard className="h-5 w-5" />
              </span>
              <h2 className="text-lg font-extrabold">روش پرداخت</h2>
            </div>

            <div className="mt-5 space-y-3">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all ${
                  payment === 'wallet' ? 'border-ink bg-paper shadow-soft' : 'border-line bg-surface'
                } ${!walletEnough ? 'cursor-not-allowed opacity-60' : ''}`}
              >
                <input
                  type="radio"
                  name="payment"
                  className="mt-1.5 h-4 w-4 accent-[#B4472A]"
                  checked={payment === 'wallet'}
                  disabled={!walletEnough}
                  onChange={() => setPayment('wallet')}
                />
                <span className="flex-1">
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-extrabold text-ink">
                      <Wallet className="h-4 w-4 text-accent" />
                      پرداخت از کیف پول نمایشی
                    </span>
                    <span className="text-xs font-bold text-ink-soft">موجودی: {formatToman(walletToman)}</span>
                  </span>
                  <span className="mt-1 block text-xs leading-6 text-muted">
                    {walletEnough
                      ? `مبلغ ${formatToman(totalToman)} از موجودی کیف پول کسر می‌شود.`
                      : 'موجودی کیف پول برای این سفارش کافی نیست. می‌توانی از کیف پول موجودی نمایشی اضافه کنی یا با درگاه نمایشی پرداخت کنی.'}
                  </span>
                  {!walletEnough && (
                    <Link href="/account/wallet" className="mt-1.5 inline-block text-xs font-bold text-accent underline underline-offset-4">
                      افزایش موجودی نمایشی
                    </Link>
                  )}
                </span>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all ${
                  payment === 'gateway' ? 'border-ink bg-paper shadow-soft' : 'border-line bg-surface'
                }`}
              >
                <input type="radio" name="payment" className="mt-1.5 h-4 w-4 accent-[#B4472A]" checked={payment === 'gateway'} onChange={() => setPayment('gateway')} />
                <span className="flex-1">
                  <span className="flex items-center gap-2 font-extrabold text-ink">
                    <CreditCard className="h-4 w-4 text-accent" />
                    درگاه پرداخت نمایشی
                  </span>
                  <span className="mt-1 block text-xs leading-6 text-muted">
                    یک صفحه‌ی شبیه‌سازی‌شده‌ی بانکی باز می‌شود؛ می‌توانی پرداخت موفق یا خطای بانکی را شبیه‌سازی کنی. هیچ تراکنش واقعی
                    انجام نمی‌شود.
                  </span>
                </span>
              </label>
            </div>
          </section>
        </div>

        {/* خلاصه سفارش */}
        <aside className="card sticky top-[calc(var(--demo-h)+var(--header-h)+1rem)] p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Package className="h-5 w-5 text-accent" />
            خلاصه‌ی سفارش
          </h2>

          <ul className="mt-4 space-y-3">
            {items.map((item) => {
              const color = item.product.colors.find((c) => c.name === item.colorName) ?? item.product.colors[0];
              return (
                <li key={item.key} className="flex items-center gap-3">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                    <Image src={productImage(item.product, 0)} alt={item.product.nameFa} fill sizes="56px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">{item.product.nameFa}</p>
                    <p className="mt-0.5 flex items-center gap-2 text-[11px] text-muted">
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2.5 w-2.5 rounded-full ring-1 ring-ink/15" style={{ backgroundColor: color.hex }} />
                        {item.colorName}
                      </span>
                      · سایز {toFa(item.size)} · {toFa(item.qty)} عدد
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-ink-soft">{formatRial(item.product.priceRial * item.qty)}</span>
                </li>
              );
            })}
          </ul>

          <dl className="mt-5 space-y-2.5 border-t border-dashed border-line pt-4 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-muted">جمع کالاها</dt>
              <dd className="font-bold text-ink">{formatRial(cartSubtotalRial)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">ارسال ({method.title})</dt>
              <dd className="font-bold text-ink">{shippingRial === 0 ? 'رایگان' : formatRial(shippingRial)}</dd>
            </div>
            <div className="flex items-center justify-between border-t border-dashed border-line pt-3">
              <dt className="font-bold text-ink">مبلغ قابل پرداخت</dt>
              <dd className="text-xl font-black text-ink">{formatRial(totalRial)}</dd>
            </div>
          </dl>

          <button type="submit" disabled={submitting} className="btn btn-primary btn-lg mt-5 w-full">
            {payment === 'wallet' ? (
              <>
                <Wallet className="h-4 w-4" />
                پرداخت از کیف پول و ثبت سفارش
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4" />
                رفتن به درگاه نمایشی
              </>
            )}
          </button>

          <p className="mt-4 flex items-start gap-2 text-[11px] leading-6 text-muted">
            <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-accent" />
            با ثبت سفارش، شرایط بازگشت {toFa(7)} روزه و این‌که این یک دموی نمایشی است را می‌پذیری. پرداخت واقعی انجام نمی‌شود.
          </p>
        </aside>
      </form>

      {/* درگاه نمایشی */}
      <MockGateway
        amountRial={totalRial}
        state={gateway}
        onSuccess={gatewayPay}
        onCancel={() => setGateway({ open: false, pending: false, failed: false })}
        onFail={() => {
          setGateway((g) => ({ ...g, pending: false, failed: true }));
        }}
      />
    </div>
  );
}
