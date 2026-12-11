import {Heart} from 'lucide-react';
import React, {useMemo} from 'react';
import {Link} from 'react-router-dom';
import {ProductCard} from '../../components/products/ProductCard';
import {useSettings} from '../../contexts/SettingsContext';
import {useStore} from '../../contexts/StoreContext';
import {catalogService} from '../../services/catalogService';

export const FavoritesPage: React.FC = () => {
  const {t} = useSettings();
  const {favorites} = useStore();

  const favoriteProducts = useMemo(() => {
    return favorites
      .map((id) => catalogService.getProductById(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [favorites]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] dark:text-white">
          {t.nav.favorites}
        </h1>
        <span className="text-sm font-mono-num text-[#777777]">
          {favoriteProducts.length} {t.home.productsCount}
        </span>
      </div>

      {favoriteProducts.length === 0 ? (
        <div className="rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] py-16 px-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#F7F8F6] dark:bg-[#1C1C1E] mx-auto flex items-center justify-center text-[#777777]">
            <Heart className="w-6 h-6" />
          </div>
          <p className="text-base font-semibold text-[#111111] dark:text-white">
            {t.account.favoritesEmpty}
          </p>
          <Link
            to="/catalog"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold"
          >
            {t.cart.continueShopping}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {favoriteProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
