import {
  CartItem,
  Currency,
  DemoUser,
  Language,
  Order,
  ThemeMode,
} from '../types';

const KEYS = {
  THEME: 'int_market_theme',
  LANGUAGE: 'int_market_language',
  CURRENCY: 'int_market_currency',
  CART: 'int_market_cart',
  SAVED_LATER: 'int_market_saved_later',
  FAVORITES: 'int_market_favorites',
  RECENT_VIEWED: 'int_market_recent_viewed',
  RECENT_SEARCHES: 'int_market_recent_searches',
  USERS: 'int_market_demo_users',
  SESSION_USER_ID: 'int_market_demo_session_id',
  ORDERS: 'int_market_demo_orders',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export const DEMO_DEFAULT_USER: DemoUser = {
  id: 'demo-user-1',
  fullName: 'Sardorbek Axadjonov',
  email: 'demo@intmarket.uz',
  phone: '+998 90 412 88 10',
  createdAt: '2026-09-14T10:00:00.000Z',
  addresses: [
    {
      id: 'addr-1',
      label: 'Uy',
      region: 'Toshkent shahri',
      district: 'Yunusobod tumani',
      streetAddress: 'Amir Temur shoh ko‘chasi 108, 24-xonadon',
      instructions: 'Kirish kodi: 24#',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Ofis',
      region: 'Toshkent shahri',
      district: 'Mirobod tumani',
      streetAddress: 'Tarasa Shevchenko ko‘chasi 21A',
      instructions: 'Qabulxonada qoldiring',
      isDefault: false,
    },
  ],
};

const SEEDED_DEMO_ORDERS: Order[] = [
  {
    id: 'ord-seed-1',
    orderNumber: 'INT-2026-8419',
    userId: 'demo-user-1',
    createdAt: '2026-12-06T14:22:00.000Z',
    status: 'shipped',
    items: [
      {
        productId: 'prod-03',
        productSlug: 'monolith-anc-headphones',
        productName: {
          uz: 'Monolith Studio ANC Quloqchinlari',
          ru: 'Беспроводные наушники Monolith Studio ANC',
          en: 'Monolith Studio ANC Headphones',
        },
        variantName: {
          uz: 'Mat qora',
          ru: 'Матовый чёрный',
          en: 'Matte Obsidian',
        },
        visualType: 'headphones',
        colorHex: '#1A1A1A',
        unitPriceUsd: 265,
        quantity: 1,
      },
    ],
    customerInfo: {
      fullName: 'Sardorbek Axadjonov',
      phone: '+998 90 412 88 10',
      email: 'demo@intmarket.uz',
    },
    shippingAddress: {
      region: 'Toshkent shahri',
      district: 'Yunusobod tumani',
      address: 'Amir Temur shoh ko‘chasi 108, 24-xonadon',
    },
    deliveryMethod: 'express',
    paymentMethod: 'payme',
    subtotalUsd: 265,
    discountUsd: 55,
    deliveryFeeUsd: 8,
    totalUsd: 273,
    currencyAtOrder: 'UZS',
  },
  {
    id: 'ord-seed-2',
    orderNumber: 'INT-2026-7903',
    userId: 'demo-user-1',
    createdAt: '2026-11-21T09:15:00.000Z',
    status: 'delivered',
    items: [
      {
        productId: 'prod-10',
        productSlug: 'keychron-tactile-keyboard',
        productName: {
          uz: 'Kuro K75 Alyuminiy Mexanik Klaviatura',
          ru: 'Механическая клавиатура Kuro K75 Aluminum',
          en: 'Kuro K75 CNC Mechanical Keyboard',
        },
        variantName: {
          uz: 'Qora / Yashil aksent',
          ru: 'Чёрный / Лайм акцент',
          en: 'Carbon / Volt Accent',
        },
        visualType: 'keyboard',
        colorHex: '#27272A',
        unitPriceUsd: 159,
        quantity: 1,
      },
    ],
    customerInfo: {
      fullName: 'Sardorbek Axadjonov',
      phone: '+998 90 412 88 10',
      email: 'demo@intmarket.uz',
    },
    shippingAddress: {
      region: 'Toshkent shahri',
      district: 'Mirobod tumani',
      address: 'Tarasa Shevchenko ko‘chasi 21A',
    },
    deliveryMethod: 'standard',
    paymentMethod: 'uzcard',
    subtotalUsd: 159,
    discountUsd: 30,
    deliveryFeeUsd: 0,
    totalUsd: 159,
    currencyAtOrder: 'UZS',
  },
];

export const storageService = {
  getTheme: (): ThemeMode => safeRead<ThemeMode>(KEYS.THEME, 'light'),
  setTheme: (theme: ThemeMode) => safeWrite(KEYS.THEME, theme),

  getLanguage: (): Language => safeRead<Language>(KEYS.LANGUAGE, 'uz'),
  setLanguage: (lang: Language) => safeWrite(KEYS.LANGUAGE, lang),

  getCurrency: (): Currency => safeRead<Currency>(KEYS.CURRENCY, 'UZS'),
  setCurrency: (ccy: Currency) => safeWrite(KEYS.CURRENCY, ccy),

  getCart: (): CartItem[] => safeRead<CartItem[]>(KEYS.CART, []),
  setCart: (items: CartItem[]) => safeWrite(KEYS.CART, items),

  getSavedForLater: (): CartItem[] => safeRead<CartItem[]>(KEYS.SAVED_LATER, []),
  setSavedForLater: (items: CartItem[]) => safeWrite(KEYS.SAVED_LATER, items),

  getFavorites: (): string[] => safeRead<string[]>(KEYS.FAVORITES, ['prod-01', 'prod-03']),
  setFavorites: (ids: string[]) => safeWrite(KEYS.FAVORITES, ids),

  getRecentViewed: (): string[] =>
    safeRead<string[]>(KEYS.RECENT_VIEWED, ['prod-01', 'prod-02', 'prod-04', 'prod-06']),
  setRecentViewed: (ids: string[]) => safeWrite(KEYS.RECENT_VIEWED, ids),

  getRecentSearches: (): string[] => safeRead<string[]>(KEYS.RECENT_SEARCHES, []),
  setRecentSearches: (terms: string[]) => safeWrite(KEYS.RECENT_SEARCHES, terms),

  getUsers: (): Array<DemoUser & {password: string}> => {
    const existing = safeRead<Array<DemoUser & {password: string}> | null>(KEYS.USERS, null);
    if (!existing) {
      const initial = [{...DEMO_DEFAULT_USER, password: 'demo1234'}];
      safeWrite(KEYS.USERS, initial);
      return initial;
    }
    return existing;
  },
  setUsers: (users: Array<DemoUser & {password: string}>) => safeWrite(KEYS.USERS, users),

  getSessionUserId: (): string | null => safeRead<string | null>(KEYS.SESSION_USER_ID, null),
  setSessionUserId: (id: string | null) => safeWrite(KEYS.SESSION_USER_ID, id),

  getOrders: (): Order[] => {
    const existing = safeRead<Order[] | null>(KEYS.ORDERS, null);
    if (!existing) {
      safeWrite(KEYS.ORDERS, SEEDED_DEMO_ORDERS);
      return SEEDED_DEMO_ORDERS;
    }
    return existing;
  },
  setOrders: (orders: Order[]) => safeWrite(KEYS.ORDERS, orders),
};
