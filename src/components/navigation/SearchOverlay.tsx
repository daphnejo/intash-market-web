import {ArrowRight, Clock, Search, TrendingUp, X} from 'lucide-react';
import React, {useEffect, useMemo, useRef, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useSettings} from '../../contexts/SettingsContext';
import {useStore} from '../../contexts/StoreContext';
import {catalogService} from '../../services/catalogService';
import {CategoryIcon} from '../common/CategoryIcon';
import {ProductVisual} from '../products/ProductVisual';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const POPULAR_TERMS = {
  uz: ['Titanium', 'Laptop', 'ANC', 'Espresso', 'Krossovka', 'Monitor'],
  ru: ['Titanium', 'Ноутбук', 'ANC', 'Кофемашина', 'Кроссовки', 'Монитор'],
  en: ['Titanium', 'Laptop', 'ANC', 'Espresso', 'Sneaker', 'Monitor'],
};

export const SearchOverlay: React.FC<SearchOverlayProps> = ({isOpen, onClose}) => {
  const {language, t, formatMoney} = useSettings();
  const {recentSearches, addSearchHistory, clearSearchHistory} = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const trimmed = query.trim().toLowerCase();

  const matchedCategories = useMemo(() => {
    if (!trimmed) return [];
    return catalogService
      .getCategories()
      .filter((c) =>
        [c.name.uz, c.name.ru, c.name.en].some((v) => v.toLowerCase().includes(trimmed)),
      );
  }, [trimmed]);

  const matchedProducts = useMemo(() => {
    if (!trimmed) return [];
    return catalogService
      .getAllProducts()
      .filter((p) => {
        const cat = catalogService.getCategoryById(p.categoryId);
        return [
          p.name.uz,
          p.name.ru,
          p.name.en,
          p.brand,
          cat?.name[language] || '',
        ]
          .join(' ')
          .toLowerCase()
          .includes(trimmed);
      })
      .slice(0, 6);
  }, [language, trimmed]);

  if (!isOpen) return null;

  const submitSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    addSearchHistory(clean);
    onClose();
    navigate(`/catalog?q=${encodeURIComponent(clean)}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start justify-center md:pt-14 md:px-4"
      onClick={onClose}
    >
      <div
        className="w-full h-full md:h-auto md:max-h-[82vh] md:max-w-3xl md:rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Search Input Row */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitSearch(query);
          }}
          className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E8E8E8] dark:border-[#242426]"
        >
          <Search className="w-5 h-5 text-[#777777] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search.placeholder}
            className="flex-1 bg-transparent text-base text-[#111111] dark:text-white placeholder:text-[#777777] focus:outline-none min-w-0"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="px-2.5 py-1 rounded-lg text-xs font-medium text-[#777777] hover:text-[#111111] dark:hover:text-white hover:bg-[#EFF1ED] dark:hover:bg-[#1C1C1E] cursor-pointer"
            >
              {t.search.clear}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={t.pwa.close}
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#777777] hover:text-[#111111] dark:hover:text-white hover:bg-[#EFF1ED] dark:hover:bg-[#1C1C1E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        {/* Results / Discovery Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-6">
          {!trimmed ? (
            <>
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#777777] dark:text-[#9A9A9E]">
                      <Clock className="w-3.5 h-3.5" />
                      {t.search.recent}
                    </span>
                    <button
                      type="button"
                      onClick={clearSearchHistory}
                      className="text-xs font-medium text-[#777777] hover:text-[#111111] dark:hover:text-white cursor-pointer"
                    >
                      {t.search.clearRecent}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => submitSearch(term)}
                        className="px-3 py-1.5 rounded-lg border border-[#E8E8E8] dark:border-[#2A2A2D] text-xs font-medium text-[#111111] dark:text-white hover:border-[#A3FF00] transition-colors cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#777777] dark:text-[#9A9A9E] mb-3">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {t.search.popular}
                </div>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_TERMS[language].map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="px-3.5 py-2 rounded-xl bg-[#F7F8F6] dark:bg-[#1C1C1E] text-xs font-medium text-[#111111] dark:text-white hover:bg-[#A3FF00] hover:text-[#111111] transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : matchedProducts.length === 0 && matchedCategories.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-base font-semibold text-[#111111] dark:text-white">
                {t.search.noResultsTitle}
              </p>
              <p className="mt-1.5 text-sm text-[#777777] dark:text-[#9A9A9E] max-w-sm mx-auto">
                {t.search.noResultsDesc}
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-4 px-4 py-2 rounded-xl bg-[#A3FF00] text-[#111111] text-xs font-semibold cursor-pointer"
              >
                {t.search.resetSearch}
              </button>
            </div>
          ) : (
            <>
              {matchedCategories.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-[#777777] dark:text-[#9A9A9E] mb-2.5">
                    {t.search.categoriesMatch}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {matchedCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          navigate(`/catalog?category=${cat.id}`);
                        }}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] text-xs font-medium text-[#111111] dark:text-white hover:border-[#A3FF00] cursor-pointer"
                      >
                        <CategoryIcon iconKey={cat.iconKey} className="w-3.5 h-3.5" />
                        <span>{cat.name[language]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matchedProducts.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <h4 className="text-xs font-semibold text-[#777777] dark:text-[#9A9A9E]">
                      {t.search.suggestions}
                    </h4>
                    <button
                      type="button"
                      onClick={() => submitSearch(query)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#4D8800] dark:text-[#A3FF00] cursor-pointer"
                    >
                      <span>{t.search.viewAllResults}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="divide-y divide-[#E8E8E8] dark:divide-[#242426]">
                    {matchedProducts.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          addSearchHistory(query.trim());
                          onClose();
                          navigate(`/product/${product.slug}`);
                        }}
                        className="w-full flex items-center gap-3.5 py-3 text-left hover:bg-[#F7F8F6] dark:hover:bg-[#1C1C1E] px-2 rounded-xl transition-colors cursor-pointer"
                      >
                        <div className="w-14 h-11 rounded-lg overflow-hidden shrink-0">
                          <ProductVisual
                            visualType={product.visualType}
                            colorHex={product.variants[0]?.colorHex}
                            alt={product.name[language]}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#111111] dark:text-white truncate">
                            {product.name[language]}
                          </p>
                          <p className="text-xs text-[#777777] dark:text-[#9A9A9E]">
                            {product.brand}
                          </p>
                        </div>
                        <span className="text-sm font-bold font-mono-num text-[#111111] dark:text-white shrink-0">
                          {formatMoney(product.priceUsd)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
