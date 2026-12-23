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
  Rotate3d,
  Scissors,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'داستان ما',
  description: 'تَن‌پوش چرا ساخته شد: کمدی کوچک از لباس‌های هماهنگ، با شفافیت در جنس و اندازه و احترام به وقت و حریم خصوصی تو.',
};

const VALUES = [
  {
    icon: Scissors,
    title: 'تعداد کم، انتخاب دقیق',
    text: 'به‌جای کمدی پر از تکه‌های تکراری، چند لباس می‌آوریم که با هم ست می‌شوند و در موقعیت‌های واقعی زندگی استفاده دارند.',
  },
  {
    icon: Leaf,
    title: 'جنس شفاف، بدون اغراق',
    text: 'درصد الیاف و گرماژ پارچه را روی هر محصول می‌نویسیم؛ نه «کیفیت عالی» و نه وعده‌های مبهم.',
  },
  {
    icon: Rotate3d,
    title: 'دیدن از چند زاویه',
    text: 'هر محصول عکس واقعی دارد و نمای سه‌بعدی تعاملی که از روی همان عکس با رنگ انتخابی ساخته می‌شود و حجم و چین‌های لباس را از زوایای مختلف نشان می‌دهد.',
  },
  {
    icon: ShieldCheck,
    title: 'حریم خصوصی اتاق پرو',
    text: 'عکس تو فقط با رضایت خودت و برای شبیه‌سازی نمایشی استفاده می‌شود؛ در نسخه‌ی نهایی هم اصل بر کمینه‌نگه‌داری داده است.',
  },
];

const TIMELINE = [
  { step: '۱', title: 'انتخاب کپسول', text: 'شانزده تکه در سه کالکشن؛ هر تکه با بقیه قابل ترکیب است.' },
  { step: '۲', title: 'دیدن عکس واقعی و نمای سه‌بعدی', text: 'عکس‌ها واقعی‌اند و نمای سه‌بعدی از روی عکس واقعی لباس با رنگ انتخابی ساخته می‌شود.' },
  { step: '۳', title: 'پرو نمایشی قبل از خرید', text: 'دو پروی اول رایگان؛ پروهای بعدی ۱۵٬۰۰۰ تومان از کیف پول.' },
  { step: '۴', title: 'ارسال و ۷ روز مهلت بازگشت', text: 'ارسال ۲ تا ۴ روز کاری؛ بازگشت یا تعویض سایز تا ۷ روز پس از تحویل.' },
];

export default function AboutPage() {
  return (
    <div className="pb-6">
      {/* هدر */}
      <section className="relative overflow-hidden border-b border-line">
        <Image
          src="/images/editorial/about.jpg"
          alt="رَک لباس‌های تن‌پوش"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-paper via-paper/92 to-paper/70" />
        <div className="container-page relative py-12 sm:py-16">
          <nav className="flex items-center gap-1.5 text-xs text-muted" aria-label="مسیر صفحه">
            <Link href="/" className="hover:text-ink">خانه</Link>
            <span>/</span>
            <span className="text-ink-soft">داستان ما</span>
          </nav>
          <p className="eyebrow mt-5">داستان تن‌پوش</p>
          <h1 className="section-title mt-3 max-w-3xl !text-[2rem] sm:!text-[2.8rem]">
            کمد کپسولی یعنی چه؟
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-8 text-ink-soft sm:text-base">
            یعنی به‌جای کمدی پر از لباس‌هایی که با هم ست نمی‌شوند، چند تکه‌ی درست‌وحسابی داشته باشی که راحت با هم ترکیب شوند؛
            صبح‌ها سریع‌تر تصمیم بگیری و لباس‌هایت بیشتر پوشیده شوند. تن‌پوش با همین ایده شکل گرفت: یک فروشگاه کوچک و
            متمرکز پوشاک مردانه.
          </p>
        </div>
      </section>

      <div className="container-page space-y-16 pt-14">
        {/* چرا */}
        <section className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[28px] border border-line bg-sand">
            <Image
              src="/images/editorial/store.jpg"
              alt="گالری تن‌پوش — نمای نمایشی"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <div className="absolute bottom-4 right-4 rounded-2xl bg-paper/90 px-4 py-2.5 text-[11px] leading-5 text-ink-soft backdrop-blur">
              گالری تن‌پوش · فضای نمایشی
              <br />
              <span className="text-muted">تصویر نمونه برای دمو</span>
            </div>
          </div>
          <div>
            <p className="eyebrow">چرا این کار را می‌کنیم؟</p>
            <h2 className="section-title mt-3">خرید لباس مردانه می‌تواند ساده‌تر باشد.</h2>
            <div className="prose-fa mt-4 text-[15px] leading-8">
              <p>
                بیشتر ما کمدی داریم پر از لباس‌هایی که یک بار پوشیده‌ایم و با بقیه ست نمی‌شوند. تن‌پوش می‌خواهد این چرخه را
                کوتاه کند: تعداد کمتری لباس بخریم، اما همان‌ها واقعاً پوشیده شوند.
              </p>
              <p>
                برای همین روی سه چیز تمرکز می‌کنیم: <span className="font-bold text-ink">انتخاب محدود و دقیق</span>،
                <span className="font-bold text-ink"> شفافیت در جنس و اندازه</span> و
                <span className="font-bold text-ink"> ابزارهایی که تصمیم را راحت‌تر کنند</span> — عکس واقعی، نمای سه‌بعدی و
                اتاق پرو.
              </p>
            </div>
            <ul className="mt-6 space-y-3 text-sm text-ink-soft">
              {[
                'شانزده تکه در سه کالکشن، همه با هم قابل ست‌شدن',
                'پارچه‌های طبیعی یا ترکیب‌های مشخص با گرماژ ذکرشده',
                'راهنمای نگهداری روی هر محصول تا بیشتر عمر کند',
              ].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface ring-1 ring-line">
                    <Check className="h-3.5 w-3.5 text-accent" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ارزش‌ها */}
        <section>
          <div className="max-w-2xl">
            <p className="eyebrow">اصول ما</p>
            <h2 className="section-title mt-3">چهار چیزی که برایمان مهم است.</h2>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <div key={v.title} className="card p-5 sm:p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent-dark">
                  <v.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-extrabold">{v.title}</h3>
                <p className="mt-2 text-[13px] leading-7 text-muted">{v.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* مسیر خرید */}
        <section className="overflow-hidden rounded-[28px] bg-ink p-6 text-paper sm:p-10">
          <div className="max-w-2xl">
            <p className="eyebrow !text-accent-soft">مسیر خرید</p>
            <h2 className="section-title mt-3 !text-paper">از انتخاب تا تحویل، چهار گام ساده.</h2>
          </div>
          <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TIMELINE.map((t) => (
              <li key={t.step} className="rounded-2xl border border-paper/10 bg-paper/[0.05] p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-sm font-black text-white">{t.step}</span>
                <h3 className="mt-4 text-base font-extrabold text-paper">{t.title}</h3>
                <p className="mt-2 text-[13px] leading-7 text-paper/65">{t.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-primary">
              دیدن کمد کپسولی
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <Link href="/try-on" className="btn border border-paper/25 bg-paper/5 text-paper hover:bg-paper/10">
              <Sparkles className="h-4 w-4 text-accent-soft" />
              امتحان اتاق پرو
            </Link>
          </div>
        </section>

        {/* شفافیت درباره‌ی دمو */}
        <section className="grid gap-4 md:grid-cols-3">
          <div className="card p-5 sm:p-6 md:col-span-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
              <Rotate3d className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-xl font-extrabold">درباره‌ی تصاویر و نمای سه‌بعدی</h2>
            <div className="prose-fa mt-3 text-sm leading-7">
              <p>
                عکس‌های محصولات، عکس واقعی لباس‌ها هستند (منبع: Unsplash) که برای این دمو انتخاب شده‌اند. نمای سه‌بعدی هم از روی
                همان عکس واقعی لباس (برش شفاف با رنگ انتخابی) ساخته می‌شود: عکس روی یک سطح کمی برجسته می‌نشیند، با کشیدن
                می‌چرخد و سایه‌ی نرم زیر آن حجم می‌سازد. رنگ‌های دیگر هم از روی همان عکس و با حفظ چین و بافت پارچه هم‌رنگ
                می‌شوند؛ پس آنچه می‌بینی خودِ عکس واقعی محصول است، نه مدل کارتونی.
              </p>
              <p>
                نتیجه‌ی اتاق پرو هم یک <span className="font-bold text-ink">شبیه‌سازی نمایشی</span> است؛ شبیه‌سازی استایل، نه
                تضمین اندازه. خروجی همیشه با برچسب «نتیجه نمایشی» و یادآوری سلب مسئولیت ارائه می‌شود.
              </p>
            </div>
          </div>
          <div className="card flex flex-col justify-between gap-5 border-dashed bg-paper/60 p-5 sm:p-6">
            <div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-accent ring-1 ring-line">
                <CreditCard className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-lg font-extrabold">این یک دموی نمایشی است</h2>
              <p className="mt-2 text-[13px] leading-7 text-muted">
                نسخه‌ای که می‌بینی بدون پایگاه‌داده، بدون پرداخت واقعی، بدون پیامک واقعی و بدون هوش مصنوعی واقعی کار می‌کند.
                همه‌چیز در مرورگر خودت می‌ماند تا بتوانی جریان‌ها را امتحان کنی.
              </p>
            </div>
            <ul className="space-y-2 text-xs text-ink-soft">
              <li className="flex items-center gap-2"><Package className="h-4 w-4 text-accent" /> سفارش‌ها و کیف پول نمایشی</li>
              <li className="flex items-center gap-2"><Truck className="h-4 w-4 text-accent" /> ارسال و مراحل پیگیری شبیه‌سازی‌شده</li>
              <li className="flex items-center gap-2"><Heart className="h-4 w-4 text-accent" /> بازگشت وجه فوری در دمو</li>
            </ul>
            <Link href="/faq" className="btn btn-outline btn-sm w-full">
              پرسش‌های بیشتر
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
