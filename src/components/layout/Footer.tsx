import React from 'react';
import {Link} from 'react-router-dom';
import {useSettings} from '../../contexts/SettingsContext';
import {catalogService} from '../../services/catalogService';
import {BrandWordmark} from '../common/BrandLogo';
import {PWAInstallButton} from '../common/PWAWidgets';

export const Footer: React.FC = () => {
  const {language, setLanguage, currency, setCurrency, theme, toggleTheme, t} = useSettings();
  const topCategories = catalogService.getCategories().slice(0, 5);

  return (
    <footer className="border-t border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#0A0A0A] pb-20 md:pb-0">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-block">
              <BrandWordmark showIcon={true} />
            </Link>
            <p className="text-sm text-[#777777] dark:text-[#9A9A9E] max-w-sm leading-relaxed">
              {t.footer.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <PWAInstallButton />
              <button
                type="button"
                onClick={toggleTheme}
                className="px-3 py-1.5 rounded-lg border border-[#E8E8E8] dark:border-[#242426] text-xs font-medium text-[#111111] dark:text-white hover:border-[#A3FF00] transition-colors cursor-pointer"
              >
                {theme === 'light' ? t.header.darkMode : t.header.lightMode}
              </button>
              <button
                type="button"
                onClick={() => setCurrency(currency === 'UZS' ? 'USD' : 'UZS')}
                className="px-3 py-1.5 rounded-lg border border-[#E8E8E8] dark:border-[#242426] text-xs font-mono-num font-semibold text-[#111111] dark:text-white hover:border-[#A3FF00] transition-colors cursor-pointer"
              >
                {currency}
              </button>
              <div className="inline-flex rounded-lg border border-[#E8E8E8] dark:border-[#242426] overflow-hidden">
                {(['uz', 'ru', 'en'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLanguage(code)}
                    className={`px-2.5 py-1.5 text-xs font-semibold uppercase cursor-pointer ${
                      language === code
                        ? 'bg-[#A3FF00] text-[#111111]'
                        : 'text-[#777777] hover:text-[#111111] dark:hover:text-white'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Marketplace Links */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111111] dark:text-white">
              {t.footer.marketplaceCol}
            </h3>
            <ul className="space-y-2 text-sm text-[#777777] dark:text-[#9A9A9E]">
              <li>
                <Link to="/catalog" className="hover:text-[#111111] dark:hover:text-white">
                  {t.catalog.allProducts}
                </Link>
              </li>
              {topCategories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/catalog?category=${cat.id}`}
                    className="hover:text-[#111111] dark:hover:text-white"
                  >
                    {cat.name[language]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111111] dark:text-white">
              {t.footer.customerCol}
            </h3>
            <ul className="space-y-2 text-sm text-[#777777] dark:text-[#9A9A9E]">
              <li>
                <Link to="/orders" className="hover:text-[#111111] dark:hover:text-white">
                  {t.nav.orders}
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#111111] dark:hover:text-white">
                  {t.nav.cart}
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="hover:text-[#111111] dark:hover:text-white">
                  {t.nav.favorites}
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-[#111111] dark:hover:text-white">
                  {t.nav.profile}
                </Link>
              </li>
            </ul>
          </div>

          {/* Info */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#111111] dark:text-white">
              {t.footer.companyCol}
            </h3>
            <ul className="space-y-2 text-sm text-[#777777] dark:text-[#9A9A9E]">
              <li>
                <Link to="/catalog" className="hover:text-[#111111] dark:hover:text-white">
                  {t.footer.about}
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#111111] dark:hover:text-white">
                  {t.footer.deliveryInfo}
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-[#111111] dark:hover:text-white">
                  {t.footer.returns}
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-[#111111] dark:hover:text-white">
                  {t.footer.contact}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E8E8E8] dark:border-[#242426] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#777777] dark:text-[#8E8E93]">
          <p>{t.footer.copyright}</p>
          <p>{t.footer.demoNote}</p>
        </div>
      </div>
    </footer>
  );
};
