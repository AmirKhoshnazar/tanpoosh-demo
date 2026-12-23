'use client';

import React, { useState } from 'react';
import Image from '@/components/app-image';
import Link from 'next/link';
import { ArrowLeft, Check, Plus, ShoppingBag, Sparkles } from 'lucide-react';
import { getCollection, getProduct, productImage, stockFor, type Look, type Product } from '@/lib/catalog';
import { formatRial, toFa } from '@/lib/format';
import { useStore } from '@/lib/store';

function lookItemPrice(item: Look['items'][number]): { product?: Product; available: boolean; priceRial: number } {
  const product = getProduct(item.productSlug);
  const available = product ? stockFor(product.slug, item.colorName, item.size) > 0 : false;
  return { product, available, priceRial: product?.priceRial ?? 0 };
}

export default function LookCard({ look, index }: { look: Look; index: number }) {
  const { addToCart, hydrated } = useStore();
  const [addedResult, setAddedResult] = useState<{ added: number; skipped: number } | null>(null);
  const collection = getCollection(look.collectionSlug);
  const items = look.items.map(lookItemPrice);
  const totalRial = items.reduce((s, it) => s + it.priceRial, 0);
  const totalCompare = items.reduce((s, it) => s + (it.product?.compareAtPriceRial ?? 0), 0);
  const savingRial = Math.max(0, totalCompare - totalRial);

  const addLook = () => {
    if (!hydrated) return;
    let added = 0;
    let skipped = 0;
    for (const item of look.items) {
      const product = getProduct(item.productSlug);
      if (!product) continue;
      const ok = addToCart(item.productSlug, item.colorName, item.size, 1, true);
      if (ok) added += 1;
      else skipped += 1;
    }
    if (added > 0) {
      setAddedResult({ added, skipped });
    } else if (skipped > 0) {
      setAddedResult({ added: 0, skipped });
    }
  };

  return (
    <article
      id={look.slug}
      className={`grid scroll-mt-32 overflow-hidden rounded-[28px] border border-line bg-surface lg:grid-cols-[0.9fr_1.1fr] ${
        index % 2 === 1 ? 'lg:grid-cols-[1.1fr_0.9fr]' : ''
      }`}
    >
      <div className={`relative min-h-[320px] lg:min-h-[440px] ${index % 2 === 1 ? 'lg:order-2' : ''}`}>
        <Image
          src={look.image}
          alt={look.titleFa}
          fill
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-transparent to-transparent" />
        <div className="absolute right-4 top-4">
          <span className="pill bg-paper/90 text-ink backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            ست {toFa(index + 1)} · {toFa(look.items.length)} تکه
          </span>
        </div>
        <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 text-paper">
          <div>
            <p className="text-[11px] text-paper/75">{collection?.titleFa}</p>
            <h2 className="mt-0.5 text-2xl font-black">{look.titleFa}</h2>
          </div>
          {savingRial > 0 && (
            <span className="shrink-0 rounded-full bg-accent px-3 py-1 text-[11px] font-bold text-white">
              {formatRial(savingRial)} صرفه‌جویی
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col justify-center p-6 sm:p-8">
        <p className="text-[15px] leading-8 text-ink-soft">{look.descriptionFa}</p>

        <ul className="mt-6 space-y-3">
          {items.map((it, i) => {
            const item = look.items[i];
            return (
              <li key={`${item.productSlug}-${item.colorName}-${item.size}`} className="flex items-center gap-3.5 rounded-2xl border border-line bg-paper/70 p-2.5 pl-4">
                {it.product ? (
                  <Link href={`/product/${it.product.slug}`} className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                    <Image src={productImage(it.product, 0)} alt={it.product.nameFa} fill sizes="56px" className="object-cover" />
                  </Link>
                ) : (
                  <span className="h-16 w-14 shrink-0 rounded-xl bg-sand" />
                )}
                <div className="min-w-0 flex-1">
                  <Link href={it.product ? `/product/${it.product.slug}` : '#'} className="block truncate text-sm font-bold text-ink hover:text-accent">
                    {it.product?.nameFa ?? 'محصول'}
                  </Link>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {item.colorName} · سایز {toFa(item.size)}
                    {!it.available && <span className="mr-1.5 font-bold text-danger">· ناموجود</span>}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-extrabold text-ink-soft">{formatRial(it.priceRial)}</span>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-dashed border-line pt-5">
          <div>
            <p className="text-[11px] text-muted">جمع ست ({toFa(look.items.length)} تکه)</p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-xl font-black text-ink">{formatRial(totalRial)}</span>
              {savingRial > 0 && <span className="text-xs text-muted line-through">{formatRial(totalCompare)}</span>}
            </div>
          </div>
          <button
            type="button"
            onClick={addLook}
            disabled={!hydrated}
            className={`btn ${addedResult && addedResult.added > 0 ? 'btn-dark' : 'btn-primary'}`}
            aria-live="polite"
          >
            {addedResult && addedResult.added > 0 ? (
              <>
                <Check className="h-4 w-4" />
                به سبد اضافه شد
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                افزودن کل ست به سبد
              </>
            )}
          </button>
        </div>

        {addedResult && (
          <div
            className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2.5 text-xs text-ink-soft ring-1 ${
              addedResult.added > 0 ? 'bg-[#f2f7f1] ring-sage/20' : 'bg-accent-soft/60 ring-accent/20'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Plus className="h-3.5 w-3.5 text-sage" />
              {addedResult.added > 0
                ? addedResult.skipped > 0
                  ? `${toFa(addedResult.added)} تکه به سبد اضافه شد؛ ${toFa(addedResult.skipped)} تکه فعلاً ناموجود بود.`
                  : 'همه‌ی تکه‌های این ست به سبد اضافه شدند.'
                : 'تکه‌های این ست فعلاً ناموجودند؛ رنگ یا سایز دیگری را از صفحه‌ی محصول انتخاب کن.'}
            </span>
            {addedResult.added > 0 && (
              <Link href="/cart" className="inline-flex items-center gap-1 font-bold text-accent hover:text-accent-dark">
                دیدن سبد <ArrowLeft className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        )}

        <p className="mt-3 text-[11px] leading-6 text-muted">
          سایزهای این ست پیشنهادی‌اند؛ قبل از پرداخت در سبد می‌توانی رنگ و سایز هر تکه را عوض کنی.
        </p>
      </div>
    </article>
  );
}
