import type { Metadata } from 'next';
import Image from '@/components/app-image';
import Link from 'next/link';
import { ArrowLeft, Layers, Sparkles } from 'lucide-react';
import { COLLECTIONS, LOOKS, productsOfCollection } from '@/lib/catalog';
import { toFa } from '@/lib/format';
import ProductCard from '@/components/product-card';

export const metadata: Metadata = {
  title: 'کالکشن‌ها',
  description: 'سه کالکشن کپسولی تن‌پوش برای پاییز و زمستان، روزهای اداری و آخر هفته‌های راحت؛ با عکس واقعی و نمای سه‌بعدی.',
};

const ACCENTS = [
  { bg: 'bg-accent-soft/50', chip: 'bg-accent text-white' },
  { bg: 'bg-[#e7ece4]/70', chip: 'bg-sage text-white' },
  { bg: 'bg-sand', chip: 'bg-ink text-paper' },
];

export default function CollectionsPage() {
  return (
    <div className="pb-6">
      {/* هدر */}
      <section className="relative overflow-hidden border-b border-line">
        <Image
          src="/images/editorial/look-rail.jpg"
          alt=""
          aria-hidden
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-paper via-paper/90 to-paper/65" />
        <div className="container-page relative py-10 sm:py-14">
          <nav className="flex items-center gap-1.5 text-xs text-muted" aria-label="مسیر صفحه">
            <Link href="/" className="hover:text-ink">خانه</Link>
            <span>/</span>
            <span className="text-ink-soft">کالکشن‌ها</span>
          </nav>
          <p className="eyebrow mt-5">کالکشن‌ها</p>
          <h1 className="section-title mt-3 max-w-2xl">از کجا شروع می‌کنی؟</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-8 text-ink-soft">
            هر کالکشن برای یک موقعیت مشخص بسته شده: روزهای سرد، روزهای اداری، یا آخر هفته‌های بی‌تکلف. لازم نیست همه را بخری؛
            از هر کالکشن همان تکه‌هایی را بردار که با زندگی‌ات جور است.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {COLLECTIONS.map((c, i) => (
              <a
                key={c.slug}
                href={`#${c.slug}`}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-transform hover:-translate-y-0.5 ${ACCENTS[i % ACCENTS.length].chip}`}
              >
                {c.titleFa}
                <span className="text-[11px] opacity-75">{toFa(productsOfCollection(c.slug).length)} تکه</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="container-page space-y-16 pt-12">
        {COLLECTIONS.map((c, i) => {
          const products = productsOfCollection(c.slug);
          const looks = LOOKS.filter((l) => l.collectionSlug === c.slug);
          const accent = ACCENTS[i % ACCENTS.length];
          return (
            <section key={c.slug} id={c.slug} className="scroll-mt-32">
              <div className="grid overflow-hidden rounded-[28px] border border-line bg-surface lg:grid-cols-[0.95fr_1.05fr]">
                <div className={`relative min-h-[280px] lg:min-h-[360px] ${i % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <Image
                    src={c.image}
                    alt={c.titleFa}
                    fill
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
                  <div className="absolute bottom-4 right-4 flex flex-wrap gap-2">
                    <span className="pill bg-paper/90 text-ink backdrop-blur">
                      <Layers className="h-3.5 w-3.5 text-accent" />
                      {toFa(products.length)} تکه
                    </span>
                    {looks.length > 0 && (
                      <span className="pill bg-ink/75 text-paper backdrop-blur">
                        <Sparkles className="h-3.5 w-3.5 text-accent-soft" />
                        {toFa(looks.length)} ست آماده
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-9">
                  <p className="text-xs font-bold text-accent">{c.subtitleFa}</p>
                  <h2 className="section-title mt-2 !text-[1.7rem] sm:!text-[2.1rem]">{c.titleFa}</h2>
                  <p className="mt-3 text-[15px] leading-8 text-ink-soft">{c.descriptionFa}</p>
                  <div className="mt-6 flex flex-wrap gap-2.5">
                    <Link href={`/shop?collection=${c.slug}`} className="btn btn-primary">
                      دیدن محصولات این کالکشن
                      <ArrowLeft className="h-4 w-4" />
                    </Link>
                    {looks.length > 0 && (
                      <Link href={`/looks#${looks[0].slug}`} className="btn btn-outline">
                        ست‌های آماده
                      </Link>
                    )}
                  </div>
                  <div className={`mt-6 flex flex-wrap gap-1.5 rounded-2xl ${accent.bg} px-3.5 py-2.5 text-[11px] text-ink-soft`}>
                    {products.map((p) => (
                      <span key={p.slug} className="rounded-full bg-paper/70 px-2.5 py-0.5 font-semibold">
                        {p.nameFa}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
                {products.map((p) => (
                  <ProductCard key={p.slug} product={p} />
                ))}
              </div>
            </section>
          );
        })}

        <section className="flex flex-col items-start justify-between gap-5 rounded-[24px] bg-ink p-6 text-paper sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="text-lg font-extrabold">وقت ست‌کردن نداری؟</p>
            <p className="mt-1.5 max-w-xl text-sm leading-7 text-paper/65">
              چهار ست آماده داریم که می‌شود هر کدام را با یک کلیک به سبد اضافه کرد؛ ترکیب‌ها از قبل با هم هماهنگ شده‌اند.
            </p>
          </div>
          <Link href="/looks" className="btn btn-primary shrink-0">
            دیدن ست‌های آماده
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </div>
  );
}
