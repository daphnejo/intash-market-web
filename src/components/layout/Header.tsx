import {
  ChevronDown,
  Heart,
  LayoutGrid,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  User,
} from 'lucide-react';
import React, {useEffect, useRef, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {useSettings} from '../../contexts/SettingsContext';
import {useStore} from '../../contexts/StoreContext';
import {catalogService} from '../../services/catalogService';
import {Language} from '../../types';
import {BrandAppIcon, BrandWordmark} from '../common/BrandLogo';
import {CategoryIcon} from '../common/CategoryIcon';
import {PWAInstallButton} from '../common/PWAWidgets';
import {SearchOverlay} from '../navigation/SearchOverlay';

export const Header: React.FC = () => {
  const {theme, toggleTheme, language, setLanguage, currency, setCurrency, t} = useSettings();
  const {cartCount, favoriteCount, currentUser} = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [catsOpen, setCatsOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const catsRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const categories = catalogService.getCategories();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (catsRef.current && !catsRef.current.contains(e.target as Node)) {
        setCatsOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E8E8E8] dark:border-[#242426] bg-white/95 dark:bg-[#0A0A0A]/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-2.5 sm:px-6 lg:px-8 h-[54px] md:h-[68px] flex items-center justify-between gap-2 sm:gap-3 md:gap-6">
          {/* Left: Brand + Desktop Category Trigger */}
          <div className="flex items-center gap-2 sm:gap-4 lg:gap-6 shrink-0">
            <Link
              to="/"
              className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-[#A3FF00] rounded-lg"
              aria-label="INT MARKET"
            >
              <span className="md:hidden inline-flex items-center gap-2">
                <BrandAppIcon size={32} className="rounded-[8px]" />
                <span className="hidden min-[400px]:inline font-display font-bold text-sm tracking-tight text-[#111111] dark:text-white">
                  INT MARKET
                </span>
              </span>
              <span className="hidden md:inline-flex">
                <BrandWordmark showIcon={true} />
              </span>
            </Link>

            {/* Desktop Categories Dropdown */}
            <div ref={catsRef} className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => setCatsOpen((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  catsOpen
                    ? 'bg-[#A3FF00] text-[#111111]'
                    : 'bg-[#F7F8F6] dark:bg-[#141414] text-[#111111] dark:text-white hover:bg-[#EFF1ED] dark:hover:bg-[#1C1C1E]'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
                <span>{t.nav.categories}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${catsOpen ? 'rotate-180' : ''}`} />
              </button>

              {catsOpen && (
                <div className="absolute left-0 top-full mt-2 w-[540px] rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-4 shadow-xl grid grid-cols-2 gap-1.5">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCatsOpen(false);
                        navigate(`/catalog?category=${cat.id}`);
                      }}
                      className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left hover:bg-[#F7F8F6] dark:hover:bg-[#1C1C1E] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-lg bg-[#F7F8F6] dark:bg-[#1F1F23] flex items-center justify-center text-[#111111] dark:text-white shrink-0">
                          <CategoryIcon iconKey={cat.iconKey} className="w-4 h-4" />
                        </span>
                        <span className="text-sm font-medium text-[#111111] dark:text-white truncate">
                          {cat.name[language]}
                        </span>
                      </span>
                      <span className="text-xs font-mono-num text-[#777777]">
                        {catalogService.getCategoryProductCount(cat.id)}
                      </span>
                    </button>
                  ))}
                  <div className="col-span-2 pt-2 mt-1 border-t border-[#E8E8E8] dark:border-[#242426]">
                    <Link
                      to="/catalog"
                      onClick={() => setCatsOpen(false)}
                      className="block text-center py-2 rounded-xl text-xs font-semibold text-[#111111] dark:text-[#A3FF00] hover:bg-[#F7F8F6] dark:hover:bg-[#1C1C1E]"
                    >
                      {t.catalog.allProducts}
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/catalog"
              className="hidden md:inline-block lg:hidden xl:inline-block text-sm font-medium text-[#555555] dark:text-[#B5B5B8] hover:text-[#111111] dark:hover:text-white whitespace-nowrap shrink-0"
            >
              {t.nav.catalog}
            </Link>
          </div>

          {/* Center: Search Trigger Bar */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex-1 max-w-md lg:max-w-lg h-9 md:h-10 px-2.5 sm:px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#242426] bg-[#F7F8F6] dark:bg-[#141414] flex items-center gap-1.5 sm:gap-2.5 text-left text-xs md:text-sm text-[#777777] dark:text-[#9A9A9E] hover:border-[#CCCCCC] dark:hover:border-[#3A3A3E] transition-colors min-w-0 cursor-pointer"
          >
            <Search className="w-4 h-4 shrink-0 text-[#777777]" />
            <span className="truncate hidden sm:inline">{t.header.searchPlaceholder}</span>
            <span className="truncate sm:hidden">{t.header.searchShort}</span>
          </button>

          {/* Right: Utilities & Actions */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Currency Switch */}
            <button
              type="button"
              onClick={() => setCurrency(currency === 'UZS' ? 'USD' : 'UZS')}
              className="h-9 px-2 sm:px-2.5 rounded-lg border border-[#E8E8E8] dark:border-[#242426] text-xs font-mono-num font-semibold text-[#111111] dark:text-white hover:border-[#A3FF00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Currency"
            >
              {currency}
            </button>

            {/* Language Selector */}
            <div ref={langRef} className="relative">
              <button
                type="button"
                onClick={() => setLangOpen((p) => !p)}
                className="h-9 px-2 sm:px-2.5 rounded-lg border border-[#E8E8E8] dark:border-[#242426] text-xs font-semibold uppercase text-[#111111] dark:text-white hover:border-[#A3FF00] inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-label="Language"
              >
                <span>{language}</span>
                <ChevronDown className="w-3 h-3 text-[#777777]" />
              </button>
              {langOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-32 rounded-xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-1 shadow-lg z-50">
                  {([
                    {code: 'uz', label: "O'zbekcha"},
                    {code: 'ru', label: 'Русский'},
                    {code: 'en', label: 'English'},
                  ] as Array<{code: Language; label: string}>).map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        setLanguage(item.code);
                        setLangOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        language === item.code
                          ? 'bg-[#A3FF00] text-[#111111] font-semibold'
                          : 'text-[#111111] dark:text-white hover:bg-[#F7F8F6] dark:hover:bg-[#1C1C1E]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? t.header.darkMode : t.header.lightMode}
              className="w-9 h-9 rounded-lg border border-[#E8E8E8] dark:border-[#242426] flex items-center justify-center text-[#111111] dark:text-white hover:border-[#A3FF00] transition-colors shrink-0 cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* Desktop PWA Install Button */}
            <div className="hidden xl:block">
              <PWAInstallButton compact />
            </div>

            {/* Desktop Favorites */}
            <Link
              to="/favorites"
              aria-label={t.nav.favorites}
              className="hidden md:flex relative w-10 h-10 rounded-xl items-center justify-center text-[#111111] dark:text-white hover:bg-[#F7F8F6] dark:hover:bg-[#141414] transition-colors"
            >
              <Heart className="w-5 h-5" />
              {favoriteCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#111111] dark:bg-[#A3FF00] text-white dark:text-[#0A0A0A] text-[10px] font-mono-num font-bold flex items-center justify-center">
                  {favoriteCount}
                </span>
              )}
            </Link>

            {/* Desktop Cart */}
            <Link
              to="/cart"
              aria-label={t.nav.cart}
              className="hidden md:flex relative w-10 h-10 rounded-xl items-center justify-center text-[#111111] dark:text-white hover:bg-[#F7F8F6] dark:hover:bg-[#141414] transition-colors"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#A3FF00] text-[#111111] text-[10px] font-mono-num font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Desktop Account */}
            <Link
              to="/account"
              aria-label={t.nav.profile}
              className="hidden md:inline-flex items-center gap-2 h-10 px-3 rounded-xl border border-[#E8E8E8] dark:border-[#242426] text-xs font-semibold text-[#111111] dark:text-white hover:border-[#A3FF00] transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-4 h-4" />
              <span className="hidden lg:inline max-w-[110px] truncate">
                {currentUser ? currentUser.fullName.split(' ')[0] : t.header.signIn}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};
