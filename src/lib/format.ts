/** قالب‌بندی اعداد، مبلغ و تاریخ به فارسی. همه مبالغ ورودی به ریال هستند مگر آن‌که خلاف آن ذکر شود. */

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

export function toFa(value: string | number): string {
  return String(value)
    .replace(/\d/g, (d) => FA_DIGITS[Number(d)])
    .replace(/,/g, '٬');
}

export function toEnDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
}

export function rialToToman(rial: number): number {
  return Math.round(rial / 10);
}

export function tomanToRial(toman: number): number {
  return Math.round(toman * 10);
}

/** «۸۹٬۰۰۰ تومان» */
export function formatToman(toman: number): string {
  return `${toFa(Math.round(toman).toLocaleString('en-US'))} تومان`;
}

/** مبلغ ریالی را به تومان نمایش می‌دهد. */
export function formatRial(rial: number): string {
  return formatToman(rialToToman(rial));
}

export function formatNumber(value: number): string {
  return toFa(Math.round(value).toLocaleString('en-US'));
}

export function formatJalaliDate(input: string | Date): string {
  const d = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Tehran',
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

export function formatJalaliDateTime(input: string | Date): string {
  const d = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) return '—';
  try {
    const day = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Tehran',
    }).format(d);
    const time = new Intl.DateTimeFormat('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Tehran',
    }).format(d);
    return `${day}، ساعت ${time}`;
  } catch {
    return d.toISOString();
  }
}

export const IRAN_MOBILE_REGEX = /^09\d{9}$/;

export function normalizeDigits(value: string): string {
  return toEnDigits(value).replace(/[^\d]/g, '');
}

export function isValidIranianMobile(value: string): boolean {
  return IRAN_MOBILE_REGEX.test(toEnDigits(value).trim());
}

export function normalizePersianText(input: string): string {
  return input
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[ۀة]/g, 'ه')
    .replace(/[أإآ]/g, 'ا')
    .replace(/[ؤ]/g, 'و')
    .replace(/[ئ]/g, 'ی')
    .replace(/[\u200c\u200d\u200e\u200f]/g, ' ')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function maskMobile(mobile: string): string {
  const m = toEnDigits(mobile);
  if (m.length < 7) return toFa(m);
  return toFa(`${m.slice(0, 4)}•••${m.slice(-2)}`);
}
