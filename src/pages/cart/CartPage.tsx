import {ArrowRight, Bookmark, Minus, Plus, ShoppingBag, Trash2} from 'lucide-react';
import React from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {ProductVisual} from '../../components/products/ProductVisual';
import {useSettings} from '../../contexts/SettingsContext';
import {useStore} from '../../contexts/StoreContext';
import {catalogService} from '../../services/catalogService';

export const CartPage: React.FC = () => {
  const {language, t, formatMoney} = useSettings();
  const {
    cart,
    savedForLater,
    cartCount,
    cartSubtotalUsd,
    cartDiscountUsd,
    updateCartQty,
    removeFromCart,
    saveItemForLater,
    moveSavedToCart,
    removeSavedItem,
    clearCart,
  } = useStore();
  const navigate = useNavigate();

  const resolvedCart = cart
    .map((item) => {
      const product = catalogService.getProductById(item.productId);
      if (!product) return null;
      const variant =
        product.variants.find((v) => v.id === item.variantId) || product.variants[0];
      const unitPriceUsd = product.priceUsd + (variant?.priceDeltaUsd || 0);
      return {item, product, variant, unitPriceUsd};
    })
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  const resolvedSaved = savedForLater
    .map((item) => {
      const product = catalogService.getProductById(item.productId);
      if (!product) return null;
      const variant =
        product.variants.find((v) => v.id === item.variantId) || product.variants[0];
      const unitPriceUsd = product.priceUsd + (variant?.priceDeltaUsd || 0);
      return {item, product, variant, unitPriceUsd};
    })
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] dark:text-white">
            {t.cart.title}
          </h1>
          <span className="text-sm font-mono-num text-[#777777]">
            {cartCount} {t.cart.itemsLabel}
          </span>
        </div>
        {resolvedCart.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-medium text-[#777777] hover:text-[#111111] dark:hover:text-white cursor-pointer"
          >
            {t.cart.clearCart}
          </button>
        )}
      </div>

      {resolvedCart.length === 0 ? (
        <div className="rounded-3xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] py-16 px-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#F7F8F6] dark:bg-[#1C1C1E] mx-auto flex items-center justify-center text-[#777777]">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-semibold text-[#111111] dark:text-white">
            {t.cart.emptyTitle}
          </h2>
          <p className="text-sm text-[#777777] dark:text-[#9A9A9E] max-w-md mx-auto">
            {t.cart.emptyDesc}
          </p>
          <Link
            to="/catalog"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold hover:bg-[#94EB00]"
          >
            <span>{t.cart.continueShopping}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-3">
            {resolvedCart.map(({item, product, variant, unitPriceUsd}) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
              >
                <Link
                  to={`/product/${product.slug}`}
                  className="w-full sm:w-32 aspect-[4/3] rounded-xl overflow-hidden shrink-0"
                >
                  <ProductVisual
                    visualType={product.visualType}
                    colorHex={variant?.colorHex}
                    alt={product.name[language]}
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <Link
                        to={`/product/${product.slug}`}
                        className="text-base font-semibold text-[#111111] dark:text-white hover:underline line-clamp-2"
                      >
                        {product.name[language]}
                      </Link>
                      <p className="text-xs text-[#777777] dark:text-[#9A9A9E]">
                        {product.brand}
                        {variant ? ` · ${variant.name[language]}` : ''}
                      </p>
                    </div>
                    <p className="text-base font-bold font-mono-num text-[#111111] dark:text-white shrink-0">
                      {formatMoney(unitPriceUsd * item.quantity)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-3">
                      <div className="inline-flex items-center rounded-xl border border-[#E8E8E8] dark:border-[#242426] h-10">
                        <button
                          type="button"
                          aria-label="Decrease"
                          onClick={() =>
                            updateCartQty(item.productId, item.variantId, item.quantity - 1)
                          }
                          className="w-10 h-full flex items-center justify-center text-[#111111] dark:text-white cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-mono-num font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase"
                          disabled={item.quantity >= product.stockCount}
                          onClick={() =>
                            updateCartQty(item.productId, item.variantId, item.quantity + 1)
                          }
                          className="w-10 h-full flex items-center justify-center text-[#111111] dark:text-white disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-xs font-mono-num text-[#777777]">
                        {formatMoney(unitPriceUsd)} / 1
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => saveItemForLater(item.productId, item.variantId)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#555555] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white cursor-pointer"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>{t.cart.saveForLater}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.variantId)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#777777] hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.cart.remove}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary Card */}
          <aside className="lg:col-span-4 rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-5 sm:p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-[#111111] dark:text-white">
              {t.cart.summaryTitle}
            </h2>

            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-[#777777] dark:text-[#9A9A9E]">{t.cart.subtotal}</dt>
                <dd className="font-mono-num font-semibold text-[#111111] dark:text-white">
                  {formatMoney(cartSubtotalUsd + cartDiscountUsd)}
                </dd>
              </div>
              {cartDiscountUsd > 0 && (
                <div className="flex items-center justify-between">
                  <dt className="text-[#777777] dark:text-[#9A9A9E]">{t.cart.discount}</dt>
                  <dd className="font-mono-num font-semibold text-[#4D8800] dark:text-[#A3FF00]">
                    -{formatMoney(cartDiscountUsd)}
                  </dd>
                </div>
              )}
              <div className="pt-3 border-t border-[#E8E8E8] dark:border-[#242426] flex items-center justify-between text-base">
                <dt className="font-semibold text-[#111111] dark:text-white">
                  {t.cart.estimatedTotal}
                </dt>
                <dd className="text-xl font-bold font-mono-num text-[#111111] dark:text-white">
                  {formatMoney(cartSubtotalUsd)}
                </dd>
              </div>
            </dl>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full h-12 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#94EB00] active:scale-[0.99] transition-all cursor-pointer"
              >
                <span>{t.cart.proceedToCheckout}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/catalog"
                className="w-full h-11 rounded-xl border border-[#E8E8E8] dark:border-[#242426] text-sm font-medium text-[#111111] dark:text-white inline-flex items-center justify-center hover:bg-[#F7F8F6] dark:hover:bg-[#1C1C1E] transition-colors"
              >
                {t.cart.continueShopping}
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Saved For Later */}
      {resolvedSaved.length > 0 && (
        <section className="space-y-4 pt-6 border-t border-[#E8E8E8] dark:border-[#242426]">
          <h2 className="text-lg sm:text-xl font-bold text-[#111111] dark:text-white">
            {t.cart.savedForLaterTitle} ({resolvedSaved.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {resolvedSaved.map(({item, product, variant, unitPriceUsd}) => (
              <div
                key={`saved-${item.productId}-${item.variantId}`}
                className="rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-4 flex items-center gap-3.5"
              >
                <div className="w-20 aspect-[4/3] rounded-xl overflow-hidden shrink-0">
                  <ProductVisual
                    visualType={product.visualType}
                    colorHex={variant?.colorHex}
                    alt={product.name[language]}
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <Link
                    to={`/product/${product.slug}`}
                    className="text-sm font-semibold text-[#111111] dark:text-white truncate block hover:underline"
                  >
                    {product.name[language]}
                  </Link>
                  <p className="text-sm font-bold font-mono-num text-[#111111] dark:text-white">
                    {formatMoney(unitPriceUsd)}
                  </p>
                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => moveSavedToCart(item.productId, item.variantId)}
                      className="text-xs font-semibold text-[#4D8800] dark:text-[#A3FF00] hover:underline cursor-pointer"
                    >
                      {t.cart.moveToCart}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSavedItem(item.productId, item.variantId)}
                      className="text-xs text-[#777777] hover:text-red-500 cursor-pointer"
                    >
                      {t.cart.remove}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
