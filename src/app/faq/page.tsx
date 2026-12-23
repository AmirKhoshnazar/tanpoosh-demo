import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, CreditCard, HelpCircle, Package, RotateCcw, ShieldCheck, Sparkles, Truck, Wallet } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD_TOMAN, RETURN_WINDOW_DAYS, TRYON_FREE_ATTEMPTS, TRYON_PRICE_TOMAN } from '@/lib/catalog';
import { formatToman, toFa } from '@/lib/format';

export const metadata: Metadata = {
  title: 'راهنما و پرسش‌های پرتکرار',
  description: 'راهنمای ارسال، بازگشت، کیف پول، اتاق پرو و حریم خصوصی در دموی نمایشی تن‌پوش.',
};

interface QA {
  q: string;
  a: React.ReactNode;
}

interface Section {
  id: string;
  icon: React.ElementType;
  title: string;
  desc: string;
  items: QA[];
}

const SECTIONS: Section[] = [
  {
    id: 'tryon',
    icon: Sparkles,
    title: 'اتاق پرو و حریم خصوصی',
    desc: 'شبیه‌سازی نمایشی استایل، رضایت‌نامه و نگهداری عکس‌ها',
    items: [
      {
        q: 'اتاق پرو دقیقاً چه کار می‌کند؟',
        a: 'عکست را انتخاب می‌کنی، یک لباس و رنگ قابل پرو را برمی‌داری و یک خروجی شبیه‌سازی‌شده می‌بینی که عکس واقعی لباس با رنگ انتخابی، با سایه و لبه‌ی نرم روی عکست قرار گرفته و برچسب «نتیجه نمایشی» دارد. جای لباس را می‌توانی روی عکس بکشی و اندازه‌اش را کم و زیاد کنی. این خروجی «شبیه‌سازی استایل است؛ نه تضمین اندازه» و جای عکس واقعی محصول یا راهنمای سایز را نمی‌گیرد.',
      },
      {
        q: 'هزینه‌ی پرو چقدر است؟',
        a: `دو پروی اول رایگان است (${toFa(TRYON_FREE_ATTEMPTS)} پرو). از پروی سوم به بعد، هر پرو ${formatToman(TRYON_PRICE_TOMAN)} از کیف پول نمایشی کم می‌شود. برای پروهای پولی باید وارد حساب شده باشی.`,
      },
      {
        q: 'عکس من کجا ذخیره یا ارسال می‌شود؟',
        a: 'هیچ‌جا. در این دمو عکس فقط پس از تأیید رضایت‌نامه‌ی تو، در حافظه‌ی مرورگر خوانده می‌شود و همان‌جا روی canvas پردازش می‌شود. نه آپلود می‌شود، نه در localStorage ذخیره می‌شود و نه به سرویس دیگری فرستاده می‌شود. با حذف عکس یا بستن صفحه از بین می‌رود.',
      },
      {
        q: 'چرا بعضی رنگ‌ها در اتاق پرو غیرفعال‌اند؟',
        a: 'در این نسخه فقط رنگ‌هایی که مدل شبیه‌سازی برایشان تعریف شده فعال‌اند. رنگ‌های غیرفعال با برچسب «بدون پرو» نشان داده می‌شوند تا بعداً سوءتفاهم پیش نیاید. همه‌ی رنگ‌ها را می‌شود به‌طور معمول خرید.',
      },
      {
        q: 'اگر نتیجه خوب نبود چه کنم؟',
        a: 'زیر خروجی، گزینه‌ی «ثبت مشکل و بازگشت وجه» وجود دارد. دلیل را انتخاب می‌کنی و در همین دمو مبلغ پرو فوراً به کیف پول نمایشی برمی‌گردد (یا اگر پرو رایگان بوده، سهمیه‌ات برمی‌گردد). سابقه‌ی پرو و وضعیت بازگشت وجه در تاریخچه‌ی اتاق پرو می‌ماند.',
      },
      {
        q: 'آیا از هوش مصنوعی واقعی استفاده می‌شود؟',
        a: 'نه. در نسخه‌ی نمایشی هیچ مدل هوش مصنوعی یا سرویس پردازش تصویری فراخوانی نمی‌شود؛ خروجی یک ترکیب‌بندی گرافیکی روی canvas است تا جریان کامل محصول قابل امتحان باشد. در نسخه‌ی واقعی، اتصال به سرویس پرو مجازی و سیاست نگهداری تصاویر جداگانه اطلاع‌رسانی می‌شود.',
      },
    ],
  },
  {
    id: 'wallet',
    icon: Wallet,
    title: 'کیف پول و پرداخت',
    desc: 'اعتبار نمایشی، پرداخت سفارش و بازگشت وجه',
    items: [
      {
        q: 'کیف پول نمایشی از کجا آمد؟',
        a: 'برای این‌که بتوانی تمام جریان‌ها را امتحان کنی، کیف پول با ۵۰۰٬۰۰۰ تومان اعتبار نمایشی هدیه شروع می‌شود. این عدد واقعی نیست و فقط در مرورگر خودت نگه داشته می‌شود. از بخش «کیف پول» در حسابت می‌توانی موجودی نمایشی اضافه کنی.',
      },
      {
        q: 'پرداخت سفارش چطور انجام می‌شود؟',
        a: 'در مرحله‌ی پرداخت، یا مبلغ از کیف پول نمایشی کم می‌شود یا یک درگاه بانکی شبیه‌سازی‌شده باز می‌شود که می‌توانی در آن پرداخت موفق یا خطای بانکی را شبیه‌سازی کنی. هیچ اتصالی به بانک یا درگاه واقعی وجود ندارد و اطلاعات کارت ذخیره نمی‌شود.',
      },
      {
        q: 'اگر سفارش را لغو کنم چه می‌شود؟',
        a: 'در این دمو، لغو سفارش از صفحه‌ی سفارش یا «سفارش‌های من» کل مبلغ سفارش را به کیف پول نمایشی برمی‌گرداند و تراکنش برگشت در دفتر کیف پول ثبت می‌شود. این کار برای این است که جریان بازگشت وجه قابل مشاهده باشد.',
      },
      {
        q: 'چرا دکمه‌ی پرداخت از کیف پول غیرفعال است؟',
        a: 'یعنی موجودی کیف پول نمایشی برای مبلغ این سفارش کافی نیست. می‌توانی از دکمه‌ی «افزایش موجودی نمایشی» استفاده کنی یا روش پرداخت را روی درگاه نمایشی بگذاری.',
      },
    ],
  },
  {
    id: 'shipping',
    icon: Truck,
    title: 'ارسال و تحویل',
    desc: 'روش‌ها، هزینه‌ها و زمان تقریبی',
    items: [
      {
        q: 'روش‌های ارسال چیست؟',
        a: `سه روش نمایشی داریم: پست پیشتاز (۴۵٬۰۰۰ تومان، ۲ تا ۴ روز کاری)، پیک تهران (۷۵٬۰۰۰ تومان، تحویل ۲۴ ساعته) و تحویل حضوری از گالری (رایگان، همین امروز). زمان‌ها و هزینه‌ها نمونه‌اند و در نسخه‌ی واقعی به‌روزرسانی می‌شوند.`,
      },
      {
        q: 'ارسال رایگان از چه مبلغی است؟',
        a: `سفارش‌های با جمع کالای بالای ${formatToman(FREE_SHIPPING_THRESHOLD_TOMAN)} (به‌جز تحویل حضوری) ارسال رایگان دارند. در سبد خرید و صفحه‌ی پرداخت می‌توانی نوار پیشرفت تا ارسال رایگان را ببینی.`,
      },
      {
        q: 'سفارش من واقعاً ارسال می‌شود؟',
        a: 'نه. این یک دموی نمایشی است؛ سفارش‌ها فقط در مرورگر ثبت می‌شوند و کد پیگیری و مراحل ارسال صرفاً شبیه‌سازی‌شده‌اند. هیچ کالایی بسته‌بندی یا ارسال نمی‌شود.',
      },
    ],
  },
  {
    id: 'returns',
    icon: RotateCcw,
    title: 'بازگشت و تعویض',
    desc: 'مهلت، شرایط و هزینه‌ها',
    items: [
      {
        q: 'چند روز مهلت بازگشت دارم؟',
        a: `تا ${toFa(RETURN_WINDOW_DAYS)} روز پس از تحویل، در صورت سالم بودن لباس و باقی‌بودن برچسب‌ها، امکان بازگشت یا تعویض سایز وجود دارد. در این دمو چون ارسال واقعی نیست، بازگشت کالا به‌صورت لغو سفارش با برگشت وجه به کیف پول نمایش داده می‌شود.`,
      },
      {
        q: 'هزینه‌ی بازگشت با کیست؟',
        a: 'در نسخه‌ی واقعی، هزینه‌ی ارسال بازگشت به‌عهده‌ی مشتری است، مگر این‌که کالا ایراد فنی یا ارسال اشتباه داشته باشد. در این دمو هیچ هزینه‌ای بابت بازگشت کسر نمی‌شود.',
      },
      {
        q: 'لباس‌ها سایز استاندارد دارند؟',
        a: 'لباس‌های بالاتنه S تا XXL و شلوارها ۳۰ تا ۳۸ هستند. در صفحه‌ی هر محصول جدول تقریبی سایز (دور سینه/کمر و قد) و مشخصات مدل وجود دارد. این اعداد نمایشی‌اند؛ برای انتخاب مطمئن‌تر با پشتیبانی هماهنگ کن.',
      },
    ],
  },
  {
    id: 'demo',
    icon: ShieldCheck,
    title: 'درباره‌ی این دمو',
    desc: 'چه چیزهایی واقعی نیستند و داده‌ها کجا می‌مانند',
    items: [
      {
        q: 'در این نسخه چه چیزهایی واقعی نیست؟',
        a: 'پرداخت بانکی، پیامک کد تأیید، ارسال کالا، موجودی انبار و هوش مصنوعی اتاق پرو واقعی نیستند. هیچ سروری یا پایگاه‌داده‌ای پشت این دمو نیست. کد یک‌بارمصرف نمایشی در خود صفحه نشان داده می‌شود (مثلاً ۱۲۳۴۵۶).',
      },
      {
        q: 'اطلاعات من کجا ذخیره می‌شود؟',
        a: 'همه‌چیز (حساب نمایشی، سبد خرید، کیف پول، سفارش‌ها و سابقه‌ی پرو) فقط در حافظه‌ی محلی مرورگر خودت (localStorage) با کلید tanpoosh-demo-v1 ذخیره می‌شود و به هیچ سروری ارسال نمی‌شود. عکس‌های اتاق پرو اصلاً ذخیره نمی‌شوند.',
      },
      {
        q: 'چطور همه‌چیز را از اول شروع کنم؟',
        a: 'در پایین همه‌ی صفحه‌ها، در فوتر، گزینه‌ی «بازنشانی دمو» هست. با تأیید آن، سبد خرید، سفارش‌ها، کیف پول و سابقه‌ی پرو پاک می‌شوند و کیف پول دوباره با ۵۰۰٬۰۰۰ تومان اعتبار نمایشی شروع می‌کند.',
      },
      {
        q: 'عکس‌ها و نمای سه‌بعدی از کجا آمده‌اند؟',
        a: 'عکس‌های محصولات، عکس واقعی لباس‌ها از Unsplash هستند که برای این دمو انتخاب شده‌اند. نمای سه‌بعدی هم با Three.js از روی همان عکس واقعی لباس (برش شفاف با رنگ انتخابی) ساخته می‌شود: عکس روی یک سطح کمی برجسته می‌نشیند و با کشیدن می‌چرخد؛ نه یک مدل کارتونی.',
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="pb-6">
      <section className="border-b border-line bg-surface">
        <div className="container-page py-10 sm:py-12">
          <nav className="flex items-center gap-1.5 text-xs text-muted" aria-label="مسیر صفحه">
            <Link href="/" className="hover:text-ink">خانه</Link>
            <span>/</span>
            <span className="text-ink-soft">راهنما</span>
          </nav>
          <p className="eyebrow mt-5">راهنما و پرسش‌های پرتکرار</p>
          <h1 className="section-title mt-3">هر چیزی که قبل از شروع خوب است بدانی.</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-8 text-ink-soft">
            این صفحه هم راهنمای خرید در نسخه‌ی واقعی است و هم توضیح می‌دهد در این دموی نمایشی چه چیزهایی شبیه‌سازی شده‌اند.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-xs font-bold text-ink-soft transition-colors hover:border-ink/40 hover:text-ink"
              >
                <s.icon className="h-3.5 w-3.5 text-accent" />
                {s.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="container-page grid items-start gap-8 pt-10 lg:grid-cols-[0.72fr_1.28fr]">
        {/* سایدبار خلاصه */}
        <aside className="card space-y-4 p-5 lg:sticky lg:top-[calc(var(--demo-h)+var(--header-h)+1rem)]">
          <h2 className="flex items-center gap-2 text-base font-extrabold">
            <HelpCircle className="h-5 w-5 text-accent" />
            خلاصه‌ی سریع
          </h2>
          <ul className="space-y-3 text-[13px] leading-7 text-ink-soft">
            <li className="flex items-start gap-2.5">
              <Sparkles className="mt-1 h-4 w-4 shrink-0 text-accent" />
              {toFa(TRYON_FREE_ATTEMPTS)} پرو مجازی رایگان؛ بعد از آن هر پرو {formatToman(TRYON_PRICE_TOMAN)} از کیف پول.
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-accent" />
              عکس اتاق پرو فقط در مرورگر خودت پردازش می‌شود و ذخیره یا ارسال نمی‌شود.
            </li>
            <li className="flex items-start gap-2.5">
              <Truck className="mt-1 h-4 w-4 shrink-0 text-accent" />
              ارسال رایگان بالای {formatToman(FREE_SHIPPING_THRESHOLD_TOMAN)}؛ پست ۲ تا ۴ روز کاری.
            </li>
            <li className="flex items-start gap-2.5">
              <RotateCcw className="mt-1 h-4 w-4 shrink-0 text-accent" />
              {toFa(RETURN_WINDOW_DAYS)} روز مهلت بازگشت یا تعویض سایز پس از تحویل.
            </li>
            <li className="flex items-start gap-2.5">
              <CreditCard className="mt-1 h-4 w-4 shrink-0 text-accent" />
              پرداخت و پیامک واقعی نیست؛ کیف پول با ۵۰۰٬۰۰۰ تومان اعتبار نمایشی شروع می‌کند.
            </li>
          </ul>
          <div className="rounded-2xl border border-dashed border-line bg-paper/70 px-4 py-3 text-[11px] leading-6 text-muted">
            اطلاعات این دمو فقط در مرورگر همین دستگاه می‌ماند. برای شروع تازه از «بازنشانی دمو» در پایین صفحه استفاده کن.
          </div>
        </aside>

        {/* بخش‌ها */}
        <div className="space-y-12">
          {SECTIONS.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-32">
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-dark">
                  <section.icon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-xl font-extrabold sm:text-2xl">{section.title}</h2>
                  <p className="mt-1 text-[13px] text-muted">{section.desc}</p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {section.items.map((item) => (
                  <details key={item.q} className="group rounded-2xl border border-line bg-surface px-4 open:bg-white sm:px-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-[15px] font-bold text-ink [&::-webkit-details-marker]:hidden">
                      <span>{item.q}</span>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-paper text-muted ring-1 ring-line transition-transform group-open:rotate-45 group-open:bg-ink group-open:text-paper">
                        <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
                          <path d="M9 3h2v14H9zM3 9h14v2H3z" />
                        </svg>
                      </span>
                    </summary>
                    <div className="pb-5 pr-0 text-sm leading-8 text-ink-soft sm:pr-2">{item.a}</div>
                  </details>
                ))}
              </div>
            </section>
          ))}

          <div className="flex flex-col items-start justify-between gap-4 rounded-[24px] bg-ink p-6 text-paper sm:flex-row sm:items-center">
            <div>
              <p className="flex items-center gap-2 font-extrabold">
                <Package className="h-4 w-4 text-accent-soft" />
                جوابت را پیدا نکردی؟
              </p>
              <p className="mt-1 text-xs leading-6 text-paper/65">
                این یک دموی نمایشی است و پشتیبانی واقعی ندارد؛ اما می‌توانی جریان‌ها را از فروشگاه و اتاق پرو امتحان کنی.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Link href="/shop" className="btn btn-primary btn-sm">
                رفتن به فروشگاه
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link href="/try-on" className="btn btn-sm border border-paper/25 bg-paper/5 text-paper hover:bg-paper/10">
                اتاق پرو
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
