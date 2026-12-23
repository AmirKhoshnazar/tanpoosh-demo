'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Pause, Play, Rotate3d } from 'lucide-react';
import type { GarmentKind, Product } from '@/lib/catalog';
import { getProduct } from '@/lib/catalog';
import GarmentViewer from '@/components/three/GarmentViewer';

interface WardrobeItem {
  key: string;
  slug: string;
  label: string;
  kind: GarmentKind;
  pattern: Product['pattern'];
  colors: string[];
  colorNames: string[];
}

const WARDROBE: WardrobeItem[] = [
  {
    key: 'tshirt',
    slug: 'heavy-cotton-tshirt',
    label: 'تی‌شرت',
    kind: 'tshirt',
    pattern: 'jersey',
    colors: ['#EFE7D8', '#2E2A25', '#B4472A'],
    colorNames: ['شیری', 'زغالی', 'آجری'],
  },
  {
    key: 'hoodie',
    slug: 'oversized-hoodie',
    label: 'هودی',
    kind: 'hoodie',
    pattern: 'jersey',
    colors: ['#8A8780', '#26334A', '#E6DCCB'],
    colorNames: ['طوسی', 'سرمه‌ای', 'کرم'],
  },
  {
    key: 'shirt',
    slug: 'classic-oxford-shirt',
    label: 'پیراهن',
    kind: 'shirt',
    pattern: 'weave',
    colors: ['#A9C0D8', '#F5F2EA', '#D8B8AE'],
    colorNames: ['آبی روشن', 'سفید', 'صورتی خاکی'],
  },
  {
    key: 'knit',
    slug: 'crew-neck-knit',
    label: 'پلیور',
    kind: 'knit',
    pattern: 'knit',
    colors: ['#E4D8C3', '#2F4358', '#6E4E3A'],
    colorNames: ['کرم', 'آبی نفتی', 'قهوه‌ای'],
  },
  {
    key: 'blazer',
    slug: 'wool-blazer',
    label: 'کت تک',
    kind: 'blazer',
    pattern: 'smooth',
    colors: ['#243247', '#6B5D4A'],
    colorNames: ['سرمه‌ای', 'خاکی تیره'],
  },
  {
    key: 'jacket',
    slug: 'short-trench-coat',
    label: 'بارانی',
    kind: 'jacket',
    pattern: 'smooth',
    colors: ['#C2A27E', '#5B634D'],
    colorNames: ['شتری', 'زیتونی'],
  },
  {
    key: 'jeans',
    slug: 'straight-jeans',
    label: 'جین',
    kind: 'jeans',
    pattern: 'denim',
    colors: ['#33465E', '#6F8BA8', '#22211F'],
    colorNames: ['آبی تیره', 'آبی روشن', 'مشکی'],
  },
  {
    key: 'trousers',
    slug: 'pleated-trousers',
    label: 'شلوار',
    kind: 'trousers',
    pattern: 'smooth',
    colors: ['#77736C', '#1F1E1C'],
    colorNames: ['طوسی', 'مشکی'],
  },
];

export default function Wardrobe3D() {
  const [activeKey, setActiveKey] = useState('hoodie');
  const [colorIndex, setColorIndex] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);

  const item = WARDROBE.find((w) => w.key === activeKey) ?? WARDROBE[0];
  const color = item.colors[Math.min(colorIndex, item.colors.length - 1)];
  const colorName = item.colorNames[Math.min(colorIndex, item.colors.length - 1)];
  const product = getProduct(item.slug);

  return (
    <div className="grid overflow-hidden rounded-[28px] border border-line bg-surface lg:grid-cols-[1.05fr_0.95fr]">
      {/* صحنه‌ی سه‌بعدی */}
      <div className="relative order-1 min-h-[380px] overflow-hidden bg-[radial-gradient(120%_100%_at_30%_10%,#fbf6ec_0%,#eadfcd_55%,#dccdb6_100%)] sm:min-h-[460px] lg:order-2 lg:min-h-[560px]">
        <div className="pointer-events-none absolute inset-0 diagonal-stripes opacity-40" />
        <GarmentViewer
          key={item.key}
          kind={item.kind}
          slug={item.slug}
          color={color}
          pattern={item.pattern}
          autoRotate={autoRotate}
          interactive
          className="absolute inset-0"
        />
        <div className="pointer-events-none absolute right-4 top-4 flex items-center gap-2">
          <span className="pill bg-paper/85 text-ink backdrop-blur">
            <Rotate3d className="h-3.5 w-3.5 text-accent" />
            نمای سه‌بعدی تعاملی
          </span>
        </div>
        <div className="absolute bottom-4 left-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="flex h-10 items-center gap-2 rounded-full border border-line/70 bg-paper/90 px-3.5 text-xs font-bold text-ink shadow-soft backdrop-blur transition-colors hover:bg-white"
            aria-pressed={!autoRotate}
          >
            {autoRotate ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {autoRotate ? 'توقف چرخش' : 'چرخش خودکار'}
          </button>
        </div>
        <div className="pointer-events-none absolute bottom-4 right-4 hidden text-[11px] text-ink-soft/70 sm:block">
          با کشیدن ماوس یا انگشت، لباس را بچرخانید
        </div>
      </div>

      {/* کنترل‌ها */}
      <div className="order-2 flex flex-col justify-center gap-6 p-6 sm:p-8 lg:order-1 lg:p-10">
        <div>
          <p className="eyebrow">کمد سه‌بعدی</p>
          <h2 className="section-title mt-3">لباس را از هر طرف ببین، بعد تصمیم بگیر.</h2>
          <p className="mt-3 text-sm leading-7 text-muted sm:text-[15px]">
            یکی از تکه‌های کپسول را انتخاب کن و رنگش را عوض کن. نمای سه‌بعدی از روی عکس واقعی همین لباس با رنگ انتخابی ساخته می‌شود؛
            بکش تا بچرخد و حجم، چین‌ها و افت پارچه را از زوایای مختلف ببینی.
          </p>
        </div>

        <div>
          <p className="mb-2.5 text-xs font-bold text-ink-soft">انتخاب لباس</p>
          <div className="flex flex-wrap gap-2">
            {WARDROBE.map((w) => (
              <button
                key={w.key}
                type="button"
                onClick={() => {
                  setActiveKey(w.key);
                  setColorIndex(0);
                }}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-all ${
                  activeKey === w.key
                    ? 'border-ink bg-ink text-paper shadow-soft'
                    : 'border-line bg-paper text-ink-soft hover:border-ink/40 hover:bg-white'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2.5 text-xs font-bold text-ink-soft">
              رنگ: <span className="font-medium text-muted">{colorName}</span>
            </p>
            <div className="flex items-center gap-2.5">
              {item.colors.map((c, i) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColorIndex(i)}
                  aria-label={`رنگ ${item.colorNames[i]}`}
                  aria-pressed={i === colorIndex}
                  className={`h-9 w-9 rounded-full transition-all ${
                    i === colorIndex
                      ? 'scale-110 ring-2 ring-ink ring-offset-2 ring-offset-surface'
                      : 'ring-1 ring-ink/15 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          {product && (
            <Link href={`/product/${product.slug}`} className="btn btn-dark btn-sm">
              مشاهده‌ی محصول
              <ArrowLeft className="h-4 w-4" />
            </Link>
          )}
        </div>

        <p className="rounded-2xl border border-dashed border-line bg-paper/70 px-4 py-3 text-[11px] leading-6 text-muted">
          این نما از روی عکس واقعی محصول ساخته شده و با جابه‌جایی رنگ، عکس همان رنگ نمایش داده می‌شود؛ جزئیات دقیق دوخت و بافت
          پارچه را در عکس‌های اصلی محصول ببینید.
        </p>
      </div>
    </div>
  );
}
