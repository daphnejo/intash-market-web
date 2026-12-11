import {
  ArrowRight,
  Check,
  CreditCard,
  Headphones,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import React, {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {CategoryIcon} from '../../components/common/CategoryIcon';
import {ProductCard} from '../../components/products/ProductCard';
import {ProductVisual} from '../../components/products/ProductVisual';
import {useSettings} from '../../contexts/SettingsContext';
import {useStore} from '../../contexts/StoreContext';
import {FEATURED_HERO_PRODUCT} from '../../data/products';
import {catalogService} from '../../services/catalogService';
import {ProductTag} from '../../types';

export const HomePage: React.FC = () => {
  const {language, t, formatMoney, showToast} = useSettings();
  const {recentlyViewed} = useStore();
  const [activeTab, setActiveTab] = useState<'popular' | 'new' | 'bestseller' | 'recommended'>(
    'popular',
  );
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const categories = catalogService.getCategories();
  const allProducts = catalogService.getAllProducts();

  const tabbedProducts = useMemo(() => {
    return allProducts.filter((p) => p.tags.includes(activeTab as ProductTag)).slice(0, 8);
  }, [activeTab, allProducts]);

  const specialOffers = useMemo(() => {
    return allProducts.filter((p) => p.tags.includes('offer')).slice(0, 4);
  }, [allProducts]);

  const recentProducts = useMemo(() => {
    return recentlyViewed
      .map((id) => catalogService.getProductById(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 4);
  }, [recentlyViewed]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      showToast(t.home.newsletterInvalid, 'error');
      return;
    }
    setSubscribed(true);
    setEmail('');
    showToast(t.home.newsletterSuccess, 'success');
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 space-y-12 lg:space-y-16">
      {/* 1. Hero / Main Editorial Campaign */}
      <section className="rounded-3xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-14 flex flex-col justify-center gap-5">
            <p className="text-xs font-semibold tracking-wider text-[#777777] dark:text-[#9A9A9E]">
              {t.hero.kicker}
            </p>
            <h1
              className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight leading-[1.12] text-[#111111] dark:text-white max-w-2xl"
              style={{textWrap: 'balance'}}
            >
              {t.hero.title}
            </h1>
            <p className="text-base sm:text-lg text-[#555555] dark:text-[#A1A1AA] max-w-xl leading-relaxed">
              {t.hero.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/catalog"
                className="min-h-[46px] px-6 py-3 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#94EB00] active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/catalog?sort=popular"
                className="min-h-[46px] px-5 py-3 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] text-sm font-medium text-[#111111] dark:text-white hover:bg-[#F7F8F6] dark:hover:bg-[#1C1C1E] transition-colors whitespace-nowrap"
              >
                {t.hero.secondaryCta}
              </Link>
            </div>
          </div>

          <Link
            to={`/product/${FEATURED_HERO_PRODUCT.slug}`}
            className="lg:col-span-5 relative min-h-[260px] sm:min-h-[320px] lg:min-h-[420px] bg-[#F0F1EE] dark:bg-[#19191C] flex flex-col justify-between group overflow-hidden border-t lg:border-t-0 lg:border-l border-[#E8E8E8] dark:border-[#242426]"
          >
            <div className="flex-1 flex items-center justify-center p-6">
              <ProductVisual
                visualType={FEATURED_HERO_PRODUCT.visualType}
                colorHex={FEATURED_HERO_PRODUCT.variants[0]?.colorHex}
                alt={FEATURED_HERO_PRODUCT.name[language]}
                className="transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="px-6 py-4 bg-white/85 dark:bg-[#141414]/90 backdrop-blur-xs border-t border-[#E8E8E8] dark:border-[#242426] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#777777] dark:text-[#9A9A9E]">
                  {t.hero.featuredCaption}
                </p>
                <p className="text-sm font-semibold text-[#111111] dark:text-white truncate">
                  {FEATURED_HERO_PRODUCT.name[language]}
                </p>
              </div>
              <span className="text-sm font-bold font-mono-num text-[#111111] dark:text-[#A3FF00] shrink-0">
                {formatMoney(FEATURED_HERO_PRODUCT.priceUsd)}
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 2. Main Categories */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111111] dark:text-white">
              {t.home.categoriesTitle}
            </h2>
            <p className="mt-1 text-sm text-[#777777] dark:text-[#9A9A9E]">
              {t.home.categoriesSubtitle}
            </p>
          </div>
          <Link
            to="/categories"
            className="text-sm font-semibold text-[#111111] dark:text-[#A3FF00] hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-1"
          >
            <span>{t.home.viewAll}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
          {categories.map((cat) => {
            const count = catalogService.getCategoryProductCount(cat.id);
            return (
              <Link
                key={cat.id}
                to={`/catalog?category=${cat.id}`}
                className="group p-4 rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] hover:border-[#A3FF00] dark:hover:border-[#A3FF00] transition-all duration-150 flex flex-col justify-between gap-4"
              >
                <span className="w-10 h-10 rounded-xl bg-[#F7F8F6] dark:bg-[#1F1F23] flex items-center justify-center text-[#111111] dark:text-white group-hover:bg-[#A3FF00] group-hover:text-[#111111] transition-colors">
                  <CategoryIcon iconKey={cat.iconKey} className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#111111] dark:text-white truncate">
                    {cat.name[language]}
                  </h3>
                  <p className="text-xs font-mono-num text-[#777777] dark:text-[#9A9A9E] mt-0.5">
                    {count} {t.home.productsCount}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3, 4, 5, 7. Curated Showcase (Popular / New Arrivals / Best Sellers / Recommended) */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111111] dark:text-white">
            {t.home.curatedTitle}
          </h2>

          <div
            role="tablist"
            aria-label={t.home.curatedTitle}
            className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#141414] border border-[#E8E8E8] dark:border-[#242426] overflow-x-auto no-scrollbar"
          >
            {(['popular', 'new', 'bestseller', 'recommended'] as const).map((tabKey) => (
              <button
                key={tabKey}
                type="button"
                role="tab"
                aria-selected={activeTab === tabKey}
                onClick={() => setActiveTab(tabKey)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tabKey
                    ? 'bg-[#A3FF00] text-[#111111] font-semibold'
                    : 'text-[#777777] dark:text-[#9A9A9E] hover:text-[#111111] dark:hover:text-white'
                }`}
              >
                {t.home.tabs[tabKey]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {tabbedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. Special Offers */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111111] dark:text-white">
              {t.home.specialOffersTitle}
            </h2>
            <p className="mt-1 text-sm text-[#777777] dark:text-[#9A9A9E]">
              {t.home.specialOffersSubtitle}
            </p>
          </div>
          <Link
            to="/catalog"
            className="text-sm font-semibold text-[#111111] dark:text-[#A3FF00] hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-1"
          >
            <span>{t.home.exploreOffers}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
          {specialOffers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 8. Recently Viewed Products */}
      {recentProducts.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111111] dark:text-white">
              {t.home.recentlyViewedTitle}
            </h2>
            <Link
              to="/catalog"
              className="text-sm font-semibold text-[#777777] hover:text-[#111111] dark:hover:text-white whitespace-nowrap shrink-0"
            >
              {t.home.viewAll}
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
            {recentProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 9. Brand Advantages */}
      <section className="rounded-3xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-6 sm:p-8 lg:p-10">
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#111111] dark:text-white mb-6">
          {t.home.advantagesTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {[
            {
              icon: Truck,
              title: t.home.advantages.deliveryTitle,
              desc: t.home.advantages.deliveryDesc,
            },
            {
              icon: ShieldCheck,
              title: t.home.advantages.qualityTitle,
              desc: t.home.advantages.qualityDesc,
            },
            {
              icon: CreditCard,
              title: t.home.advantages.paymentTitle,
              desc: t.home.advantages.paymentDesc,
            },
            {
              icon: Headphones,
              title: t.home.advantages.supportTitle,
              desc: t.home.advantages.supportDesc,
            },
          ].map((adv) => {
            const Icon = adv.icon;
            return (
              <div key={adv.title} className="space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#F7F8F6] dark:bg-[#1C1C1E] flex items-center justify-center text-[#111111] dark:text-[#A3FF00]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-semibold text-[#111111] dark:text-white">
                  {adv.title}
                </h3>
                <p className="text-sm text-[#777777] dark:text-[#9A9A9E] leading-relaxed">
                  {adv.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. Newsletter / Promotional Subscription */}
      <section className="rounded-3xl bg-[#111111] dark:bg-[#141414] border border-[#242426] p-6 sm:p-10 lg:p-12 text-white">
        <div className="max-w-2xl space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            {t.home.newsletterTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#A1A1AA]">{t.home.newsletterSubtitle}</p>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 rounded-xl bg-[#A3FF00] px-4 py-2.5 text-sm font-semibold text-[#111111]">
              <Check className="w-4 h-4" />
              <span>{t.home.newsletterSuccess}</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="flex flex-col sm:flex-row gap-3 pt-1 max-w-lg"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.home.newsletterPlaceholder}
                className="flex-1 h-12 px-4 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/50 focus:outline-none focus:border-[#A3FF00]"
              />
              <button
                type="submit"
                className="h-12 px-6 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold hover:bg-[#94EB00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.home.newsletterCta}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
