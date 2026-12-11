/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {lazy, Suspense} from 'react';
import {BrowserRouter, Navigate, Route, Routes} from 'react-router-dom';
import {Layout} from './components/layout/Layout';
import {SettingsProvider} from './contexts/SettingsContext';
import {StoreProvider} from './contexts/StoreContext';
import {HomePage} from './pages/home/HomePage';

const CategoriesPage = lazy(() =>
  import('./pages/catalog/CategoriesPage').then((m) => ({default: m.CategoriesPage})),
);
const CatalogPage = lazy(() =>
  import('./pages/catalog/CatalogPage').then((m) => ({default: m.CatalogPage})),
);
const ProductDetailPage = lazy(() =>
  import('./pages/product/ProductDetailPage').then((m) => ({default: m.ProductDetailPage})),
);
const FavoritesPage = lazy(() =>
  import('./pages/account/FavoritesPage').then((m) => ({default: m.FavoritesPage})),
);
const CartPage = lazy(() =>
  import('./pages/cart/CartPage').then((m) => ({default: m.CartPage})),
);
const CheckoutPage = lazy(() =>
  import('./pages/checkout/CheckoutPage').then((m) => ({default: m.CheckoutPage})),
);
const AccountPage = lazy(() =>
  import('./pages/account/AccountPage').then((m) => ({default: m.AccountPage})),
);
const OrdersPage = lazy(() =>
  import('./pages/orders/OrdersPage').then((m) => ({default: m.OrdersPage})),
);

function RouteSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="h-8 w-56 rounded-xl bg-[#E8E8E8]/80 dark:bg-[#1C1C1E] animate-pulse" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
        {Array.from({length: 4}).map((_, idx) => (
          <div
            key={idx}
            className="h-72 rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <StoreProvider>
        <BrowserRouter>
          <Layout>
            <Suspense fallback={<RouteSkeleton />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/catalog" element={<CatalogPage />} />
                <Route path="/product/:slug" element={<ProductDetailPage />} />
                <Route path="/favorites" element={<FavoritesPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </Layout>
        </BrowserRouter>
      </StoreProvider>
    </SettingsProvider>
  );
}
