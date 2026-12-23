/**
 * استاتیک کاتالوگ دموی «تَن‌پوش» — بدون پایگاه‌داده.
 * همه قیمت‌ها به ریال ذخیره می‌شوند و در نمایش به تومان تبدیل می‌شوند.
 */

export type GarmentKind =
  | 'tshirt'
  | 'shirt'
  | 'hoodie'
  | 'sweatshirt'
  | 'knit'
  | 'jacket'
  | 'blazer'
  | 'trousers'
  | 'jeans'
  | 'vest';

export interface ProductColor {
  name: string;
  hex: string;
  tryon?: boolean;
}

export interface Product {
  slug: string;
  nameFa: string;
  shortDescriptionFa: string;
  descriptionFa: string;
  category: string;
  kind: GarmentKind;
  collectionSlug: string;
  fabric: string;
  care: string;
  modelHeightCm: number;
  modelSize: string;
  priceRial: number;
  compareAtPriceRial: number | null;
  colors: ProductColor[];
  sizeSystem: 'top' | 'bottom';
  tryonEnabled: boolean;
  featured: boolean;
  images: string[];
  pattern: 'jersey' | 'weave' | 'knit' | 'denim' | 'smooth';
}

export interface Collection {
  slug: string;
  titleFa: string;
  subtitleFa: string;
  descriptionFa: string;
  image: string;
}

export interface Look {
  slug: string;
  collectionSlug: string;
  titleFa: string;
  descriptionFa: string;
  image: string;
  items: { productSlug: string; colorName: string; size: string }[];
}

export const TOP_SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;
export const BOTTOM_SIZES = ['30', '32', '34', '36', '38'] as const;

export const DEMO_BANNER = 'حالت نمایشی — پرداخت و پرو واقعی نیست';
export const TRYON_FREE_ATTEMPTS = 2;
export const TRYON_PRICE_TOMAN = 15_000;
export const INITIAL_WALLET_TOMAN = 500_000;
export const FREE_SHIPPING_THRESHOLD_TOMAN = 2_000_000;
export const RETURN_WINDOW_DAYS = 7;

export interface ShippingMethod {
  id: 'post' | 'peyk' | 'pickup';
  title: string;
  desc: string;
  toman: number;
  eta: string;
}

export const SHIPPING_METHODS: ShippingMethod[] = [
  { id: 'post', title: 'پست پیشتاز', desc: 'ارسال به سراسر ایران', toman: 45_000, eta: '۲ تا ۴ روز کاری' },
  { id: 'peyk', title: 'پیک تهران', desc: 'فقط برای تهران', toman: 75_000, eta: 'تحویل ۲۴ ساعته' },
  { id: 'pickup', title: 'تحویل حضوری', desc: 'از گالری تن‌پوش (نمایشی)', toman: 0, eta: 'همین امروز' },
];

export const COLLECTIONS: Collection[] = [
  {
    slug: 'capsule-autumn-winter',
    titleFa: 'کپسول پاییز و زمستان',
    subtitleFa: 'لایه‌های گرم و آرام برای روزهای سرد',
    descriptionFa:
      'هفت تکه هماهنگ برای روزهای سرد: از بافت یقه‌اسکی و کاپشن بادگیر تا شلوار پارچه‌ای. رنگ‌ها آرام‌اند و می‌شود آن‌ها را با هم و با لباس‌های موجود در کمد ترکیب کرد.',
    image: '/images/collections/capsule-autumn-winter.jpg',
  },
  {
    slug: 'smart-casual-office',
    titleFa: 'اسمارت کژوال اداری',
    subtitleFa: 'مرتب، بدون کراوات',
    descriptionFa:
      'برای روزهای کاری که لازم نیست کاملاً رسمی باشی: پیراهن آکسفورد، پلیور بافت، کت تک پشمی و شلوار چینو؛ ست‌هایی که از جلسه‌ی صبح تا قرار عصر جواب می‌دهند.',
    image: '/images/collections/smart-casual-office.jpg',
  },
  {
    slug: 'weekend-casual',
    titleFa: 'کژوال آخر هفته',
    subtitleFa: 'راحت و بی‌تکلف',
    descriptionFa:
      'تی‌شرت پنبه سنگین، هودی اورسایز، شلوار جین راسته و شلوار کارگو؛ لباس‌هایی که برای قدم‌زدن، کافه و سفر کوتاه ساخته شده‌اند و زود کهنه نمی‌شوند.',
    image: '/images/collections/weekend-casual.jpg',
  },
];

const img = (slug: string, count: number) =>
  Array.from({ length: count }, (_, i) => `/images/products/${slug}-${i + 1}.jpg`);

export const PRODUCTS: Product[] = [
  {
    slug: 'heavy-cotton-tshirt',
    nameFa: 'تی‌شرت پنبه سنگین',
    shortDescriptionFa: 'تی‌شرت یقه‌گرد با پارچه‌ی پنبه‌ی ۲۴۰ گرمی و فیت کمی گشاد؛ پایه‌ی هر ست روزمره.',
    descriptionFa:
      'این تی‌شرت از پنبه‌ی ۱۰۰٪ با گرماژ ۲۴۰ گرم بافته شده تا پس از چند بار شست‌وشو فرم و رنگش را نگه دارد. یقه‌ی کشباف ضخیم است و دوخت سرشانه با نوار تقویتی انجام شده. فیت آن کمی گشاد است؛ اگر فیت چسبان‌تر می‌خواهید یک سایز پایین‌تر بگیرید.',
    category: 'تی‌شرت',
    kind: 'tshirt',
    collectionSlug: 'weekend-casual',
    fabric: '۱۰۰٪ پنبه، گرماژ ۲۴۰ گرم',
    care: 'شست‌وشو با آب سرد و لباس‌های هم‌رنگ؛ خشک‌کردن در سایه؛ اتوی ملایم از پشت.',
    modelHeightCm: 183,
    modelSize: 'L',
    priceRial: 890_000,
    compareAtPriceRial: 1_090_000,
    colors: [
      { name: 'شیری', hex: '#EFE7D8' },
      { name: 'زغالی', hex: '#2E2A25' },
      { name: 'آجری', hex: '#B4472A' },
    ],
    sizeSystem: 'top',
    tryonEnabled: true,
    featured: true,
    images: img('heavy-cotton-tshirt', 3),
    pattern: 'jersey',
  },
  {
    slug: 'minimal-longsleeve-tshirt',
    nameFa: 'تی‌شرت آستین‌بلند مینیمال',
    shortDescriptionFa: 'آستین‌بلند ساده با یقه‌ی گرد و سرآستین کشباف؛ مناسب لایه‌ی زیر سویشرت یا کت.',
    descriptionFa:
      'یک آستین‌بلند سبک از پنبه‌ی شانه‌زده با کمی کشسانی. برش آن کمی گشاد است و سرآستین و پایین‌تنه کشباف دارند تا فرم بماند. به‌عنوان لایه‌ی اول زیر پلیور، سویشرت یا کت تک هم خوب می‌نشیند.',
    category: 'تی‌شرت',
    kind: 'tshirt',
    collectionSlug: 'weekend-casual',
    fabric: '۹۵٪ پنبه، ۵٪ الاستان',
    care: 'شست‌وشو با آب سرد؛ خشک‌کردن روی چوب‌لباسی؛ اتوی ملایم.',
    modelHeightCm: 180,
    modelSize: 'M',
    priceRial: 1_090_000,
    compareAtPriceRial: null,
    colors: [
      { name: 'مشکی', hex: '#1C1B19' },
      { name: 'خاکی', hex: '#9B8B73' },
      { name: 'سرمه‌ای', hex: '#26334A' },
    ],
    sizeSystem: 'top',
    tryonEnabled: true,
    featured: false,
    images: img('minimal-longsleeve-tshirt', 2),
    pattern: 'jersey',
  },
  {
    slug: 'classic-oxford-shirt',
    nameFa: 'پیراهن آکسفورد کلاسیک',
    shortDescriptionFa: 'پیراهن آکسفورد پنبه‌ای با یقه‌ی دکمه‌دار و فیت معمولی؛ از جلسه تا مهمانی.',
    descriptionFa:
      'پارچه‌ی آکسفورد با بافت مشخص، هم رسمی است و هم می‌شود آستین‌ها را بالا زد. یقه‌ی دکمه‌دار و جیب سینه‌ی کوچک دارد. فیت آن معمولی است و روی شلوار پارچه‌ای یا جین راسته خوب می‌افتد.',
    category: 'پیراهن',
    kind: 'shirt',
    collectionSlug: 'smart-casual-office',
    fabric: '۱۰۰٪ پنبه‌ی آکسفورد',
    care: 'شست‌وشو با آب سرد و برنامه‌ی ملایم؛ اتوی گرم روی پارچه‌ی نم‌دار.',
    modelHeightCm: 185,
    modelSize: 'L',
    priceRial: 1_890_000,
    compareAtPriceRial: 2_190_000,
    colors: [
      { name: 'آبی روشن', hex: '#A9C0D8' },
      { name: 'سفید', hex: '#F5F2EA' },
      { name: 'صورتی خاکی', hex: '#D8B8AE' },
    ],
    sizeSystem: 'top',
    tryonEnabled: true,
    featured: true,
    images: img('classic-oxford-shirt', 3),
    pattern: 'weave',
  },
  {
    slug: 'check-cotton-shirt',
    nameFa: 'پیراهن چهارخانه پنبه‌ای',
    shortDescriptionFa: 'پیراهن چهارخانه با پارچه‌ی فلانل نرم؛ گرم‌تر از پیراهن معمولی و مناسب پاییز.',
    descriptionFa:
      'چهارخانه‌ی کلاسیک با زمینه‌های آرام و پارچه‌ی فلانل پنبه‌ای که روی پوست نرم است. می‌شود آن را باز روی تی‌شرت پوشید یا زیر پلیور یقه‌گرد. یقه‌اش معمولی و دکمه‌هایش مات است.',
    category: 'پیراهن',
    kind: 'shirt',
    collectionSlug: 'weekend-casual',
    fabric: '۱۰۰٪ پنبه‌ی فلانل',
    care: 'شست‌وشو با آب سرد؛ خشک‌کردن در سایه؛ اتوی ملایم.',
    modelHeightCm: 181,
    modelSize: 'M',
    priceRial: 1_790_000,
    compareAtPriceRial: null,
    colors: [
      { name: 'قهوه‌ای', hex: '#7A5C48', tryon: true },
      { name: 'سبز زیتونی', hex: '#6B7256', tryon: false },
    ],
    sizeSystem: 'top',
    tryonEnabled: true,
    featured: false,
    images: img('check-cotton-shirt', 3),
    pattern: 'weave',
  },
  {
    slug: 'oversized-hoodie',
    nameFa: 'هودی کلاه‌دار اورسایز',
    shortDescriptionFa: 'هودی پنبه‌ای با کلاه دولایه، جیب کانگورویی و فیت اورسایز؛ گرم و راحت.',
    descriptionFa:
      'هودی از پارچه‌ی پنبه‌ی ۳۲۰ گرمی با داخل حوله‌ای نرم دوخته شده. کلاه دولایه است و بندهایش فلزی نیستند. فیت اورسایز دارد؛ اگر فیت معمولی می‌خواهید یک سایز پایین‌تر بگیرید.',
    category: 'هودی',
    kind: 'hoodie',
    collectionSlug: 'weekend-casual',
    fabric: '۸۰٪ پنبه، ۲۰٪ پلی‌استر، گرماژ ۳۲۰ گرم',
    care: 'شست‌وشو با آب سرد و پشت‌ورو؛ خشک‌کردن در سایه؛ اتوی ملایم.',
    modelHeightCm: 184,
    modelSize: 'XL',
    priceRial: 2_290_000,
    compareAtPriceRial: null,
    colors: [
      { name: 'طوسی', hex: '#8A8780' },
      { name: 'سرمه‌ای', hex: '#26334A' },
      { name: 'کرم', hex: '#E6DCCB' },
    ],
    sizeSystem: 'top',
    tryonEnabled: true,
    featured: true,
    images: img('oversized-hoodie', 2),
    pattern: 'jersey',
  },
  {
    slug: 'half-zip-sweatshirt',
    nameFa: 'سویشرت نیم‌زیپ',
    shortDescriptionFa: 'سویشرت نیم‌زیپ با یقه‌ی ایستاده و پارچه‌ی دورس نرم؛ بین تی‌شرت و کت.',
    descriptionFa:
      'نیم‌زیپ فلزی با یقه‌ی ایستاده که باز یا بسته می‌شود. پارچه‌ی دورس سه‌نخ با کمی ضخامت است و سرآستین و پایین‌تنه کشباف دارند. روی پیراهن یا زیر کت تک هم قابل پوشیدن است.',
    category: 'سویشرت',
    kind: 'sweatshirt',
    collectionSlug: 'smart-casual-office',
    fabric: '۷۰٪ پنبه، ۳۰٪ پلی‌استر دورس',
    care: 'شست‌وشو با آب سرد؛ خشک‌کردن در سایه؛ اتوی ملایم.',
    modelHeightCm: 182,
    modelSize: 'L',
    priceRial: 2_490_000,
    compareAtPriceRial: 2_790_000,
    colors: [
      { name: 'زیتونی', hex: '#5F6B4F' },
      { name: 'ذغالی', hex: '#34312D' },
      { name: 'شتری', hex: '#C8A98A' },
    ],
    sizeSystem: 'top',
    tryonEnabled: true,
    featured: true,
    images: img('half-zip-sweatshirt', 2),
    pattern: 'jersey',
  },
  {
    slug: 'crew-neck-knit',
    nameFa: 'پلیور بافت یقه‌گرد',
    shortDescriptionFa: 'پلیور بافت با الیاف پشم مرینوس و اکریلیک؛ سبک، گرم و بدون خارش.',
    descriptionFa:
      'بافت ریز با ترکیب پشم مرینوس و اکریلیک که هم گرم است و هم روی پوست حساس اذیت نمی‌کند. یقه‌ی گرد کشباف و پایین‌تنه‌ی کشباف دارد. زیر کت تک یا روی پیراهن آکسفورد خوب می‌نشیند.',
    category: 'بافت',
    kind: 'knit',
    collectionSlug: 'smart-casual-office',
    fabric: '۵۰٪ پشم مرینوس، ۵۰٪ اکریلیک',
    care: 'شست‌وشوی دستی با آب سرد یا برنامه‌ی پشم؛ خشک‌کردن خوابیده در سایه.',
    modelHeightCm: 183,
    modelSize: 'L',
    priceRial: 2_690_000,
    compareAtPriceRial: null,
    colors: [
      { name: 'کرم', hex: '#E4D8C3' },
      { name: 'آبی نفتی', hex: '#2F4358' },
      { name: 'قهوه‌ای', hex: '#6E4E3A' },
    ],
    sizeSystem: 'top',
    tryonEnabled: true,
    featured: true,
    images: img('crew-neck-knit', 3),
    pattern: 'knit',
  },
  {
    slug: 'turtleneck-knit',
    nameFa: 'پلیور بافت یقه‌اسکی',
    shortDescriptionFa: 'بافت یقه‌اسکی با گرمای بالا و فیت معمولی؛ لایه‌ی اصلی روزهای سرد.',
    descriptionFa:
      'یقه‌ی اسکی کشباف که تا زیر چانه بالا می‌آید و بافت ضخیم‌تری دارد. ترکیب پشم و اکریلیک باعث می‌شود سبک بماند. زیر کاپشن یا کت تک عالی است و به‌تنهایی هم با شلوار پارچه‌ای خوب می‌شود.',
    category: 'بافت',
    kind: 'knit',
    collectionSlug: 'capsule-autumn-winter',
    fabric: '۶۰٪ پشم، ۴۰٪ اکریلیک',
    care: 'شست‌وشوی دستی با آب سرد؛ خشک‌کردن خوابیده؛ اتوی بخار ملایم.',
    modelHeightCm: 186,
    modelSize: 'L',
    priceRial: 2_890_000,
    compareAtPriceRial: null,
    colors: [
      { name: 'مشکی', hex: '#1C1B19' },
      { name: 'خاکستری', hex: '#77736C' },
      { name: 'خردلی', hex: '#B58A3C' },
    ],
    sizeSystem: 'top',
    tryonEnabled: true,
    featured: true,
    images: img('turtleneck-knit', 3),
    pattern: 'knit',
  },
  {
    slug: 'light-windbreaker',
    nameFa: 'کاپشن بادگیر سبک',
    shortDescriptionFa: 'بادگیر سبک و ضدآب با کلاه جمع‌شو و زیپ تمام‌قد؛ برای روزهای بادی و بارانی.',
    descriptionFa:
      'پارچه‌ی نایلون ریپ‌استاپ با پوشش ضدآب سبک که در برابر باد و نم‌نم باران محافظت می‌کند. درزهای اصلی دوخت‌کشی شده‌اند. کلاه در یقه جمع می‌شود و جیب‌ها زیپ‌دار هستند. وزن آن کم است و در کیف جا می‌شود.',
    category: 'کاپشن',
    kind: 'jacket',
    collectionSlug: 'capsule-autumn-winter',
    fabric: '۱۰۰٪ نایلون ریپ‌استاپ با پوشش PU',
    care: 'شست‌وشو با آب سرد و برنامه‌ی ملایم؛ خشک‌کردن در سایه؛ اتوی ملایم.',
    modelHeightCm: 184,
    modelSize: 'L',
    priceRial: 3_490_000,
    compareAtPriceRial: 3_990_000,
    colors: [
      { name: 'مشکی', hex: '#1C1B19' },
      { name: 'سبز تیره', hex: '#3F5145' },
      { name: 'آجری', hex: '#A9553A' },
    ],
    sizeSystem: 'top',
    tryonEnabled: true,
    featured: true,
    images: img('light-windbreaker', 3),
    pattern: 'smooth',
  },
  {
    slug: 'wool-blazer',
    nameFa: 'کت تک پشمی',
    shortDescriptionFa: 'کت تک با پارچه‌ی پشم و فیت نیمه‌جذب؛ برای جلسه‌ها و مهمانی‌های پاییزی.',
    descriptionFa:
      'کت تک دو‌دکمه با یقه‌ی برگردان و پارچه‌ی پشم ترکیبی که فرمش را نگه می‌دارد. آستر کامل و جیب‌های داخلی دارد. فیت آن نیمه‌جذب است و روی پیراهن یا پلیور یقه‌گرد خوب می‌نشیند.',
    category: 'کت',
    kind: 'blazer',
    collectionSlug: 'smart-casual-office',
    fabric: '۵۵٪ پشم، ۴۵٪ پلی‌استر',
    care: 'خشک‌شویی توصیه می‌شود؛ اتوی بخار ملایم.',
    modelHeightCm: 185,
    modelSize: 'L',
    priceRial: 4_890_000,
    compareAtPriceRial: null,
    colors: [
      { name: 'سرمه‌ای', hex: '#243247' },
      { name: 'خاکی تیره', hex: '#6B5D4A' },
    ],
    sizeSystem: 'top',
    tryonEnabled: true,
    featured: true,
    images: img('wool-blazer', 3),
    pattern: 'smooth',
  },
  {
    slug: 'short-trench-coat',
    nameFa: 'بارانی کوتاه',
    shortDescriptionFa: 'بارانی کوتاه تا بالای زانو با کمربند پارچه‌ای و پارچه‌ی ضدآب؛ مناسب سفر و شهر.',
    descriptionFa:
      'بارانی کوتاه با پارچه‌ی گاباردین ضدآب و دوخت تمیز. کمربند پارچه‌ای و دکمه‌های مات دارد. زیر آن جا برای پلیور یا سویشرت هست. قد آن برای قدهای ۱۷۰ تا ۱۹۰ سانتی‌متر مناسب است.',
    category: 'کاپشن',
    kind: 'jacket',
    collectionSlug: 'capsule-autumn-winter',
    fabric: '۶۵٪ پنبه، ۳۵٪ پلی‌استر گاباردین',
    care: 'شست‌وشو با آب سرد؛ خشک‌کردن روی چوب‌لباسی؛ اتوی ملایم.',
    modelHeightCm: 182,
    modelSize: 'L',
    priceRial: 4_290_000,
    compareAtPriceRial: null,
    colors: [
      { name: 'شتری', hex: '#C2A27E' },
      { name: 'زیتونی', hex: '#5B634D' },
    ],
    sizeSystem: 'top',
    tryonEnabled: true,
    featured: false,
    images: img('short-trench-coat', 3),
    pattern: 'smooth',
  },
  {
    slug: 'slim-chino-trousers',
    nameFa: 'شلوار چینو',
    shortDescriptionFa: 'شلوار چینو با فیت جذب و پارچه‌ی پنبه‌ای کشی؛ از دفتر تا آخر هفته.',
    descriptionFa:
      'چینوی کلاسیک با پارچه‌ی پنبه‌ای و کمی الاستان که راحت می‌ایستد. فاق متوسط و دم‌پا کمی جذب است. با پیراهن آکسفورد، پلیور یا تی‌شرت ساده قابل ست‌کردن است.',
    category: 'شلوار',
    kind: 'trousers',
    collectionSlug: 'smart-casual-office',
    fabric: '۹۷٪ پنبه، ۳٪ الاستان',
    care: 'شست‌وشو با آب سرد و پشت‌ورو؛ اتوی ملایم.',
    modelHeightCm: 183,
    modelSize: '32',
    priceRial: 1_690_000,
    compareAtPriceRial: 1_890_000,
    colors: [
      { name: 'کرم', hex: '#D8C7AE' },
      { name: 'سرمه‌ای', hex: '#26334A' },
      { name: 'زیتونی', hex: '#62694F' },
    ],
    sizeSystem: 'bottom',
    tryonEnabled: true,
    featured: true,
    images: img('slim-chino-trousers', 2),
    pattern: 'weave',
  },
  {
    slug: 'straight-jeans',
    nameFa: 'شلوار جین راسته',
    shortDescriptionFa: 'جین راسته با پارچه‌ی ۱۳ اونس و فیت کلاسیک؛ بدون طرح‌های اضافه.',
    descriptionFa:
      'جین راسته از پارچه‌ی ۱۳ اونس با رنگ‌بندی آرام. فاق متوسط و دم‌پای راسته دارد و در طول زمان رنگش طبیعی‌تر می‌شود. با تی‌شرت، هودی یا سویشرت نیم‌زیپ ست می‌شود.',
    category: 'جین',
    kind: 'jeans',
    collectionSlug: 'weekend-casual',
    fabric: '۹۸٪ پنبه، ۲٪ الاستان، جین ۱۳ اونس',
    care: 'شست‌وشو با آب سرد و پشت‌ورو؛ خشک‌کردن در سایه؛ اتوی ملایم.',
    modelHeightCm: 181,
    modelSize: '32',
    priceRial: 1_990_000,
    compareAtPriceRial: null,
    colors: [
      { name: 'آبی تیره', hex: '#33465E' },
      { name: 'آبی روشن', hex: '#6F8BA8' },
      { name: 'مشکی', hex: '#22211F' },
    ],
    sizeSystem: 'bottom',
    tryonEnabled: true,
    featured: true,
    images: img('straight-jeans', 3),
    pattern: 'denim',
  },
  {
    slug: 'pleated-trousers',
    nameFa: 'شلوار پارچه‌ای فاق بلند',
    shortDescriptionFa: 'شلوار پارچه‌ای با فاق بلند و پیلی ملایم؛ خوش‌ایست و راحت.',
    descriptionFa:
      'شلوار پارچه‌ای با فاق بلند و یک پیلی ملایم در هر پا که فرم رسمی‌تری می‌دهد. پارچه‌ی مخلوط پشم و پلی‌استر سبک است و چین نمی‌خورد. با کت تک یا پلیور یقه‌گرد ست می‌شود.',
    category: 'شلوار',
    kind: 'trousers',
    collectionSlug: 'smart-casual-office',
    fabric: '۶۰٪ پشم، ۴۰٪ پلی‌استر',
    care: 'خشک‌شویی توصیه می‌شود؛ اتوی بخار ملایم.',
    modelHeightCm: 185,
    modelSize: '32',
    priceRial: 2_190_000,
    compareAtPriceRial: null,
    colors: [
      { name: 'طوسی', hex: '#77736C' },
      { name: 'مشکی', hex: '#1F1E1C' },
    ],
    sizeSystem: 'bottom',
    tryonEnabled: true,
    featured: false,
    images: img('pleated-trousers', 1),
    pattern: 'smooth',
  },
  {
    slug: 'cargo-pants',
    nameFa: 'شلوار کارگو',
    shortDescriptionFa: 'شلوار کارگو با جیب‌های بادبزنی و پارچه‌ی کتان ضخیم؛ برای سفر و آخر هفته.',
    descriptionFa:
      'کارگوی راسته با پارچه‌ی کتان ضخیم و جیب‌های بادبزنی روی ران. فاق متوسط و دم‌پای کمی گشاد دارد. برای پیاده‌روی و سفر کوتاه راحت است. (این محصول فعلاً قابلیت پرو ندارد.)',
    category: 'شلوار',
    kind: 'trousers',
    collectionSlug: 'weekend-casual',
    fabric: '۱۰۰٪ کتان ضخیم',
    care: 'شست‌وشو با آب سرد؛ خشک‌کردن در سایه؛ اتوی گرم.',
    modelHeightCm: 180,
    modelSize: '32',
    priceRial: 1_890_000,
    compareAtPriceRial: null,
    colors: [
      { name: 'زیتونی', hex: '#5F6B4F' },
      { name: 'خاکی', hex: '#A08D70' },
    ],
    sizeSystem: 'bottom',
    tryonEnabled: false,
    featured: false,
    images: img('cargo-pants', 1),
    pattern: 'weave',
  },
  {
    slug: 'knit-vest',
    nameFa: 'جلیقه بافت',
    shortDescriptionFa: 'جلیقه‌ی بافت یقه‌هفت با دکمه‌های مات؛ لایه‌ی گرم روی پیراهن.',
    descriptionFa:
      'جلیقه‌ی بافت با یقه‌ی هفت و پنج دکمه‌ی مات. روی پیراهن آکسفورد یا تی‌شرت آستین‌بلند خوب می‌نشیند و برای روزهای خنک پاییز سبک است. (این محصول فعلاً قابلیت پرو ندارد.)',
    category: 'بافت',
    kind: 'vest',
    collectionSlug: 'capsule-autumn-winter',
    fabric: '۵۰٪ پشم، ۵۰٪ اکریلیک',
    care: 'شست‌وشوی دستی با آب سرد؛ خشک‌کردن خوابیده در سایه.',
    modelHeightCm: 183,
    modelSize: 'L',
    priceRial: 1_590_000,
    compareAtPriceRial: null,
    colors: [
      { name: 'قهوه‌ای', hex: '#6E4E3A' },
      { name: 'طوسی', hex: '#8A8780' },
    ],
    sizeSystem: 'top',
    tryonEnabled: false,
    featured: false,
    images: img('knit-vest', 2),
    pattern: 'knit',
  },
];

export const LOOKS: Look[] = [
  {
    slug: 'office-monday',
    collectionSlug: 'smart-casual-office',
    titleFa: 'دوشنبه‌ی اداری',
    descriptionFa: 'پیراهن آکسفورد آبی روشن، شلوار پارچه‌ای طوسی و کت تک سرمه‌ای؛ ست آرام برای شروع هفته.',
    image: '/images/looks/office-monday.jpg',
    items: [
      { productSlug: 'classic-oxford-shirt', colorName: 'آبی روشن', size: 'M' },
      { productSlug: 'pleated-trousers', colorName: 'طوسی', size: '32' },
      { productSlug: 'wool-blazer', colorName: 'سرمه‌ای', size: 'L' },
    ],
  },
  {
    slug: 'weekend-city',
    collectionSlug: 'weekend-casual',
    titleFa: 'آخر هفته‌ی شهری',
    descriptionFa: 'تی‌شرت پنبه سنگین شیری، جین راسته آبی تیره و هودی طوسی؛ سه تکه‌ی راحت برای قدم‌زدن.',
    image: '/images/looks/weekend-city.jpg',
    items: [
      { productSlug: 'heavy-cotton-tshirt', colorName: 'شیری', size: 'L' },
      { productSlug: 'straight-jeans', colorName: 'آبی تیره', size: '32' },
      { productSlug: 'oversized-hoodie', colorName: 'طوسی', size: 'L' },
    ],
  },
  {
    slug: 'cold-evening',
    collectionSlug: 'capsule-autumn-winter',
    titleFa: 'عصر سرد',
    descriptionFa: 'بافت یقه‌اسکی مشکی، بارانی کوتاه شتری و چینوی سرمه‌ای؛ گرم و مرتب برای شب‌های پاییز.',
    image: '/images/looks/cold-evening.jpg',
    items: [
      { productSlug: 'turtleneck-knit', colorName: 'مشکی', size: 'L' },
      { productSlug: 'short-trench-coat', colorName: 'شتری', size: 'L' },
      { productSlug: 'slim-chino-trousers', colorName: 'سرمه‌ای', size: '32' },
    ],
  },
  {
    slug: 'smart-casual-friday',
    collectionSlug: 'smart-casual-office',
    titleFa: 'جمعه‌ی اسمارت کژوال',
    descriptionFa: 'پیراهن آکسفورد آبی روشن، چینوی کرم و پلیور بافت کرم؛ راحت اما مرتب.',
    image: '/images/looks/smart-casual-friday.jpg',
    items: [
      { productSlug: 'classic-oxford-shirt', colorName: 'آبی روشن', size: 'M' },
      { productSlug: 'slim-chino-trousers', colorName: 'کرم', size: '32' },
      { productSlug: 'crew-neck-knit', colorName: 'کرم', size: 'L' },
    ],
  },
];

/* ---------------------------------- helpers --------------------------------- */

export function getProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getCollection(slug: string): Collection | undefined {
  return COLLECTIONS.find((c) => c.slug === slug);
}

export function sizesFor(product: Pick<Product, 'sizeSystem'>): readonly string[] {
  return product.sizeSystem === 'bottom' ? BOTTOM_SIZES : TOP_SIZES;
}

export function productsOfCollection(slug: string): Product[] {
  return PRODUCTS.filter((p) => p.collectionSlug === slug);
}

export function relatedProducts(product: Product, limit = 4): Product[] {
  const sameCollection = PRODUCTS.filter((p) => p.slug !== product.slug && p.collectionSlug === product.collectionSlug);
  const sameCategory = PRODUCTS.filter(
    (p) => p.slug !== product.slug && p.collectionSlug !== product.collectionSlug && p.kind === product.kind,
  );
  return [...sameCollection, ...sameCategory].slice(0, limit);
}

/** موجودی نمایشی و قطعی برای هر ترکیب رنگ/سایز (بر اساس داده‌های seed). */
export function stockFor(slug: string, colorName: string, size: string): number {
  const productIndex = PRODUCTS.findIndex((p) => p.slug === slug);
  const product = PRODUCTS[productIndex];
  if (!product) return 0;
  const colorIndex = product.colors.findIndex((c) => c.name === colorName);
  const sizes = sizesFor(product);
  const sizeIndex = sizes.indexOf(size as (typeof sizes)[number]);
  if (colorIndex < 0 || sizeIndex < 0) return 0;
  const sizeCount = sizes.length;
  if (colorIndex === 1 && sizeIndex === sizeCount - 1) return 0;
  if (productIndex % 5 === 0 && colorIndex === 0 && sizeIndex === 1) return 2;
  if (productIndex % 7 === 3 && colorIndex === 2 && sizeIndex === 0) return 0;
  return 6 + ((productIndex * 3 + colorIndex * 2 + sizeIndex) % 12);
}

/** آیا این رنگ از محصول در اتاق پرو پشتیبانی می‌شود؟ */
export function colorSupportsTryOn(product: Product, colorName: string): boolean {
  if (!product.tryonEnabled) return false;
  const color = product.colors.find((c) => c.name === colorName);
  if (!color) return false;
  return color.tryon !== false;
}

export function tryOnProducts(): Product[] {
  return PRODUCTS.filter((p) => p.tryonEnabled);
}

export function productImage(product: Product, index = 0): string {
  return product.images[Math.min(index, product.images.length - 1)] ?? '/images/editorial/hero-flatlay.jpg';
}

export const KIND_LABELS: Record<GarmentKind, string> = {
  tshirt: 'تی‌شرت',
  shirt: 'پیراهن',
  hoodie: 'هودی',
  sweatshirt: 'سویشرت',
  knit: 'بافت',
  jacket: 'کاپشن و بارانی',
  blazer: 'کت تک',
  trousers: 'شلوار پارچه‌ای',
  jeans: 'جین',
  vest: 'جلیقه',
};
