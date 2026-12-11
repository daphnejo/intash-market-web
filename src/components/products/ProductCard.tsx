import {Check, Heart, ShoppingBag, Star} from 'lucide-react';
import React from 'react';
import {Link} from 'react-router-dom';
import {useSettings} from '../../contexts/SettingsContext';
import {useStore} from '../../contexts/StoreContext';
import {catalogService} from '../../services/catalogService';
import {Product} from '../../types';
import {getDiscountPercent} from '../../utils/currency';
import {ProductVisual} from './ProductVisual';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({product}) => {
  const {language, t, formatMoney} = useSettings();
  const {addToCart, toggleFavorite, isFavorite} = useStore();

  const favorited = isFavorite(product.id);
  const category = catalogService.getCategoryById(product.categoryId);
  const discountPct = getDiscountPercent(product.priceUsd, product.originalPriceUsd);
  const primaryColor = product.variants[0]?.colorHex;

  return (
    <article className="group flex flex-col rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] overflow-hidden transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md dark:hover:border-[#343438]">
      {/* Studio Product Imagery (4:3 uniform aspect) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <Link
          to={`/product/${product.slug}`}
          className="block w-full h-full focus-visible:outline-2 focus-visible:outline-[#A3FF00]"
        >
          <ProductVisual
            visualType={product.visualType}
            colorHex={primaryColor}
            alt={product.name[language]}
            className="transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Favorite Button (44px touch target) */}
        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          aria-label={favorited ? t.product.removeFromFavorites : t.product.addToFavorites}
          className="absolute top-2.5 right-2.5 min-w-[40px] min-h-[40px] md:min-w-[36px] md:min-h-[36px] rounded-full bg-white/90 dark:bg-[#0A0A0A]/80 backdrop-blur-xs border border-[#E8E8E8] dark:border-[#2A2A2D] flex items-center justify-center text-[#111111] dark:text-white hover:border-[#A3FF00] transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              favorited ? 'fill-[#A3FF00] text-[#5B9A00] dark:text-[#A3FF00]' : ''
            }`}
          />
        </button>
      </div>

      {/* Card Content */}
      <div className="flex flex-col flex-1 p-2.5 min-[375px]:p-3.5 sm:p-4 gap-1.5 sm:gap-2">
        {/* Clean unboxed metadata row */}
        <div className="flex items-center justify-between gap-1.5 text-[11px] min-[375px]:text-xs text-[#777777] dark:text-[#9A9A9E]">
          <span className="truncate">
            {product.brand}
            {category ? ` · ${category.name[language]}` : ''}
          </span>
          <span className="inline-flex items-center gap-1 shrink-0 font-mono-num text-[#111111] dark:text-[#E5E5E5]">
            <Star className="w-3 h-3 fill-[#A3FF00] text-[#6CA800] dark:text-[#A3FF00]" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        {/* Product Title */}
        <Link
          to={`/product/${product.slug}`}
          className="text-[13px] min-[375px]:text-sm sm:text-[15px] font-semibold leading-snug text-[#111111] dark:text-white line-clamp-2 hover:underline decoration-[#A3FF00] underline-offset-4"
        >
          {product.name[language]}
        </Link>

        {/* Price & Stock anchored at bottom */}
        <div className="mt-auto pt-1.5 sm:pt-2 flex flex-col gap-2">
          <div className="flex flex-wrap items-baseline gap-x-1.5 sm:gap-x-2 gap-y-0.5">
            <span className="text-[13px] min-[375px]:text-[15px] sm:text-[17px] leading-tight font-bold font-mono-num text-[#111111] dark:text-white">
              {formatMoney(product.priceUsd)}
            </span>
            {product.originalPriceUsd && (
              <span className="text-xs font-mono-num text-[#777777] line-through">
                {formatMoney(product.originalPriceUsd)}
              </span>
            )}
            {discountPct !== null && (
              <span className="text-xs font-semibold font-mono-num text-[#4D8800] dark:text-[#A3FF00]">
                -{discountPct}%
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-1.5 sm:gap-2">
            <span
              className={`inline-flex items-center gap-1 text-[10px] min-[375px]:text-[11px] font-medium min-w-0 ${
                product.inStock
                  ? 'text-[#4D8800] dark:text-[#A3FF00]'
                  : 'text-[#777777] dark:text-[#7A7A80]'
              }`}
            >
              {product.inStock && <Check className="w-3 h-3 shrink-0" />}
              <span className="truncate">
                {product.inStock ? t.product.inStock : t.product.outOfStock}
              </span>
            </span>

            <button
              type="button"
              disabled={!product.inStock}
              aria-label={t.product.addToCart}
              onClick={() => addToCart(product.id, product.variants[0]?.id, 1)}
              className={`min-h-[36px] min-[375px]:min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                product.inStock
                  ? 'bg-[#A3FF00] text-[#111111] hover:bg-[#94EB00] active:scale-[0.98] cursor-pointer'
                  : 'bg-[#EFF1ED] dark:bg-[#1F1F23] text-[#888888] cursor-not-allowed'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.product.addToCart}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
