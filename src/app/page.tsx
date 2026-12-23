import type { Metadata } from 'next';
import Image from '@/components/app-image';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  CreditCard,
  Heart,
  Leaf,
  Package,
  ShieldCheck,
  Sparkles,
  Truck,
  Upload,
  Wallet,
} from 'lucide-react';
import { COLLECTIONS, LOOKS, PRODUCTS, getProduct } from '@/lib/catalog';
import { formatRial } from '@/lib/format';
import ProductCard from '@/components/product-card';
import GarmentViewer from '@/components/three/GarmentViewer';
import Wardrobe3D from '@/components/wardrobe-3d';

export const metadata: Metadata = {
  title: 'تَن‌پوش — کمدی کوچک، ست‌های تمام‌وقت',
  description:
    'فروشگاه کپسولی پوشاک مردانه با نمای سه‌بعدی، عکس واقعی لباس‌ها، اتاق پرو خصوصی و کیف پول. دموی نمایشی بدون پایگاه‌داده.',
};

const MARQUEE = [
  'پنبه‌ی ۲۴۰ گرمی',
  'ارسال ۲ تا ۴ روز کاری',
  '۲ پرو مجازی رایگان',
  '۷ روز ضمانت بازگشت',
  'پرداخت با کیف پول یا درگاه',
  'بسته‌بندی پارچه‌ای',
  'پشتیبانی ۹ تا ۱۸',
  'ست‌های هماهنگ',
];

export default function HomePage() {
  const featured = PRODUCTS.filter((p) => p.featured).slice(0, 8);
  const heroProduct = getProduct('check-cotton-shirt');

  return (
    <>
      {/* ---------------------------------- Hero --------------------------------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 -top-24 h-[420px] w-[420px] rounded-full bg-accent-soft/60 blur-3xl" />
        <div className="pointer-events-none absolute -left-32 top-64 h-[360px] w-[360px] rounded-full bg-[#dbe4d2]/60 blur-3xl" />

        <div className="container-page relative grid items-center gap-10 pb-14 pt-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:pb-20 lg:pt-12">
          <div className="animate-fade-up">
            <p className="eyebrow">کالکشن پاییز و زمستان ۱۴۰۵</p>
            <h1 className="hero-title mt-5 text-balance">
              کمدی کوچک،
              <br />
              ست‌های <span className="relative inline-block text-accent">
                تمام‌وقت.
                <svg className="absolute -bottom-2 right-0 w-full" height="12" viewBox="0 0 220 12" fill="none" preserveAspectRatio="none" aria-hidden>
                  <path d="M2 9C45 3 120 2 218 7" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-accent/40" />
                </svg>
              </span>
            </h1>
            <p className="mt-7 max-w-xl text-[15px] leading-8 text-ink-soft sm:text-base">
              چند تکه‌ی درست‌وحسابی، به‌جای کمدی پر از لباس‌های تکراری. تن‌پوش لباس‌های مردانه را طوری انتخاب می‌کند که با هم
              ست شوند؛ با عکس واقعی، نمای سه‌بعدی و اتاق پروی خصوصی، قبل از خرید خیالت راحت است.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/shop" className="btn btn-primary btn-lg">
                دیدن کمد کپسولی
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link href="/try-on" className="btn btn-outline btn-lg">
                <Sparkles className="h-4 w-4 text-accent" />
                امتحان اتاق پرو
              </Link>
            </div>

            <ul className="mt-8 grid max-w-xl grid-cols-1 gap-3 text-sm text-ink-soft sm:grid-cols-3">
              <li className="flex items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface ring-1 ring-line">
                  <Sparkles className="h-4 w-4 text-accent" />
                </span>
                ۲ پرو مجازی رایگان
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface ring-1 ring-line">
                  <Truck className="h-4 w-4 text-accent" />
                </span>
                ارسال رایگان بالای ۲ میلیون
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface ring-1 ring-line">
                  <ShieldCheck className="h-4 w-4 text-accent" />
                </span>
                ۷ روز ضمانت بازگشت
              </li>
            </ul>

            <div className="mt-8 flex items-center gap-3">
              <div className="flex -space-x-2 space-x-reverse" dir="ltr">
                {['#EFE7D8', '#2E2A25', '#B4472A', '#26334A', '#5F6B4F'].map((c) => (
                  <span key={c} className="h-8 w-8 rounded-full ring-2 ring-paper" style={{ backgroundColor: c }} />
                ))}
              </div>
              <p className="text-xs leading-5 text-muted sm:text-[13px]">
                <span className="font-bold text-ink">۱۶ تکه</span> در ۳ کالکشن، همه با هم قابل ست‌شدن
              </p>
            </div>
          </div>

          {/* قاب سه‌بعدی قهرمان */}
          <div className="relative animate-fade-up [animation-delay:120ms]">
            <div className="relative overflow-hidden rounded-[32px] border border-line/80 bg-[radial-gradient(115%_95%_at_28%_8%,#fffaf1_0%,#f0e6d4_48%,#dccbb2_100%)] shadow-float">
              <div className="pointer-events-none absolute inset-0 grain opacity-60" />
              <div className="absolute right-5 top-5 z-10 flex items-center gap-2">
                <span className="pill bg-paper/85 text-ink backdrop-blur">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  نمای سه‌بعدی پیراهن چهارخانه
                </span>
              </div>
              <div className="absolute left-5 top-5 z-10 hidden items-center gap-1.5 rounded-full border border-line/70 bg-paper/80 px-3 py-1.5 text-[11px] font-medium text-ink-soft backdrop-blur sm:flex">
                <span className="h-2 w-2 rounded-full bg-accent" />
                بکش تا بچرخد
              </div>

              <GarmentViewer
                kind="shirt"
                slug="check-cotton-shirt"
                color="#7A5C48"
                pattern="weave"
                interactive
                autoRotate
                className="relative h-[400px] w-full sm:h-[480px] lg:h-[560px]"
              />

              {heroProduct && (
                <div className="absolute bottom-5 right-5 left-5 z-10 flex items-end justify-between gap-3 sm:left-auto">
                  <Link
                    href={`/product/${heroProduct.slug}`}
                    className="group flex w-full items-center gap-3 rounded-2xl border border-line/70 bg-paper/92 p-2.5 pl-4 shadow-lift backdrop-blur transition-colors hover:bg-white sm:w-auto"
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                      <Image src={heroProduct.images[0]} alt={heroProduct.nameFa} fill sizes="56px" className="object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink">{heroProduct.nameFa}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        پیراهن چهارخانه پنبه‌ای، قهوه‌ای — {formatRial(heroProduct.priceRial)}
                      </p>
                    </div>
                    <ArrowLeft className="h-4 w-4 shrink-0 text-ink-soft transition-transform group-hover:-translate-x-1" />
                  </Link>
                </div>
              )}
            </div>

            <div className="absolute -right-3 -top-3 -z-10 h-28 w-28 rounded-[28px] border border-line bg-surface sm:-right-6 sm:-top-6" />
            <div className="absolute -bottom-4 -left-4 -z-10 hidden h-40 w-40 rounded-full bg-accent-soft/70 blur-2xl sm:block" />
          </div>
        </div>
      </section>

      {/* -------------------------------- Marquee -------------------------------- */}
      <div className="overflow-hidden border-y border-ink/10 bg-ink py-3.5 text-paper">
        <div className="flex w-max animate-marquee items-center gap-8 pl-8" dir="ltr">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center gap-8" aria-hidden={copy === 1}>
              {MARQUEE.map((item) => (
                <span key={`${copy}-${item}`} className="flex items-center gap-8 whitespace-nowrap text-[13px] font-medium text-paper/85">
                  {item}
                  <span className="h-1.5 w-1.5 rotate-45 bg-accent" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ------------------------------- Collections ------------------------------ */}
      <section className="container-page pt-20">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">کالکشن‌ها</p>
            <h2 className="section-title mt-3">از کجا شروع می‌کنی؟</h2>
            <p className="mt-3 text-[15px] leading-7 text-muted">
              هر کالکشن یک موقعیت مشخص دارد: روزهای سرد، روزهای اداری، یا آخر هفته‌های بی‌تکلف. لازم نیست همه را بخری؛
              فقط همان‌هایی را بردار که با زندگی‌ات جور است.
            </p>
          </div>
          <Link href="/collections" className="btn btn-outline btn-sm shrink-0">
            همه‌ی کالکشن‌ها
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {COLLECTIONS.map((c, i) => (
            <Link
              key={c.slug}
              href={`/shop?collection=${c.slug}`}
              className={`group relative block overflow-hidden rounded-[24px] border border-line/70 bg-sand ${i === 0 ? 'md:row-span-1' : ''}`}
            >
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src={c.image}
                  alt={c.titleFa}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-[900ms] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-5 text-paper sm:p-6">
                <p className="text-xs font-medium text-paper/75">{c.subtitleFa}</p>
                <h3 className="mt-1 text-xl font-extrabold sm:text-2xl">{c.titleFa}</h3>
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-paper">
                  مشاهده‌ی کالکشن
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* -------------------------------- Featured -------------------------------- */}
      <section className="container-page pt-20">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">منتخب این فصل</p>
            <h2 className="section-title mt-3">پایه‌های کمد که زیاد می‌پوشی</h2>
          </div>
          <Link href="/shop" className="btn btn-outline btn-sm shrink-0">
            همه‌ی ۱۶ محصول
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      {/* --------------------------------- 3D Wardrobe ---------------------------- */}
      <section className="container-page pt-20">
        <div className="mb-8 max-w-2xl">
          <p className="eyebrow">تجربه‌ی سه‌بعدی</p>
          <h2 className="section-title mt-3">لباس را بچرخان، از نزدیک ببین.</h2>
        </div>
        <Wardrobe3D />
      </section>

      {/* -------------------------------- Try-on teaser --------------------------- */}
      <section className="container-page pt-20">
        <div className="relative overflow-hidden rounded-[32px] bg-ink text-paper">
          <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-accent/30 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 right-1/3 h-64 w-64 rounded-full bg-[#5d7a63]/25 blur-3xl" />

          <div className="relative grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:p-14">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-paper/15 bg-paper/5 px-3 py-1 text-xs font-semibold text-paper/80">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                اتاق پرو خصوصی
              </p>
              <h2 className="section-title mt-5 !text-paper">قبل از خرید ببین چطور می‌ایستد.</h2>
              <p className="mt-4 max-w-lg text-[15px] leading-8 text-paper/70">
                عکست را آپلود کن، لباس و رنگش را انتخاب کن و نتیجه‌ی شبیه‌سازی‌شده را ببین. دو پروی اول رایگان است؛ پروهای
                بعدی ۱۵٬۰۰۰ تومان از کیف پول کم می‌شود.
              </p>

              <ol className="mt-7 space-y-4">
                {[
                  { icon: Upload, title: 'عکس خودت را انتخاب کن', desc: 'عکس تمام‌قد یا از کمر به بالا، با نور کافی. عکس در مرورگر خودت می‌ماند.' },
                  { icon: Sparkles, title: 'لباس و رنگ را انتخاب کن', desc: 'فقط لباس‌هایی که پرو دارند؛ رنگ‌های پشتیبانی‌نشده غیرفعال‌اند.' },
                  { icon: ShieldCheck, title: 'نتیجه‌ی نمایشی را ببین', desc: 'خروجی با برچسب «نتیجه نمایشی» و یادآوری «شبیه‌سازی استایل، نه تضمین اندازه» نمایش داده می‌شود.' },
                ].map((s, i) => (
                  <li key={s.title} className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-paper/10 text-paper ring-1 ring-paper/15">
                      <s.icon className="h-5 w-5 text-accent-soft" />
                    </span>
                    <div>
                      <p className="font-bold text-paper">
                        <span className="mr-1.5 text-accent-soft">{['۱', '۲', '۳'][i]}.</span>
                        {s.title}
                      </p>
                      <p className="mt-0.5 text-sm leading-6 text-paper/60">{s.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/try-on" className="btn btn-primary btn-lg">
                  ورود به اتاق پرو
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link href="/faq#tryon" className="text-sm font-semibold text-paper/75 underline decoration-paper/30 underline-offset-4 hover:text-paper">
                  حریم خصوصی عکس‌ها
                </Link>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[26px] border border-paper/15 bg-surface shadow-float">
                <Image src="/images/looks/cold-evening.jpg" alt="نمونه‌ی نتیجه‌ی نمایشی اتاق پرو" fill sizes="(min-width: 1024px) 420px, 90vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/20" />
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="-rotate-12 text-3xl font-black tracking-widest text-white/25" style={{ fontFamily: 'var(--font-estedad)' }}>
                    نتیجه نمایشی
                  </span>
                </div>
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2 rounded-2xl bg-paper/92 px-4 py-3 text-ink backdrop-blur">
                  <div>
                    <p className="text-xs font-bold">شبیه‌سازی استایل با بافت یقه‌اسکی</p>
                    <p className="mt-0.5 text-[11px] text-muted">این تصویر شبیه‌سازی استایل است؛ نه تضمین اندازه</p>
                  </div>
                  <span className="pill shrink-0 bg-accent text-white">نمایشی</span>
                </div>
              </div>
              <div className="absolute -right-4 -top-4 -z-10 h-full w-full rounded-[26px] border border-paper/10" />
              <div className="absolute -left-5 bottom-10 z-10 hidden rotate-[-4deg] rounded-2xl border border-line bg-paper px-4 py-3 text-ink shadow-lift sm:block">
                <p className="text-[11px] text-muted">اعتبار پرو</p>
                <p className="text-sm font-extrabold">۲ پرو رایگان داری</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------- Looks --------------------------------- */}
      <section className="container-page pt-20">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">ست‌های آماده</p>
            <h2 className="section-title mt-3">ست‌های پیشنهادی، آماده‌ی پوشیدن</h2>
            <p className="mt-3 text-[15px] leading-7 text-muted">
              اگر وقت ست‌کردن نداری، این چهار ست را ببین. هر ست را می‌توانی یک‌جا به سبد اضافه کنی.
            </p>
          </div>
          <Link href="/looks" className="btn btn-outline btn-sm shrink-0">
            همه‌ی ست‌ها
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {LOOKS.map((look) => (
            <Link key={look.slug} href={`/looks#${look.slug}`} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] border border-line/70 bg-sand">
                <Image
                  src={look.image}
                  alt={look.titleFa}
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover transition-transform duration-[900ms] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between text-paper">
                  <span className="text-[11px] font-medium text-paper/80">{look.items.length.toLocaleString('fa-IR')} تکه</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-paper/90 text-ink transition-transform group-hover:-translate-x-1">
                    <ArrowLeft className="h-4 w-4" />
                  </span>
                </div>
              </div>
              <h3 className="mt-3 text-base font-extrabold text-ink group-hover:text-accent">{look.titleFa}</h3>
              <p className="mt-1 line-clamp-2 text-[13px] leading-6 text-muted">{look.descriptionFa}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------------------------- Story --------------------------------- */}
      <section className="container-page pt-20">
        <div className="grid overflow-hidden rounded-[28px] border border-line bg-surface md:grid-cols-2">
          <div className="relative min-h-[280px] md:min-h-[420px]">
            <Image src="/images/editorial/about.jpg" alt="گالری تن‌پوش" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
            <p className="eyebrow">داستان تن‌پوش</p>
            <h2 className="section-title mt-3">کمد کپسولی یعنی چه؟</h2>
            <p className="mt-4 text-[15px] leading-8 text-ink-soft">
              یعنی به‌جای کمدی پر از لباس‌هایی که با هم ست نمی‌شوند، چند تکه‌ی درست‌وحسابی داشته باشی که راحت با هم ترکیب
              شوند؛ صبح‌ها سریع‌تر تصمیم بگیری و لباس‌هایت بیشتر پوشیده شوند.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-ink-soft">
              {[
                { icon: Leaf, text: 'پارچه‌های طبیعی و گرماژ مشخص، نه وعده‌های مبهم' },
                { icon: Package, text: 'بسته‌بندی ساده و پارچه‌ای، بدون جعبه‌ی اضافه' },
                { icon: Heart, text: 'راهنمای نگهداری روی هر محصول تا بیشتر عمر کند' },
              ].map((b) => (
                <li key={b.text} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-paper ring-1 ring-line">
                    <b.icon className="h-4 w-4 text-accent" />
                  </span>
                  {b.text}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Link href="/about" className="btn btn-outline">
                بیشتر بخوان
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------- DemoSafety strip ------------------------- */}
      <section className="container-page pt-16">
        <div className="flex flex-col items-start justify-between gap-5 rounded-[24px] border border-dashed border-line bg-paper/60 p-6 sm:flex-row sm:items-center sm:p-7">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface ring-1 ring-line">
              <CreditCard className="h-5 w-5 text-accent" />
            </span>
            <div>
              <p className="font-bold text-ink">این یک دموی نمایشی است</p>
              <p className="mt-1 max-w-2xl text-sm leading-7 text-muted">
                پرداخت واقعی انجام نمی‌شود، پیامک واقعی ارسال نمی‌شود، پرو مجازی واقعی نیست و هیچ اطلاعاتی به سرور فرستاده
                نمی‌شود. کیف پول با ۵۰۰٬۰۰۰ تومان اعتبار نمایشی شروع می‌کند تا جریان‌ها را امتحان کنی.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <span className="pill bg-surface text-ink-soft ring-1 ring-line"><Wallet className="h-3.5 w-3.5 text-accent" /> کیف پول نمایشی</span>
            <span className="pill bg-surface text-ink-soft ring-1 ring-line"><Check className="h-3.5 w-3.5 text-sage" /> بدون پایگاه‌داده</span>
          </div>
        </div>
      </section>
    </>
  );
}
