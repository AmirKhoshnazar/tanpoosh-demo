'use client';

import React from 'react';
import Link from 'next/link';
import Image from '@/components/app-image';
import { Plus, Sparkles } from 'lucide-react';
import { sizesFor, stockFor, type Product } from '@/lib/catalog';
import { formatRial } from '@/lib/format';
import { useStore } from '@/lib/store';

export function discountPercent(product: Product): number {
  if (!product.compareAtPriceRial) return 0;
  return Math.round(((product.compareAtPriceRial - product.priceRial) / product.compareAtPriceRial) * 100);
}

/** اولین ترکیب رنگ/سایز موجود را برمی‌گرداند (برای افزودن سریع). */
export function firstAvailableVariant(product: Product): { colorName: string; size: string } | null {
  const sizes = sizesFor(product);
  for (const color of product.colors) {
    for (const size of sizes) {
      if (stockFor(product.slug, color.name, size) > 0) return { colorName: color.name, size };
    }
  }
  return null;
}

export default function ProductCard({ product, className = '' }: { product: Product; className?: string }) {
  const { addToCart } = useStore();
  const discount = discountPercent(product);
  const soldOut = !firstAvailableVariant(product);
  const second = product.images[1];

  const quickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const variant = firstAvailableVariant(product);
    if (variant) addToCart(product.slug, variant.colorName, variant.size, 1);
  };

  return (
    <article className={`group relative ${className}`}>
      <Link href={`/product/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] border border-line/70 bg-sand">
          <Image
            src={product.images[0]}
            alt={product.nameFa}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.045]"
          />
          {second && (
            <Image
              src={second}
              alt=""
              aria-hidden
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
            <div className="flex flex-col gap-1.5">
              {discount > 0 && (
                <span className="pill bg-ink text-paper shadow-soft">٪{discount.toLocaleString('fa-IR')} تخفیف</span>
              )}
              {soldOut && <span className="pill bg-danger/90 text-white">ناموجود</span>}
            </div>
            {product.tryonEnabled && (
              <span className="pill bg-paper/90 text-ink shadow-soft backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                پرو مجازی
              </span>
            )}
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink/25 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        </div>
      </Link>

      <button
        type="button"
        onClick={quickAdd}
        disabled={soldOut}
        aria-label={`افزودن سریع ${product.nameFa} به سبد`}
        title={soldOut ? 'ناموجود' : 'افزودن سریع به سبد'}
        className="absolute bottom-[calc(20%+0.85rem)] left-3 flex h-10 w-10 translate-y-1 items-center justify-center rounded-full bg-surface text-ink opacity-100 shadow-lift ring-1 ring-line transition-all duration-300 hover:bg-accent hover:text-white disabled:cursor-not-allowed disabled:opacity-40 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100"
      >
        <Plus className="h-5 w-5" />
      </button>

      <div className="mt-3.5 flex items-start justify-between gap-3 px-0.5">
        <div className="min-w-0">
          <Link href={`/product/${product.slug}`} className="block truncate text-[15px] font-bold text-ink hover:text-accent">
            {product.nameFa}
          </Link>
          <p className="mt-0.5 text-xs text-muted">
            {product.category} · {product.colors.length.toLocaleString('fa-IR')} رنگ
          </p>
        </div>
        <div className="shrink-0 text-left">
          <div className="text-[15px] font-extrabold text-ink">{formatRial(product.priceRial)}</div>
          {product.compareAtPriceRial && (
            <div className="text-xs text-muted line-through decoration-muted/60">{formatRial(product.compareAtPriceRial)}</div>
          )}
        </div>
      </div>

      <div className="mt-2 flex items-center gap-1.5">
        {product.colors.map((c) => (
          <span
            key={c.name}
            title={c.name}
            className="h-3.5 w-3.5 rounded-full ring-1 ring-ink/15 ring-offset-2 ring-offset-paper"
            style={{ backgroundColor: c.hex }}
          />
        ))}
      </div>
    </article>
  );
}
