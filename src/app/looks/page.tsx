import type { Metadata } from 'next';
import Image from '@/components/app-image';
import Link from 'next/link';
import { ArrowLeft, Shirt, Sparkles } from 'lucide-react';
import { LOOKS } from '@/lib/catalog';
import { toFa } from '@/lib/format';
import LookCard from '@/components/look-card';

export const metadata: Metadata = {
  title: 'ست‌های آماده',
  description: 'چهار ست هماهنگ از کمد کپسولی تن‌پوش برای دفتر، آخر هفته و شب‌های سرد؛ هر ست را می‌توانی یک‌جا به سبد اضافه کنی.',
};

export default function LooksPage() {
  return (
    <div className="pb-6">
      <section className="relative overflow-hidden border-b border-line bg-surface">
        <div className="container-page py-10 sm:py-14">
          <nav className="flex items-center gap-1.5 text-xs text-muted" aria-label="مسیر صفحه">
            <Link href="/" className="hover:text-ink">خانه</Link>
            <span>/</span>
            <span className="text-ink-soft">ست‌های آماده</span>
          </nav>
          <div className="mt-5 grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="eyebrow">ست‌های آماده</p>
              <h1 className="section-title mt-3">ست‌های پیشنهادی، آماده‌ی پوشیدن.</h1>
              <p className="mt-4 max-w-2xl text-[15px] leading-8 text-ink-soft">
                اگر وقت ست‌کردن نداری یا نمی‌دانی از کجا شروع کنی، این چهار ترکیب را ببین. رنگ‌ها و سایزها از قبل با هم هماهنگ
                شده‌اند و هر ست را می‌توانی یک‌جا به سبد اضافه کنی؛ بعد در سبد یا صفحه‌ی محصول هر تکه را عوض کن.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link href="/shop" className="btn btn-primary">
                  خرید تکه‌ای از فروشگاه
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link href="/try-on" className="btn btn-outline">
                  <Sparkles className="h-4 w-4 text-accent" />
                  امتحان اتاق پرو
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {LOOKS.map((look) => (
                <a
                  key={look.slug}
                  href={`#${look.slug}`}
                  className="group relative block aspect-[5/4] overflow-hidden rounded-2xl border border-line bg-sand"
                >
                  <Image src={look.image} alt={look.titleFa} fill sizes="(min-width: 1024px) 22vw, 45vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
                  <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2 text-paper">
                    <span className="text-xs font-extrabold">{look.titleFa}</span>
                    <span className="flex items-center gap-1 text-[10px] text-paper/80">
                      <Shirt className="h-3.5 w-3.5" />
                      {toFa(look.items.length)} تکه
                    </span>
                  </div>
                  <span className="absolute right-2.5 top-2.5 rounded-full bg-paper/85 px-2 py-0.5 text-[10px] font-bold text-ink backdrop-blur">
                    ست {toFa(LOOKS.indexOf(look) + 1)}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container-page space-y-8 pt-10">
        {LOOKS.map((look, i) => (
          <LookCard key={look.slug} look={look} index={i} />
        ))}

        <p className="rounded-2xl border border-dashed border-line bg-surface/60 px-5 py-4 text-[12px] leading-7 text-muted">
          قیمت‌ها و موجودی‌ها نمایشی‌اند. ارسال سفارش‌های بالای ۲٬۰۰۰٬۰۰۰ تومان رایگان است و تا ۷ روز پس از تحویل امکان بازگشت یا
          تعویض سایز وجود دارد. تصاویر این صفحه نمونه‌اند و ممکن است ترکیب دقیق رنگ‌ها در واقعیت کمی متفاوت باشد.
        </p>
      </div>
    </div>
  );
}
