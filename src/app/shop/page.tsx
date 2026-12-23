'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Image from '@/components/app-image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Filter, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { COLLECTIONS, PRODUCTS, getCollection, type Product } from '@/lib/catalog';
import { normalizePersianText, toFa } from '@/lib/format';
import ProductCard from '@/components/product-card';
import { PageLoader } from '@/components/site-shell';

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'discount' | 'name';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'featured', label: 'پیشنهاد تن‌پوش' },
  { key: 'price-asc', label: 'ارزان‌ترین' },
  { key: 'price-desc', label: 'گران‌ترین' },
  { key: 'discount', label: 'بیشترین تخفیف' },
  { key: 'name', label: 'به ترتیب الفبا' },
];

function discountOf(p: Product): number {
  return p.compareAtPriceRial ? (p.compareAtPriceRial - p.priceRial) / p.compareAtPriceRial : 0;
}

function sortProducts(list: Product[], sort: SortKey): Product[] {
  const arr = [...list];
  if (sort === 'price-asc') arr.sort((a, b) => a.priceRial - b.priceRial);
  else if (sort === 'price-desc') arr.sort((a, b) => b.priceRial - a.priceRial);
  else if (sort === 'discount') arr.sort((a, b) => discountOf(b) - discountOf(a));
  else if (sort === 'name') arr.sort((a, b) => a.nameFa.localeCompare(b.nameFa, 'fa'));
  else arr.sort((a, b) => Number(b.featured) - Number(a.featured));
  return arr;
}

function ShopInner() {
  const sp = useSearchParams();
  const spKey = sp.toString();

  const [query, setQuery] = useState('');
  const [collection, setCollection] = useState('all');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState<SortKey>('featured');
  const [tryonOnly, setTryonOnly] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(spKey);
    setQuery(params.get('q') ?? '');
    setCollection(params.get('collection') ?? 'all');
    setCategory(params.get('category') ?? 'all');
    const s = params.get('sort');
    setSort(SORTS.some((x) => x.key === s) ? (s as SortKey) : 'featured');
    setTryonOnly(params.get('tryon') === '1');
  }, [spKey]);

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of PRODUCTS) map.set(p.category, (map.get(p.category) ?? 0) + 1);
    return Array.from(map.entries());
  }, []);

  const activeCollection = collection !== 'all' ? getCollection(collection) : undefined;

  const filtered = useMemo(() => {
    const q = normalizePersianText(query);
    let list = PRODUCTS.filter((p) => {
      if (collection !== 'all' && p.collectionSlug !== collection) return false;
      if (category !== 'all' && p.category !== category) return false;
      if (tryonOnly && !p.tryonEnabled) return false;
      if (q) {
        const hay = normalizePersianText(
          [p.nameFa, p.category, p.shortDescriptionFa, p.fabric, p.colors.map((c) => c.name).join(' '), ...COLLECTIONS.filter((c) => c.slug === p.collectionSlug).map((c) => c.titleFa)].join(' '),
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    list = sortProducts(list, sort);
    return list;
  }, [query, collection, category, sort, tryonOnly]);

  const hasFilters = query.trim() !== '' || collection !== 'all' || category !== 'all' || tryonOnly || sort !== 'featured';

  const clearFilters = () => {
    setQuery('');
    setCollection('all');
    setCategory('all');
    setTryonOnly(false);
    setSort('featured');
    if (typeof window !== 'undefined') window.history.replaceState(null, '', '/shop');
  };

  return (
    <div className="pb-4">
      {/* هدر فروشگاه */}
      <section className="relative overflow-hidden border-b border-line bg-ink text-paper">
        <Image
          src={activeCollection?.image ?? '/images/editorial/look-rail.jpg'}
          alt=""
          aria-hidden
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-ink/90 via-ink/70 to-ink/45" />
        <div className="container-page relative py-10 sm:py-14">
          <nav className="flex items-center gap-1.5 text-xs text-paper/60" aria-label="مسیر صفحه">
            <Link href="/" className="hover:text-paper">خانه</Link>
            <span>/</span>
            <span className="text-paper/85">{activeCollection ? activeCollection.titleFa : 'فروشگاه'}</span>
          </nav>
          <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow !text-accent-soft">{activeCollection ? 'کالکشن' : 'کمد کپسولی'}</p>
              <h1 className="section-title mt-3 !text-paper">{activeCollection ? activeCollection.titleFa : 'همه‌ی لباس‌ها'}</h1>
              <p className="mt-2 text-sm leading-7 text-paper/75 sm:text-[15px]">
                {activeCollection ? activeCollection.descriptionFa : 'شانزده تکه‌ی هماهنگ برای پاییز و زمستان؛ عکس واقعی، نمای سه‌بعدی و امکان پرو مجازی برای بیشتر لباس‌ها.'}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 text-xs text-paper/70">
              <Sparkles className="h-4 w-4 text-accent-soft" />
              {toFa(PRODUCTS.length)} محصول · {toFa(COLLECTIONS.length)} کالکشن
            </div>
          </div>
        </div>
      </section>

      <div className="container-page pt-7">
        {/* نوار جست‌وجو و مرتب‌سازی */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجو در محصولات: هودی، پنبه، سرمه‌ای…"
              className="field !pr-10"
              aria-label="جست‌وجو در محصولات"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:text-ink"
                aria-label="پاک‌کردن جست‌وجو"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTryonOnly((v) => !v)}
              aria-pressed={tryonOnly}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors ${
                tryonOnly ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-ink-soft hover:bg-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              فقط قابل پرو مجازی
            </button>

            <div className="relative">
              <SlidersHorizontal className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="field no-native-select !min-h-[42px] !w-auto !py-1.5 !pr-9 !pl-8 !text-xs !font-bold"
                aria-label="مرتب‌سازی"
              >
                {SORTS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
              <svg className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>

        {/* کالکشن‌ها */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="ml-1 flex items-center gap-1.5 text-xs font-bold text-muted">
            <Filter className="h-3.5 w-3.5" />
            کالکشن:
          </span>
          <button
            type="button"
            onClick={() => setCollection('all')}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
              collection === 'all' ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-ink-soft hover:bg-white'
            }`}
          >
            همه
          </button>
          {COLLECTIONS.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setCollection(c.slug)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                collection === c.slug ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-ink-soft hover:bg-white'
              }`}
            >
              {c.titleFa}
            </button>
          ))}
        </div>

        {/* دسته‌بندی‌ها */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="ml-1 flex items-center gap-1.5 text-xs font-bold text-muted">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            دسته:
          </span>
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
              category === 'all' ? 'bg-accent text-white' : 'bg-accent-soft/60 text-accent-dark hover:bg-accent-soft'
            }`}
          >
            همه
          </button>
          {categories.map(([cat, count]) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                category === cat ? 'bg-accent text-white' : 'bg-accent-soft/60 text-accent-dark hover:bg-accent-soft'
              }`}
            >
              {cat} <span className="opacity-60">({toFa(count)})</span>
            </button>
          ))}
        </div>

        {/* نتیجه‌ها */}
        <div className="mt-7 flex items-center justify-between gap-3 border-t border-line/70 pt-5">
          <p className="text-sm text-ink-soft">
            <span className="font-extrabold text-ink">{toFa(filtered.length)}</span> محصول
            {activeCollection && <span> در «{activeCollection.titleFa}»</span>}
            {category !== 'all' && <span> با دسته‌ی «{category}»</span>}
          </p>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:text-accent-dark">
              <X className="h-3.5 w-3.5" />
              پاک‌کردن فیلترها
            </button>
          )}
        </div>

        {filtered.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
            {filtered.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center justify-center gap-4 rounded-[24px] border border-dashed border-line bg-surface/60 px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-paper text-2xl">🔎</span>
            <h2 className="text-xl font-extrabold">چیزی با این فیلترها پیدا نشد</h2>
            <p className="max-w-md text-sm leading-7 text-muted">
              شاید عبارت جست‌وجو خیلی خاص است. فیلترها را پاک کن یا یکی از کلمات ساده‌تر مثل «هودی»، «پنبه» یا «سرمه‌ای» را امتحان کن.
            </p>
            <button type="button" onClick={clearFilters} className="btn btn-dark btn-sm">
              نمایش همه‌ی محصولات
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<PageLoader label="در حال چیدن قفسه‌ها…" />}>
      <ShopInner />
    </Suspense>
  );
}
