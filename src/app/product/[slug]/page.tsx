import type { Metadata } from 'next';
import { PRODUCTS, getProduct } from '@/lib/catalog';
import ProductClient from './ProductClient';

// همه‌ی صفحه‌های محصول در زمان ساخت تولید می‌شوند تا خروجی کاملاً استاتیک باشد.
export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: 'محصول پیدا نشد — تن‌پوش' };
  return {
    title: `${product.nameFa} — تن‌پوش`,
    description: product.shortDescriptionFa,
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductClient slug={slug} />;
}
