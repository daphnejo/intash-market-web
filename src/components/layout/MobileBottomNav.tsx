import {Heart, Home, LayoutGrid, ShoppingBag, User} from 'lucide-react';
import React from 'react';
import {Link, useLocation} from 'react-router-dom';
import {useSettings} from '../../contexts/SettingsContext';
import {useStore} from '../../contexts/StoreContext';

export const MobileBottomNav: React.FC = () => {
  const {pathname} = useLocation();
  const {t} = useSettings();
  const {cartCount, favoriteCount} = useStore();

  const tabs = [
    {to: '/', label: t.nav.home, icon: Home, match: (p: string) => p === '/'},
    {
      to: '/categories',
      label: t.nav.categories,
      icon: LayoutGrid,
      match: (p: string) => p === '/categories' || p.startsWith('/catalog'),
    },
    {
      to: '/favorites',
      label: t.nav.favorites,
      icon: Heart,
      badge: favoriteCount,
      match: (p: string) => p === '/favorites',
    },
    {
      to: '/cart',
      label: t.nav.cart,
      icon: ShoppingBag,
      badge: cartCount,
      match: (p: string) => p === '/cart' || p === '/checkout',
    },
    {
      to: '/account',
      label: t.nav.profile,
      icon: User,
      match: (p: string) => p.startsWith('/account') || p.startsWith('/orders'),
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#E8E8E8] dark:border-[#242426] bg-white/95 dark:bg-[#0A0A0A]/95 backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-5 h-16">
        {tabs.map((tab) => {
          const active = tab.match(pathname);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] active:scale-95 transition-transform ${
                active
                  ? 'text-[#111111] dark:text-[#A3FF00]'
                  : 'text-[#777777] dark:text-[#8E8E93]'
              }`}
            >
              <span className="relative">
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#A3FF00] text-[#111111] text-[9px] font-mono-num font-bold flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
              </span>
              <span className="text-[10px] font-medium leading-none truncate max-w-[68px]">
                {tab.label}
              </span>
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-[#A3FF00]"
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
