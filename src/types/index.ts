export type Language = 'uz' | 'ru' | 'en';
export type Currency = 'UZS' | 'USD';
export type ThemeMode = 'light' | 'dark';

export interface LocalizedText {
  uz: string;
  ru: string;
  en: string;
}

export type CategoryIconKey =
  | 'cpu'
  | 'smartphone'
  | 'laptop'
  | 'home-appliance'
  | 'shirt'
  | 'footprints'
  | 'sparkles'
  | 'lamp'
  | 'dumbbell'
  | 'watch';

export interface Category {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  iconKey: CategoryIconKey;
  accentTone: string;
}

export interface ProductVariant {
  id: string;
  name: LocalizedText;
  colorHex?: string;
  priceDeltaUsd: number;
  inStock: boolean;
}

export interface ProductSpec {
  label: LocalizedText;
  value: LocalizedText;
}

export type ProductTag = 'popular' | 'new' | 'bestseller' | 'offer' | 'recommended';

export type ProductVisualType =
  | 'smartphone'
  | 'laptop'
  | 'headphones'
  | 'smartwatch'
  | 'speaker'
  | 'espresso'
  | 'vacuum'
  | 'sneaker'
  | 'jacket'
  | 'serum'
  | 'lamp'
  | 'chair'
  | 'bottle'
  | 'keyboard'
  | 'backpack'
  | 'camera'
  | 'tablet'
  | 'monitor'
  | 'fragrance'
  | 'dumbbell';

export interface Product {
  id: string;
  sku: string;
  slug: string;
  categoryId: string;
  brand: string;
  name: LocalizedText;
  shortDescription: LocalizedText;
  description: LocalizedText;
  priceUsd: number;
  originalPriceUsd?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockCount: number;
  tags: ProductTag[];
  visualType: ProductVisualType;
  variants: ProductVariant[];
  specifications: ProductSpec[];
  deliveryDays: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export type SortOption =
  | 'recommended'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'popular';

export interface FilterState {
  query: string;
  categoryId: string;
  minPriceUsd: number | null;
  maxPriceUsd: number | null;
  brands: string[];
  minRating: number | null;
  inStockOnly: boolean;
  sort: SortOption;
}

export interface SavedAddress {
  id: string;
  label: string;
  region: string;
  district: string;
  streetAddress: string;
  instructions?: string;
  isDefault?: boolean;
}

export interface DemoUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt: string;
  addresses: SavedAddress[];
}

export type DeliveryMethodId = 'standard' | 'express' | 'pickup';
export type PaymentMethodId =
  | 'uzcard'
  | 'humo'
  | 'payme'
  | 'click'
  | 'visa'
  | 'mastercard'
  | 'cod';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface OrderItemSnapshot {
  productId: string;
  productSlug: string;
  productName: LocalizedText;
  variantName: LocalizedText;
  visualType: ProductVisualType;
  colorHex?: string;
  unitPriceUsd: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string | null;
  createdAt: string;
  status: OrderStatus;
  items: OrderItemSnapshot[];
  customerInfo: {
    fullName: string;
    phone: string;
    email?: string;
  };
  shippingAddress: {
    region: string;
    district: string;
    address: string;
    instructions?: string;
  };
  deliveryMethod: DeliveryMethodId;
  paymentMethod: PaymentMethodId;
  subtotalUsd: number;
  discountUsd: number;
  deliveryFeeUsd: number;
  totalUsd: number;
  currencyAtOrder: Currency;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
}
