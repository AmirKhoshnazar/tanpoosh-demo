'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  FREE_SHIPPING_THRESHOLD_TOMAN,
  INITIAL_WALLET_TOMAN,
  SHIPPING_METHODS,
  TRYON_FREE_ATTEMPTS,
  TRYON_PRICE_TOMAN,
  getProduct,
  productImage,
  stockFor,
} from './catalog';
import { tomanToRial } from './format';

const STORAGE_KEY = 'tanpoosh-demo-v1';

export interface User {
  mobile: string;
  name: string;
}

export interface CartItem {
  key: string;
  productSlug: string;
  colorName: string;
  size: string;
  qty: number;
}

export interface Address {
  fullName: string;
  mobile: string;
  province: string;
  city: string;
  line: string;
  postalCode: string;
  note?: string;
}

export interface OrderItem {
  productSlug: string;
  nameFa: string;
  colorName: string;
  size: string;
  qty: number;
  unitPriceRial: number;
  image: string;
}

export type OrderStatus = 'paid' | 'cancelled';

export interface Order {
  id: string;
  createdAt: string;
  items: OrderItem[];
  subtotalRial: number;
  shippingRial: number;
  totalRial: number;
  paymentMethod: 'wallet' | 'gateway';
  status: OrderStatus;
  address: Address;
  shippingTitle: string;
  shippingEta: string;
  trackingCode: string;
}

export type LedgerKind = 'gift' | 'charge' | 'tryon' | 'refund' | 'order';

export interface LedgerEntry {
  id: string;
  createdAt: string;
  amountToman: number;
  title: string;
  kind: LedgerKind;
}

export interface TryOnJob {
  id: string;
  createdAt: string;
  productSlug: string;
  productNameFa: string;
  colorName: string;
  chargedToman: number;
  status: 'done' | 'refunded';
  refundReason?: string;
}

export interface ToastItem {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface PersistedState {
  version: 1;
  user: User | null;
  cart: CartItem[];
  walletToman: number;
  ledger: LedgerEntry[];
  orders: Order[];
  tryOnJobs: TryOnJob[];
  freeTryOnsUsed: number;
}

interface DemoState extends PersistedState {
  hydrated: boolean;
}

interface PlaceOrderInput {
  address: Address;
  shippingId: string;
  paymentMethod: 'wallet' | 'gateway';
}

type Result<T = undefined> = { ok: true; data?: T } | { ok: false; error: string; code?: 'auth' | 'balance' | 'stock' };

interface StoreContextValue extends DemoState {
  cartCount: number;
  toasts: ToastItem[];
  login: (mobile: string, name?: string) => void;
  logout: () => void;
  updateProfile: (name: string) => void;
  addToCart: (productSlug: string, colorName: string, size: string, qty?: number, silent?: boolean) => boolean;
  setQty: (key: string, qty: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  cartSubtotalRial: number;
  placeOrder: (input: PlaceOrderInput) => Result<{ order: Order }>;
  cancelOrder: (orderId: string) => Result;
  topUpWallet: (amountToman: number, title?: string) => void;
  startTryOn: (productSlug: string, colorName: string) => Result<{ job: TryOnJob; chargedToman: number }>;
  refundTryOn: (jobId: string, reason: string) => Result<{ refundedToman: number }>;
  toast: (message: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: number) => void;
  resetDemo: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function nowIso(): string {
  return new Date().toISOString();
}

function newId(prefix: string): string {
  const rand = Math.floor(Math.random() * 1_000_000)
    .toString()
    .padStart(6, '0');
  const time = Date.now().toString(36).toUpperCase().slice(-5);
  return `${prefix}-${time}${rand.slice(0, 3)}`;
}

function trackingCode(): string {
  const n = Math.floor(100_000_000 + Math.random() * 899_999_999);
  return `IR${n}`;
}

function freshState(): PersistedState {
  return {
    version: 1,
    user: null,
    cart: [],
    walletToman: INITIAL_WALLET_TOMAN,
    ledger: [
      {
        id: 'welcome-gift',
        createdAt: nowIso(),
        amountToman: INITIAL_WALLET_TOMAN,
        title: 'هدیه‌ی نمایشی کیف پول',
        kind: 'gift',
      },
    ],
    orders: [],
    tryOnJobs: [],
    freeTryOnsUsed: 0,
  };
}

function sanitize(raw: unknown): PersistedState | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<PersistedState>;
  if (r.version !== 1) return null;
  const base = freshState();
  return {
    version: 1,
    user: r.user && typeof r.user.mobile === 'string' ? { mobile: String(r.user.mobile), name: String(r.user.name || '') } : null,
    cart: Array.isArray(r.cart)
      ? r.cart.filter((c) => c && typeof c.productSlug === 'string' && getProduct(c.productSlug))
      : [],
    walletToman: typeof r.walletToman === 'number' && Number.isFinite(r.walletToman) ? Math.max(0, Math.round(r.walletToman)) : base.walletToman,
    ledger: Array.isArray(r.ledger) ? r.ledger : base.ledger,
    orders: Array.isArray(r.orders) ? r.orders : [],
    tryOnJobs: Array.isArray(r.tryOnJobs) ? r.tryOnJobs : [],
    freeTryOnsUsed: typeof r.freeTryOnsUsed === 'number' ? Math.max(0, Math.round(r.freeTryOnsUsed)) : 0,
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(() => ({ ...freshState(), hydrated: false }));
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastSeq = useRef(0);
  // مرجع همگام از آخرین وضعیت: اکشن‌هایی که چند بار پشت‌سرهم در یک رویداد صدا زده می‌شوند
  // (مثل افزودن کل یک ست به سبد) باید نتیجه‌ی هر گام را همان‌جا ببینند، نه بعد از رندر بعدی.
  const stateRef = useRef<DemoState>(state);
  const commit = useCallback((updater: (s: DemoState) => DemoState) => {
    const prev = stateRef.current;
    const next = updater(prev);
    if (next === prev) return;
    stateRef.current = next;
    setState(next);
  }, []);

  // بارگذاری از localStorage فقط روی مرورگر
  useEffect(() => {
    let loaded: PersistedState | null = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) loaded = sanitize(JSON.parse(raw));
    } catch {
      loaded = null;
    }
    const next: DemoState = { ...(loaded ?? freshState()), hydrated: true };
    stateRef.current = next;
    setState(next);
  }, []);

  // ذخیره‌سازی
  useEffect(() => {
    if (!state.hydrated) return;
    try {
      const { hydrated: _hydrated, ...persisted } = state;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // در صورت پر بودن حافظه یا حالت خصوصی، بی‌صدا رد می‌شویم
    }
  }, [state]);

  // همگام‌سازی بین تب‌ها
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        const parsed = sanitize(JSON.parse(e.newValue));
        if (parsed) {
          const next: DemoState = { ...parsed, hydrated: true };
          stateRef.current = next;
          setState(next);
        }
      } catch {
        /* ignore */
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'success') => {
      toastSeq.current += 1;
      const id = Date.now() + toastSeq.current;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    [],
  );

  const login = useCallback(
    (mobile: string, name?: string) => {
      commit((s) => ({
        ...s,
        user: { mobile, name: name?.trim() || 'کاربر تن‌پوش' },
      }));
    },
    [commit],
  );

  const logout = useCallback(() => {
    commit((s) => ({ ...s, user: null }));
  }, [commit]);

  const updateProfile = useCallback(
    (name: string) => {
      commit((s) => (s.user ? { ...s, user: { ...s.user, name: name.trim() || s.user.name } } : s));
    },
    [commit],
  );

  const addToCart = useCallback(
    (productSlug: string, colorName: string, size: string, qty = 1, silent = false): boolean => {
      const product = getProduct(productSlug);
      if (!product) return false;
      const current = stateRef.current;
      const stock = stockFor(productSlug, colorName, size);
      const key = `${productSlug}|${colorName}|${size}`;
      const existing = current.cart.find((c) => c.key === key);
      const currentQty = existing?.qty ?? 0;
      if (stock <= 0 || currentQty + qty > stock) {
        if (!silent) {
          if (stock <= 0) toast('این ترکیب رنگ و سایز فعلاً ناموجود است.', 'error');
          else toast('بیشتر از موجودی انبار نمی‌توانیم به سبد اضافه کنیم.', 'error');
        }
        return false;
      }
      commit((s) => {
        const inCart = s.cart.find((c) => c.key === key);
        const cart = inCart
          ? s.cart.map((c) => (c.key === key ? { ...c, qty: c.qty + qty } : c))
          : [...s.cart, { key, productSlug, colorName, size, qty }];
        return { ...s, cart };
      });
      if (!silent) toast(`${product.nameFa} (${colorName}، سایز ${size}) به سبد اضافه شد.`, 'success');
      return true;
    },
    [commit, toast],
  );

  const setQty = useCallback(
    (key: string, qty: number) => {
      commit((s) => {
        const item = s.cart.find((c) => c.key === key);
        if (!item) return s;
        const stock = stockFor(item.productSlug, item.colorName, item.size);
        const next = Math.max(1, Math.min(stock, qty));
        if (next === item.qty) return s;
        return { ...s, cart: s.cart.map((c) => (c.key === key ? { ...c, qty: next } : c)) };
      });
    },
    [commit],
  );

  const removeFromCart = useCallback(
    (key: string) => {
      commit((s) => ({ ...s, cart: s.cart.filter((c) => c.key !== key) }));
    },
    [commit],
  );

  const clearCart = useCallback(() => {
    commit((s) => ({ ...s, cart: [] }));
  }, [commit]);

  const subtotalRial = useMemo(() => {
    return state.cart.reduce((sum, item) => {
      const p = getProduct(item.productSlug);
      return sum + (p ? p.priceRial * item.qty : 0);
    }, 0);
  }, [state.cart]);

  const cartCount = useMemo(() => state.cart.reduce((n, c) => n + c.qty, 0), [state.cart]);

  const placeOrder = useCallback(
    (input: PlaceOrderInput): Result<{ order: Order }> => {
      const snap = stateRef.current;
      const product2 = (slug: string) => getProduct(slug);
      if (snap.cart.length === 0) return { ok: false, error: 'سبد خرید شما خالی است.' };
      const items: OrderItem[] = [];
      for (const c of snap.cart) {
        const p = product2(c.productSlug);
        if (!p) continue;
        const stock = stockFor(p.slug, c.colorName, c.size);
        if (stock < c.qty) {
          return { ok: false, error: `موجودی «${p.nameFa}» (${c.colorName}، سایز ${c.size}) کافی نیست.`, code: 'stock' };
        }
        items.push({
          productSlug: p.slug,
          nameFa: p.nameFa,
          colorName: c.colorName,
          size: c.size,
          qty: c.qty,
          unitPriceRial: p.priceRial,
          image: productImage(p, 0),
        });
      }
      if (items.length === 0) return { ok: false, error: 'سبد خرید شما خالی است.' };
      const method = SHIPPING_METHODS.find((m) => m.id === input.shippingId) ?? SHIPPING_METHODS[0];
      const subtotal = items.reduce((s, i) => s + i.unitPriceRial * i.qty, 0);
      const subtotalToman = subtotal / 10;
      const freeShipping = method.id !== 'pickup' && subtotalToman >= FREE_SHIPPING_THRESHOLD_TOMAN;
      const shippingRial = method.id === 'pickup' || freeShipping ? 0 : tomanToRial(method.toman);
      const totalRial = subtotal + shippingRial;
      const totalToman = totalRial / 10;

      if (input.paymentMethod === 'wallet' && snap.walletToman < totalToman) {
        return { ok: false, error: 'موجودی کیف پول برای این سفارش کافی نیست. می‌توانید از درگاه نمایشی استفاده کنید.', code: 'balance' };
      }

      const order: Order = {
        id: newId('TP'),
        createdAt: nowIso(),
        items,
        subtotalRial: subtotal,
        shippingRial,
        totalRial,
        paymentMethod: input.paymentMethod,
        status: 'paid',
        address: input.address,
        shippingTitle: method.title,
        shippingEta: method.eta,
        trackingCode: trackingCode(),
      };

      commit((s) => {
        const ledger = [...s.ledger];
        let wallet = s.walletToman;
        if (input.paymentMethod === 'wallet') {
          wallet -= totalToman;
          ledger.unshift({
            id: newId('LG'),
            createdAt: order.createdAt,
            amountToman: -totalToman,
            title: `پرداخت سفارش ${order.id}`,
            kind: 'order',
          });
        }
        return {
          ...s,
          cart: [],
          walletToman: wallet,
          ledger,
          orders: [order, ...s.orders],
        };
      });

      return { ok: true, data: { order } };
    },
    [commit],
  );

  const cancelOrder = useCallback(
    (orderId: string): Result => {
      const order = stateRef.current.orders.find((o) => o.id === orderId);
      if (!order) return { ok: false, error: 'سفارش پیدا نشد.' };
      if (order.status === 'cancelled') return { ok: false, error: 'این سفارش قبلاً لغو شده است.' };
      const totalToman = order.totalRial / 10;
      commit((s) => {
        const current = s.orders.find((o) => o.id === orderId);
        if (!current || current.status === 'cancelled') return s;
        const ledger = [...s.ledger];
        // در دمو، مبلغ سفارش به کیف پول برمی‌گردد (صرف‌نظر از روش پرداخت) تا جریان بازگشت وجه قابل مشاهده باشد.
        ledger.unshift({
          id: newId('LG'),
          createdAt: nowIso(),
          amountToman: totalToman,
          title: `بازگشت وجه سفارش ${order.id}`,
          kind: 'refund',
        });
        return {
          ...s,
          walletToman: s.walletToman + totalToman,
          ledger,
          orders: s.orders.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o)),
        };
      });
      return { ok: true };
    },
    [commit],
  );

  const topUpWallet = useCallback(
    (amountToman: number, title = 'شارژ نمایشی کیف پول') => {
      if (amountToman <= 0) return;
      commit((s) => ({
        ...s,
        walletToman: s.walletToman + amountToman,
        ledger: [
          {
            id: newId('LG'),
            createdAt: nowIso(),
            amountToman,
            title,
            kind: 'charge',
          },
          ...s.ledger,
        ],
      }));
    },
    [commit],
  );

  const startTryOn = useCallback(
    (productSlug: string, colorName: string): Result<{ job: TryOnJob; chargedToman: number }> => {
      const product = getProduct(productSlug);
      if (!product) return { ok: false, error: 'محصول پیدا نشد.' };
      if (!product.tryonEnabled) return { ok: false, error: 'برای این محصول قابلیت پرو مجازی فعال نیست.' };
      const snap = stateRef.current;
      const isFree = snap.freeTryOnsUsed < TRYON_FREE_ATTEMPTS;
      const chargedToman = isFree ? 0 : TRYON_PRICE_TOMAN;
      if (chargedToman > 0) {
        if (!snap.user) {
          return { ok: false, error: 'برای پروهای بعدی لطفاً وارد حساب شوید.', code: 'auth' };
        }
        if (snap.walletToman < chargedToman) {
          return {
            ok: false,
            error: 'موجودی کیف پول برای پرو مجازی کافی نیست. از بخش کیف پول، موجودی نمایشی اضافه کنید.',
            code: 'balance',
          };
        }
      }
      const job: TryOnJob = {
        id: newId('TRY'),
        createdAt: nowIso(),
        productSlug,
        productNameFa: product.nameFa,
        colorName,
        chargedToman,
        status: 'done',
      };
      commit((s) => {
        const ledger = [...s.ledger];
        if (chargedToman > 0) {
          ledger.unshift({
            id: newId('LG'),
            createdAt: job.createdAt,
            amountToman: -chargedToman,
            title: `پرو مجازی — ${product.nameFa} (${colorName})`,
            kind: 'tryon',
          });
        }
        return {
          ...s,
          walletToman: s.walletToman - chargedToman,
          freeTryOnsUsed: s.freeTryOnsUsed + (isFree ? 1 : 0),
          ledger,
          tryOnJobs: [job, ...s.tryOnJobs],
        };
      });
      return { ok: true, data: { job, chargedToman } };
    },
    [commit],
  );

  const refundTryOn = useCallback(
    (jobId: string, reason: string): Result<{ refundedToman: number }> => {
      const job = stateRef.current.tryOnJobs.find((j) => j.id === jobId);
      if (!job) return { ok: false, error: 'پرو پیدا نشد.' };
      if (job.status === 'refunded') return { ok: false, error: 'برای این پرو قبلاً درخواست بازگشت ثبت شده است.' };
      const charged = job.chargedToman;
      commit((s) => {
        const target = s.tryOnJobs.find((j) => j.id === jobId);
        if (!target || target.status === 'refunded') return s;
        const ledger = [...s.ledger];
        if (charged > 0) {
          ledger.unshift({
            id: newId('LG'),
            createdAt: nowIso(),
            amountToman: charged,
            title: `بازگشت وجه پرو مجازی ${job.id}`,
            kind: 'refund',
          });
        }
        return {
          ...s,
          walletToman: s.walletToman + charged,
          freeTryOnsUsed: charged === 0 ? Math.max(0, s.freeTryOnsUsed - 1) : s.freeTryOnsUsed,
          ledger,
          tryOnJobs: s.tryOnJobs.map((j) => (j.id === jobId ? { ...j, status: 'refunded', refundReason: reason } : j)),
        };
      });
      return { ok: true, data: { refundedToman: charged } };
    },
    [commit],
  );

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    const next: DemoState = { ...freshState(), hydrated: true };
    stateRef.current = next;
    setState(next);
    toast('دموی نمایشی به حالت اولیه برگشت.', 'info');
  }, [toast]);

  const value = useMemo<StoreContextValue>(
    () => ({
      ...state,
      cartCount,
      toasts,
      login,
      logout,
      updateProfile,
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      cartSubtotalRial: subtotalRial,
      placeOrder,
      cancelOrder,
      topUpWallet,
      startTryOn,
      refundTryOn,
      toast,
      dismissToast,
      resetDemo,
    }),
    [
      state,
      cartCount,
      toasts,
      login,
      logout,
      updateProfile,
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      subtotalRial,
      placeOrder,
      cancelOrder,
      topUpWallet,
      startTryOn,
      refundTryOn,
      toast,
      dismissToast,
      resetDemo,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
