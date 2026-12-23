# انتشار دموی تَن‌پوش (کاملاً استاتیک، بدون پایگاه‌داده)

کل دمو در مرورگر کاربر اجرا می‌شود (localStorage + canvas + Three.js). هیچ API، سرور یا پایگاه‌داده‌ای ندارد؛ پس هم روی **GitHub Pages** و هم روی **Vercel Hobby** قابل انتشار است.

## ۱) ساخت خروجی استاتیک روی سیستم خودت

```powershell
cd demo
npm install

# خروجی ساده در out/ (برای هر هاست ثابت)
npm run build:static

# خروجی آماده‌ی GitHub Pages در docs/ با basePath=/tanpoosh-demo
npm run build:pages
```

برای تست محلی خروجی ساده: `python -m http.server 4173 -d out`.
خروجی Pages زیر مسیر `/tanpoosh-demo/` کار می‌کند؛ مثلاً با قرار دادن پوشه‌ی `tanpoosh-demo` (لینک به `docs/`) در یک ریشه و سرو کردن آن.

## ۲) GitHub Pages (روش فعال — شاخه‌ی main، پوشه‌ی docs/)

مخزن: <https://github.com/AmirKhoshnazar/tanpoosh-demo> — آدرس سایت: <https://amirkhoshnazar.github.io/tanpoosh-demo/>

- GitHub Pages روی **Settings → Pages → Deploy from a branch → `main` / `/docs`** تنظیم می‌شود.
- `docs/` همان خروجی `npm run build:pages` است (با `.nojekyll`) و با هر تغییر، دوباره ساخته و push می‌شود.
- برای بروزرسانی بعدی:

```powershell
cd demo
npm run build:pages
git add -A
git commit -m "update static demo"
git push
```

> اگر ترجیح می‌دهی Pages با GitHub Actions منتشر شود، ورک‌فلوی `.github/workflows/deploy-pages.yml` را اضافه کن و `Source` را روی GitHub Actions بگذار؛ توکن GitHub CLI برای push کردن فایل ورک‌فلو باید اسکوپ `workflow` داشته باشد (`gh auth refresh -h github.com -s workflow`).

## ۳) Vercel Hobby

بدون تغییر کد؛ Vercel پروژه‌ی Next.js را تشخیص می‌دهد و چون همه‌ی صفحات استاتیک‌اند، بدون هیچ Environment Variable یا پایگاه‌داده‌ای کار می‌کند:

```powershell
cd demo
npx vercel login
npx vercel --prod
```

یا در داشبورد Vercel: **Add New → Project**، انتخاب مخزن، **Root Directory: `demo`**، Framework: Next.js، بدون هیچ دیتابیسی، Deploy.
