import Link from 'next/link';
import { ArrowLeft, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center gap-5 py-20 text-center">
      <p className="font-display text-7xl font-black text-accent">۴۰۴</p>
      <div>
        <h1 className="section-title">این صفحه در کمد پیدا نشد.</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
          ممکن است آدرس را اشتباه وارد کرده باشی یا این صفحه در دموی نمایشی وجود نداشته باشد. از فروشگاه شروع کن یا به خانه
          برگرد.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          <Home className="h-4 w-4" />
          صفحه‌ی اصلی
        </Link>
        <Link href="/shop" className="btn btn-outline">
          <Search className="h-4 w-4" />
          دیدن محصولات
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
