import {CATEGORIES} from '../data/categories';
import {PRODUCTS} from '../data/products';
import {Category, Currency, FilterState, Language, Product} from '../types';
import {convertUsdToUzs} from '../utils/currency';

export const catalogService = {
  getCategories(): Category[] {
    return CATEGORIES;
  },

  getCategoryById(id: string): Category | undefined {
    return CATEGORIES.find((c) => c.id === id);
  },

  getCategoryProductCount(categoryId: string): number {
    return PRODUCTS.filter((p) => p.categoryId === categoryId).length;
  },

  getAllProducts(): Product[] {
    return PRODUCTS;
  },

  getProductBySlug(slug: string): Product | undefined {
    return PRODUCTS.find((p) => p.slug === slug);
  },

  getProductById(id: string): Product | undefined {
    return PRODUCTS.find((p) => p.id === id);
  },

  getAllBrands(): string[] {
    return Array.from(new Set(PRODUCTS.map((p) => p.brand))).sort();
  },

  getRelatedProducts(product: Product, limit = 4): Product[] {
    const sameCategory = PRODUCTS.filter(
      (p) => p.categoryId === product.categoryId && p.id !== product.id,
    );
    const others = PRODUCTS.filter(
      (p) => p.categoryId !== product.categoryId && p.id !== product.id,
    );
    return [...sameCategory, ...others].slice(0, limit);
  },

  filterProducts(filters: FilterState, language: Language, currency: Currency): Product[] {
    const q = filters.query.trim().toLowerCase();

    const filtered = PRODUCTS.filter((product) => {
      if (filters.categoryId && filters.categoryId !== 'all') {
        if (product.categoryId !== filters.categoryId) return false;
      }

      if (q) {
        const cat = CATEGORIES.find((c) => c.id === product.categoryId);
        const haystack = [
          product.name.uz,
          product.name.ru,
          product.name.en,
          product.brand,
          product.shortDescription[language],
          cat?.name.uz || '',
          cat?.name.ru || '',
          cat?.name.en || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (filters.brands.length > 0 && !filters.brands.includes(product.brand)) {
        return false;
      }

      if (filters.minRating !== null && product.rating < filters.minRating) {
        return false;
      }

      if (filters.inStockOnly && !product.inStock) {
        return false;
      }

      const displayPrice =
        currency === 'USD' ? product.priceUsd : convertUsdToUzs(product.priceUsd);

      if (filters.minPriceUsd !== null && displayPrice < filters.minPriceUsd) {
        return false;
      }
      if (filters.maxPriceUsd !== null && displayPrice > filters.maxPriceUsd) {
        return false;
      }

      return true;
    });

    const sorted = [...filtered];
    switch (filters.sort) {
      case 'price-asc':
        sorted.sort((a, b) => a.priceUsd - b.priceUsd);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.priceUsd - a.priceUsd);
        break;
      case 'popular':
        sorted.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      case 'newest':
        sorted.sort((a, b) => {
          const aNew = a.tags.includes('new') ? 1 : 0;
          const bNew = b.tags.includes('new') ? 1 : 0;
          return bNew - aNew || b.rating - a.rating;
        });
        break;
      case 'recommended':
      default:
        sorted.sort((a, b) => {
          const aRec = a.tags.includes('recommended') ? 1 : 0;
          const bRec = b.tags.includes('recommended') ? 1 : 0;
          return bRec - aRec || b.rating - a.rating;
        });
        break;
    }

    return sorted;
  },
};
