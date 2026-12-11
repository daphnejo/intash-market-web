import {Search, SlidersHorizontal, Star, X} from 'lucide-react';
import React, {useEffect, useMemo, useRef, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {ProductCard} from '../../components/products/ProductCard';
import {useSettings} from '../../contexts/SettingsContext';
import {catalogService} from '../../services/catalogService';
import {FilterState, SortOption} from '../../types';

const PAGE_SIZE = 8;

export const CatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {language, currency, t} = useSettings();

  const initialCategory = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';
  const initialSort = (searchParams.get('sort') as SortOption) || 'recommended';

  const [filters, setFilters] = useState<FilterState>({
    query: initialQuery,
    categoryId: initialCategory,
    minPriceUsd: null,
    maxPriceUsd: null,
    brands: [],
    minRating: null,
    inStockOnly: false,
    sort: initialSort,
  });

  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Sync URL query parameters into filter state when navigating
  useEffect(() => {
    const urlCat = searchParams.get('category') || 'all';
    const urlQ = searchParams.get('q') || '';
    const urlSort = (searchParams.get('sort') as SortOption) || 'recommended';
    setFilters((prev) => ({
      ...prev,
      categoryId: urlCat,
      query: urlQ,
      sort: urlSort,
    }));
    setVisibleCount(PAGE_SIZE);
  }, [searchParams]);

  // Clear currency-dependent numeric price bounds when switching UZS <-> USD
  const prevCurrencyRef = useRef(currency);
  useEffect(() => {
    if (prevCurrencyRef.current !== currency) {
      prevCurrencyRef.current = currency;
      setMinPriceInput('');
      setMaxPriceInput('');
      setFilters((prev) => ({
        ...prev,
        minPriceUsd: null,
        maxPriceUsd: null,
      }));
    }
  }, [currency]);

  // Brief subtle skeleton shimmer when category/sort changes
  const triggerBriefLoad = () => {
    setIsUpdating(true);
    setTimeout(() => setIsUpdating(false), 120);
  };

  const categories = catalogService.getCategories();
  const allBrands = catalogService.getAllBrands();

  const filteredProducts = useMemo(() => {
    return catalogService.filterProducts(filters, language, currency);
  }, [filters, language, currency]);

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount],
  );

  const activeCategory =
    filters.categoryId !== 'all'
      ? catalogService.getCategoryById(filters.categoryId)
      : undefined;

  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.categoryId !== 'all' ||
    filters.minPriceUsd !== null ||
    filters.maxPriceUsd !== null ||
    filters.brands.length > 0 ||
    filters.minRating !== null ||
    filters.inStockOnly;

  const updateCategory = (catId: string) => {
    triggerBriefLoad();
    setFilters((prev) => ({...prev, categoryId: catId}));
    const next = new URLSearchParams(searchParams);
    if (catId === 'all') next.delete('category');
    else next.set('category', catId);
    setSearchParams(next, {replace: true});
    setVisibleCount(PAGE_SIZE);
  };

  const updateSort = (sort: SortOption) => {
    setFilters((prev) => ({...prev, sort}));
    const next = new URLSearchParams(searchParams);
    next.set('sort', sort);
    setSearchParams(next, {replace: true});
  };

  const toggleBrand = (brand: string) => {
    setFilters((prev) => ({
      ...prev,
      brands: prev.brands.includes(brand)
        ? prev.brands.filter((b) => b !== brand)
        : [...prev.brands, brand],
    }));
  };

  const applyPriceInputs = (minVal: string, maxVal: string) => {
    setMinPriceInput(minVal);
    setMaxPriceInput(maxVal);
    const parsedMin = minVal.trim() === '' ? null : Number(minVal);
    const parsedMax = maxVal.trim() === '' ? null : Number(maxVal);
    setFilters((prev) => ({
      ...prev,
      minPriceUsd: parsedMin !== null && !Number.isNaN(parsedMin) ? parsedMin : null,
      maxPriceUsd: parsedMax !== null && !Number.isNaN(parsedMax) ? parsedMax : null,
    }));
  };

  const clearAllFilters = () => {
    triggerBriefLoad();
    setMinPriceInput('');
    setMaxPriceInput('');
    setFilters({
      query: '',
      categoryId: 'all',
      minPriceUsd: null,
      maxPriceUsd: null,
      brands: [],
      minRating: null,
      inStockOnly: false,
      sort: 'recommended',
    });
    setSearchParams({}, {replace: true});
    setVisibleCount(PAGE_SIZE);
  };

  const FilterPanelContent = (
    <div className="space-y-6">
      {/* Category */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#777777] dark:text-[#9A9A9E]">
          {t.catalog.category}
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => updateCategory('all')}
            className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors flex items-center justify-between cursor-pointer ${
              filters.categoryId === 'all'
                ? 'bg-[#A3FF00] text-[#111111] font-semibold'
                : 'text-[#111111] dark:text-white hover:bg-[#F7F8F6] dark:hover:bg-[#1C1C1E]'
            }`}
          >
            <span>{t.catalog.allCategoriesOpt}</span>
            <span className="text-xs font-mono-num opacity-75">
              {catalogService.getAllProducts().length}
            </span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateCategory(cat.id)}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors flex items-center justify-between cursor-pointer ${
                filters.categoryId === cat.id
                  ? 'bg-[#A3FF00] text-[#111111] font-semibold'
                  : 'text-[#111111] dark:text-white hover:bg-[#F7F8F6] dark:hover:bg-[#1C1C1E]'
              }`}
            >
              <span className="truncate">{cat.name[language]}</span>
              <span className="text-xs font-mono-num opacity-75">
                {catalogService.getCategoryProductCount(cat.id)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-2.5 pt-4 border-t border-[#E8E8E8] dark:border-[#242426]">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#777777] dark:text-[#9A9A9E]">
          {t.catalog.priceRange} ({currency})
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPriceInput}
            onChange={(e) => applyPriceInputs(e.target.value, maxPriceInput)}
            placeholder={t.catalog.minPrice}
            className="w-full h-10 px-3 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm font-mono-num text-[#111111] dark:text-white focus:outline-none focus:border-[#A3FF00]"
          />
          <input
            type="number"
            min={0}
            value={maxPriceInput}
            onChange={(e) => applyPriceInputs(minPriceInput, e.target.value)}
            placeholder={t.catalog.maxPrice}
            className="w-full h-10 px-3 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm font-mono-num text-[#111111] dark:text-white focus:outline-none focus:border-[#A3FF00]"
          />
        </div>
      </div>

      {/* Brands */}
      <div className="space-y-2.5 pt-4 border-t border-[#E8E8E8] dark:border-[#242426]">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#777777] dark:text-[#9A9A9E]">
          {t.catalog.brand}
        </h3>
        <div className="space-y-1.5">
          {allBrands.map((brand) => {
            const checked = filters.brands.includes(brand);
            return (
              <label
                key={brand}
                className="flex items-center gap-2.5 py-1 text-sm text-[#111111] dark:text-white cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleBrand(brand)}
                  className="w-4 h-4 rounded accent-[#A3FF00] cursor-pointer"
                />
                <span>{brand}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Rating */}
      <div className="space-y-2.5 pt-4 border-t border-[#E8E8E8] dark:border-[#242426]">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#777777] dark:text-[#9A9A9E]">
          {t.catalog.rating}
        </h3>
        <div className="flex flex-wrap gap-2">
          {[4.8, 4.5, 4.0].map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  minRating: prev.minRating === rate ? null : rate,
                }))
              }
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                filters.minRating === rate
                  ? 'border-[#A3FF00] bg-[#A3FF00] text-[#111111] font-semibold'
                  : 'border-[#E8E8E8] dark:border-[#2A2A2D] text-[#111111] dark:text-white'
              }`}
            >
              <Star className="w-3 h-3 fill-current" />
              <span>
                {rate}+ {t.catalog.ratingAndUp}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="space-y-2.5 pt-4 border-t border-[#E8E8E8] dark:border-[#242426]">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#777777] dark:text-[#9A9A9E]">
          {t.catalog.availability}
        </h3>
        <label className="flex items-center gap-2.5 text-sm text-[#111111] dark:text-white cursor-pointer">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) =>
              setFilters((prev) => ({...prev, inStockOnly: e.target.checked}))
            }
            className="w-4 h-4 rounded accent-[#A3FF00] cursor-pointer"
          />
          <span>{t.catalog.inStockOnly}</span>
        </label>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="w-full py-2.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] text-xs font-semibold text-[#111111] dark:text-white hover:bg-[#F7F8F6] dark:hover:bg-[#1C1C1E] cursor-pointer"
        >
          {t.catalog.clearAll}
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] dark:text-white">
            {activeCategory ? activeCategory.name[language] : t.catalog.title}
          </h1>
          <p className="mt-1 text-sm font-mono-num text-[#777777] dark:text-[#9A9A9E]">
            {filteredProducts.length} {t.catalog.resultsCount}
          </p>
        </div>

        {/* Inline Catalog Search + Sort + Mobile Filter Trigger */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full md:w-auto">
          <div className="relative flex-1 min-w-[160px] sm:flex-initial sm:w-64">
            <Search className="w-4 h-4 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => setFilters((prev) => ({...prev, query: e.target.value}))}
              placeholder={t.header.searchShort}
              className="w-full h-10 pl-9 pr-8 rounded-xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] text-sm text-[#111111] dark:text-white placeholder:text-[#777777] focus:outline-none focus:border-[#A3FF00]"
            />
            {filters.query && (
              <button
                type="button"
                onClick={() => setFilters((prev) => ({...prev, query: ''}))}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#111111] dark:hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden h-10 px-3 sm:px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] text-sm font-medium inline-flex items-center gap-2 text-[#111111] dark:text-white shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>{t.catalog.filters}</span>
          </button>

          <select
            aria-label={t.catalog.sortLabel}
            value={filters.sort}
            onChange={(e) => updateSort(e.target.value as SortOption)}
            className="h-10 px-3 rounded-xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] text-sm font-medium text-[#111111] dark:text-white focus:outline-none focus:border-[#A3FF00] min-w-0 flex-1 min-[420px]:flex-initial max-w-full cursor-pointer"
          >
            <option value="recommended">{t.catalog.sortOptions.recommended}</option>
            <option value="newest">{t.catalog.sortOptions.newest}</option>
            <option value="price-asc">{t.catalog.sortOptions.priceAsc}</option>
            <option value="price-desc">{t.catalog.sortOptions.priceDesc}</option>
            <option value="popular">{t.catalog.sortOptions.popular}</option>
          </select>
        </div>
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2">
          {filters.query && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({...prev, query: ''}))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#141414] border border-[#E8E8E8] dark:border-[#242426] text-xs font-medium cursor-pointer"
            >
              <span>“{filters.query}”</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {activeCategory && (
            <button
              type="button"
              onClick={() => updateCategory('all')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#141414] border border-[#E8E8E8] dark:border-[#242426] text-xs font-medium cursor-pointer"
            >
              <span>{activeCategory.name[language]}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.brands.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => toggleBrand(b)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#141414] border border-[#E8E8E8] dark:border-[#242426] text-xs font-medium cursor-pointer"
            >
              <span>{b}</span>
              <X className="w-3 h-3" />
            </button>
          ))}
          {filters.minRating !== null && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({...prev, minRating: null}))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#141414] border border-[#E8E8E8] dark:border-[#242426] text-xs font-medium cursor-pointer"
            >
              <span>{filters.minRating}+ ★</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.inStockOnly && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({...prev, inStockOnly: false}))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#141414] border border-[#E8E8E8] dark:border-[#242426] text-xs font-medium cursor-pointer"
            >
              <span>{t.catalog.inStockOnly}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-[#4D8800] dark:text-[#A3FF00] hover:underline px-2 py-1 cursor-pointer"
          >
            {t.catalog.clearAll}
          </button>
        </div>
      )}

      {/* Main Grid + Desktop Filter Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-5 sticky top-24">
          {FilterPanelContent}
        </aside>

        <div className="lg:col-span-9 space-y-6">
          {isUpdating ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
              {Array.from({length: 6}).map((_, idx) => (
                <div
                  key={idx}
                  className="h-80 rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] animate-pulse"
                />
              ))}
            </div>
          ) : displayedProducts.length === 0 ? (
            <div className="rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] py-16 px-6 text-center">
              <h2 className="text-lg font-semibold text-[#111111] dark:text-white">
                {t.catalog.emptyTitle}
              </h2>
              <p className="mt-1.5 text-sm text-[#777777] dark:text-[#9A9A9E] max-w-md mx-auto">
                {t.catalog.emptyDesc}
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-5 px-5 py-2.5 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold hover:bg-[#94EB00] cursor-pointer"
              >
                {t.catalog.clearAll}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
                {displayedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {visibleCount < filteredProducts.length && (
                <div className="pt-2 flex flex-col items-center gap-2">
                  <p className="text-xs font-mono-num text-[#777777]">
                    {t.catalog.showingOf} {displayedProducts.length} / {filteredProducts.length}
                  </p>
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="px-6 py-2.5 rounded-xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] text-sm font-semibold text-[#111111] dark:text-white hover:border-[#A3FF00] transition-colors cursor-pointer"
                  >
                    {t.catalog.loadMore}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end lg:hidden"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="w-full max-h-[85vh] rounded-t-3xl bg-white dark:bg-[#141414] border-t border-[#E8E8E8] dark:border-[#242426] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8E8E8] dark:border-[#242426]">
              <h2 className="text-base font-semibold text-[#111111] dark:text-white">
                {t.catalog.filters}
              </h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-2 rounded-lg text-[#777777]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{FilterPanelContent}</div>
            <div className="p-4 border-t border-[#E8E8E8] dark:border-[#242426]">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full h-12 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold"
              >
                {t.catalog.applyFilters} ({filteredProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
