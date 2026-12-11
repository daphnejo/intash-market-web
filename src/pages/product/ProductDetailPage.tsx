import {
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import React, {useEffect, useMemo, useState} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {ProductCard} from '../../components/products/ProductCard';
import {ProductVisual} from '../../components/products/ProductVisual';
import {useSettings} from '../../contexts/SettingsContext';
import {useStore} from '../../contexts/StoreContext';
import {catalogService} from '../../services/catalogService';
import {getDiscountPercent} from '../../utils/currency';

const GALLERY_ANGLES: Array<'front' | 'profile' | 'detail'> = ['front', 'profile', 'detail'];

export const ProductDetailPage: React.FC = () => {
  const {slug} = useParams<{slug: string}>();
  const navigate = useNavigate();
  const {language, t, formatMoney} = useSettings();
  const {addToCart, toggleFavorite, isFavorite, recordProductView, recentlyViewed} = useStore();

  const product = slug ? catalogService.getProductBySlug(slug) : undefined;

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedAngle, setSelectedAngle] = useState<'front' | 'profile' | 'detail'>('front');
  const [quantity, setQuantity] = useState(1);
  const [infoTab, setInfoTab] = useState<'description' | 'specs'>('description');

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id || '');
      setSelectedAngle('front');
      setQuantity(1);
      recordProductView(product.id);
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  }, [product, recordProductView]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return catalogService.getRelatedProducts(product, 4);
  }, [product]);

  const recentProducts = useMemo(() => {
    return recentlyViewed
      .filter((id) => id !== product?.id)
      .map((id) => catalogService.getProductById(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 4);
  }, [product?.id, recentlyViewed]);

  if (!product) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#111111] dark:text-white">
          {t.product.notFoundTitle}
        </h1>
        <p className="text-sm text-[#777777] dark:text-[#9A9A9E] max-w-md mx-auto">
          {t.product.notFoundDesc}
        </p>
        <Link
          to="/catalog"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold"
        >
          {t.product.backToCatalog}
        </Link>
      </div>
    );
  }

  const category = catalogService.getCategoryById(product.categoryId);
  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const unitPriceUsd = product.priceUsd + (activeVariant?.priceDeltaUsd || 0);
  const origPriceUsd = product.originalPriceUsd
    ? product.originalPriceUsd + (activeVariant?.priceDeltaUsd || 0)
    : undefined;
  const discountPct = getDiscountPercent(unitPriceUsd, origPriceUsd);
  const favorited = isFavorite(product.id);
  const available = product.inStock && (activeVariant?.inStock ?? true);

  const handleBuyNow = () => {
    if (!available) return;
    addToCart(product.id, activeVariant?.id, quantity);
    navigate('/checkout');
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#777777] dark:text-[#9A9A9E] overflow-x-auto no-scrollbar">
        <Link to="/" className="hover:text-[#111111] dark:hover:text-white whitespace-nowrap">
          {t.nav.home}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        {category && (
          <>
            <Link
              to={`/catalog?category=${category.id}`}
              className="hover:text-[#111111] dark:hover:text-white whitespace-nowrap"
            >
              {category.name[language]}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </>
        )}
        <span className="text-[#111111] dark:text-white truncate">{product.name[language]}</span>
      </nav>

      {/* Main Split Gallery + Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Product Gallery */}
        <div className="lg:col-span-7 space-y-3 lg:sticky lg:top-24">
          <div className="aspect-[4/3] w-full rounded-3xl border border-[#E8E8E8] dark:border-[#242426] overflow-hidden">
            <ProductVisual
              visualType={product.visualType}
              colorHex={activeVariant?.colorHex}
              angle={selectedAngle}
              alt={product.name[language]}
            />
          </div>

          {/* Thumbnail Selector */}
          <div className="grid grid-cols-3 gap-3 max-w-sm">
            {GALLERY_ANGLES.map((angle) => (
              <button
                key={angle}
                type="button"
                onClick={() => setSelectedAngle(angle)}
                className={`aspect-[4/3] rounded-xl overflow-hidden border transition-all cursor-pointer ${
                  selectedAngle === angle
                    ? 'border-[#A3FF00] ring-2 ring-[#A3FF00]/40'
                    : 'border-[#E8E8E8] dark:border-[#242426] opacity-75 hover:opacity-100'
                }`}
              >
                <ProductVisual
                  visualType={product.visualType}
                  colorHex={activeVariant?.colorHex}
                  angle={angle}
                  alt={`${product.name[language]} ${angle}`}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#777777] dark:text-[#9A9A9E]">
              <span className="font-semibold text-[#111111] dark:text-white">{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">
                {t.product.skuLabel}: {product.sku}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono-num text-[#111111] dark:text-white">
                <Star className="w-3.5 h-3.5 fill-[#A3FF00] text-[#6CA800] dark:text-[#A3FF00]" />
                {product.rating.toFixed(1)} ({product.reviewCount} {t.product.reviews})
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] dark:text-white leading-tight">
              {product.name[language]}
            </h1>

            <p className="text-sm sm:text-base text-[#555555] dark:text-[#A1A1AA]">
              {product.shortDescription[language]}
            </p>
          </div>

          {/* Pricing */}
          <div className="p-4 rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] space-y-2">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-bold font-mono-num text-[#111111] dark:text-white">
                {formatMoney(unitPriceUsd)}
              </span>
              {origPriceUsd && (
                <span className="text-sm font-mono-num text-[#777777] line-through">
                  {formatMoney(origPriceUsd)}
                </span>
              )}
              {discountPct !== null && (
                <span className="text-xs font-bold font-mono-num text-[#4D8800] dark:text-[#A3FF00]">
                  -{discountPct}%
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs font-medium">
              {available ? (
                <span className="inline-flex items-center gap-1.5 text-[#4D8800] dark:text-[#A3FF00]">
                  <Check className="w-3.5 h-3.5" />
                  {product.stockCount <= 10
                    ? `${t.product.lowStock} (${product.stockCount})`
                    : t.product.inStock}
                </span>
              ) : (
                <span className="text-[#777777] dark:text-[#8E8E93]">{t.product.outOfStock}</span>
              )}
            </div>
          </div>

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#777777] dark:text-[#9A9A9E]">
                {t.product.variant}
              </label>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const selected = variant.id === activeVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-all cursor-pointer ${
                        selected
                          ? 'border-[#A3FF00] bg-[#111111] text-white dark:bg-[#A3FF00] dark:text-[#111111] font-semibold'
                          : 'border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] text-[#111111] dark:text-white hover:border-[#CCCCCC]'
                      }`}
                    >
                      {variant.colorHex && (
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                          style={{backgroundColor: variant.colorHex}}
                        />
                      )}
                      <span>{variant.name[language]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Primary Purchase Controls */}
          <div className="space-y-3">
            <div className="flex flex-wrap min-[380px]:flex-nowrap items-center gap-2.5 sm:gap-3">
              {/* Quantity Stepper */}
              <div className="order-1 inline-flex items-center rounded-xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] h-12 shrink-0">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-11 h-full flex items-center justify-center text-[#111111] dark:text-white disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-mono-num font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={!available || quantity >= product.stockCount}
                  onClick={() => setQuantity((q) => Math.min(product.stockCount, q + 1))}
                  className="w-11 h-full flex items-center justify-center text-[#111111] dark:text-white disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add to Cart */}
              <button
                type="button"
                disabled={!available}
                onClick={() => addToCart(product.id, activeVariant?.id, quantity)}
                className="order-3 min-[380px]:order-2 w-full min-[380px]:w-auto min-[380px]:flex-1 h-12 px-5 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#94EB00] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">{t.product.addToCart}</span>
              </button>

              {/* Favorite */}
              <button
                type="button"
                onClick={() => toggleFavorite(product.id)}
                aria-label={favorited ? t.product.removeFromFavorites : t.product.addToFavorites}
                className={`order-2 min-[380px]:order-3 ml-auto min-[380px]:ml-0 w-12 h-12 rounded-xl border flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                  favorited
                    ? 'border-[#A3FF00] bg-[#A3FF00]/15 text-[#4D8800] dark:text-[#A3FF00]'
                    : 'border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] text-[#111111] dark:text-white'
                }`}
              >
                <Heart className={`w-5 h-5 ${favorited ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              disabled={!available}
              onClick={handleBuyNow}
              className="w-full h-12 rounded-xl border border-[#111111] dark:border-white bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-sm font-semibold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity cursor-pointer"
            >
              {t.product.buyNow}
            </button>
          </div>

          {/* Delivery Placeholder Info */}
          <div className="p-4 rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] flex items-start gap-3">
            <Truck className="w-5 h-5 text-[#4D8800] dark:text-[#A3FF00] shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs sm:text-sm">
              <p className="font-semibold text-[#111111] dark:text-white">
                {t.product.deliveryTitle}
              </p>
              <p className="text-[#555555] dark:text-[#A1A1AA]">
                {t.product.deliveryEstimate} {product.deliveryDays} {language === 'en' ? 'days' : language === 'ru' ? 'дн.' : 'kun'}
              </p>
              <p className="text-[#777777] dark:text-[#8E8E93]">{t.product.deliveryPickup}</p>
            </div>
          </div>

          {/* Description & Specifications Tabs */}
          <div className="pt-2 border-t border-[#E8E8E8] dark:border-[#242426] space-y-4">
            <div className="flex items-center gap-4 border-b border-[#E8E8E8] dark:border-[#242426]">
              <button
                type="button"
                onClick={() => setInfoTab('description')}
                className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                  infoTab === 'description'
                    ? 'border-[#A3FF00] text-[#111111] dark:text-white'
                    : 'border-transparent text-[#777777] hover:text-[#111111] dark:hover:text-white'
                }`}
              >
                {t.product.descriptionTab}
              </button>
              <button
                type="button"
                onClick={() => setInfoTab('specs')}
                className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                  infoTab === 'specs'
                    ? 'border-[#A3FF00] text-[#111111] dark:text-white'
                    : 'border-transparent text-[#777777] hover:text-[#111111] dark:hover:text-white'
                }`}
              >
                {t.product.specsTab}
              </button>
            </div>

            {infoTab === 'description' ? (
              <p className="text-sm sm:text-base text-[#444444] dark:text-[#B5B5B8] leading-relaxed">
                {product.description[language]}
              </p>
            ) : (
              <dl className="divide-y divide-[#E8E8E8] dark:divide-[#242426]">
                {product.specifications.map((spec, idx) => (
                  <div key={idx} className="py-2.5 flex items-baseline justify-between gap-4 text-sm">
                    <dt className="text-[#777777] dark:text-[#9A9A9E] min-w-0">{spec.label[language]}</dt>
                    <dd className="font-medium text-[#111111] dark:text-white text-right break-words">
                      {spec.value[language]}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-5 pt-4 border-t border-[#E8E8E8] dark:border-[#242426]">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111111] dark:text-white">
            {t.product.relatedTitle}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <section className="space-y-5 pt-4 border-t border-[#E8E8E8] dark:border-[#242426]">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111111] dark:text-white">
            {t.product.recentlyViewedTitle}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
            {recentProducts.map((rec) => (
              <ProductCard key={rec.id} product={rec} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
