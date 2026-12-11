import {
  Clock,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import React, {useEffect, useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {ProductCard} from '../../components/products/ProductCard';
import {useSettings} from '../../contexts/SettingsContext';
import {useStore} from '../../contexts/StoreContext';
import {UZBEKISTAN_REGIONS} from '../../data/regions';
import {catalogService} from '../../services/catalogService';

type AuthMode = 'signin' | 'signup' | 'forgot';
type AccountTab = 'overview' | 'profile' | 'addresses' | 'orders' | 'favorites' | 'recent';

export const AccountPage: React.FC = () => {
  const {language, t, formatMoney} = useSettings();
  const {
    currentUser,
    orders,
    favorites,
    recentlyViewed,
    signInDemo,
    quickDemoSignIn,
    signUpDemo,
    signOutDemo,
    updateProfile,
    addAddress,
    removeAddress,
  } = useStore();

  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [activeTab, setActiveTab] = useState<AccountTab>('overview');

  // Auth form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [authError, setAuthError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  // Profile edit states
  const [editName, setEditName] = useState(currentUser?.fullName || '');
  const [editPhone, setEditPhone] = useState(currentUser?.phone || '');
  const [editEmail, setEditEmail] = useState(currentUser?.email || '');

  useEffect(() => {
    setEditName(currentUser?.fullName || '');
    setEditPhone(currentUser?.phone || '');
    setEditEmail(currentUser?.email || '');
  }, [currentUser]);

  // New address states
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrRegionId, setAddrRegionId] = useState(UZBEKISTAN_REGIONS[0].id);
  const [addrDistrictIdx, setAddrDistrictIdx] = useState(0);
  const [addrStreet, setAddrStreet] = useState('');

  const favoriteProducts = useMemo(
    () =>
      favorites
        .map((id) => catalogService.getProductById(id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [favorites],
  );

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => catalogService.getProductById(id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [recentlyViewed],
  );

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (authMode === 'forgot') {
      if (!email.includes('@')) {
        setAuthError(t.account.authErrorEmail);
        return;
      }
      setResetSent(true);
      return;
    }

    if (authMode === 'signin') {
      if (!email.trim() || !password.trim()) {
        setAuthError(t.account.authErrorRequired);
        return;
      }
      const res = signInDemo(email, password);
      if (!res.ok && res.error) setAuthError(res.error);
      return;
    }

    if (!fullName.trim() || !email.includes('@') || !password.trim()) {
      setAuthError(t.account.authErrorRequired);
      return;
    }
    signUpDemo({fullName, email, phone, password});
  };

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-md px-4 py-10 sm:py-16 space-y-5">
        <div className="rounded-xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] px-4 py-3 text-xs text-[#777777] dark:text-[#9A9A9E]">
          {t.account.demoBanner}
        </div>

        <div className="rounded-3xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-6 sm:p-8 space-y-6">
          <h1 className="text-2xl font-bold text-[#111111] dark:text-white">
            {authMode === 'signin'
              ? t.account.signIn
              : authMode === 'signup'
                ? t.account.signUp
                : t.account.forgotPassword}
          </h1>

          {authError && (
            <div className="rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300">
              {authError}
            </div>
          )}

          {authMode === 'forgot' && resetSent ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#F7F8F6] dark:bg-[#1C1C1E] p-4 space-y-1">
                <p className="text-sm font-semibold text-[#111111] dark:text-white">
                  {t.account.resetSentTitle}
                </p>
                <p className="text-xs text-[#777777]">{t.account.resetSentDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setResetSent(false);
                  setAuthMode('signin');
                }}
                className="w-full h-11 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold cursor-pointer"
              >
                {t.account.backToSignIn}
              </button>
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'signup' && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#555555] dark:text-[#A1A1AA]">
                      {t.account.fullNameLabel}
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#A3FF00]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#555555] dark:text-[#A1A1AA]">
                      {t.account.phoneLabel}
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm font-mono-num text-[#111111] dark:text-white focus:outline-none focus:border-[#A3FF00]"
                    />
                  </div>
                </>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#555555] dark:text-[#A1A1AA]">
                  {t.account.emailLabel}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="demo@intmarket.uz"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#A3FF00]"
                />
              </div>

              {authMode !== 'forgot' && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#555555] dark:text-[#A1A1AA]">
                      {t.account.passwordLabel}
                    </label>
                    {authMode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setAuthError('');
                          setAuthMode('forgot');
                        }}
                        className="text-xs text-[#777777] hover:text-[#111111] dark:hover:text-white cursor-pointer"
                      >
                        {t.account.forgotLink}
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#A3FF00]"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold hover:bg-[#94EB00] cursor-pointer"
              >
                {authMode === 'signin'
                  ? t.account.signIn
                  : authMode === 'signup'
                    ? t.account.signUp
                    : t.account.sendResetBtn}
              </button>
            </form>
          )}

          {authMode === 'signin' && (
            <button
              type="button"
              onClick={() => quickDemoSignIn()}
              className="w-full h-11 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] text-xs font-semibold text-[#111111] dark:text-white hover:border-[#A3FF00] transition-colors cursor-pointer"
            >
              {t.account.demoQuickFill} (demo@intmarket.uz)
            </button>
          )}

          <div className="pt-2 border-t border-[#E8E8E8] dark:border-[#242426] text-center text-xs text-[#777777]">
            {authMode === 'signin' ? (
              <button
                type="button"
                onClick={() => {
                  setAuthError('');
                  setAuthMode('signup');
                }}
                className="hover:text-[#111111] dark:hover:text-white cursor-pointer"
              >
                {t.account.noAccount}{' '}
                <span className="font-semibold text-[#111111] dark:text-[#A3FF00]">
                  {t.account.signUp}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthError('');
                  setAuthMode('signin');
                }}
                className="hover:text-[#111111] dark:hover:text-white cursor-pointer"
              >
                {t.account.hasAccount}{' '}
                <span className="font-semibold text-[#111111] dark:text-[#A3FF00]">
                  {t.account.signIn}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const selectedAddrRegion =
    UZBEKISTAN_REGIONS.find((r) => r.id === addrRegionId) || UZBEKISTAN_REGIONS[0];

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLabel.trim() || !addrStreet.trim()) return;
    const districtObj =
      selectedAddrRegion.districts[addrDistrictIdx] || selectedAddrRegion.districts[0];
    addAddress({
      label: addrLabel.trim(),
      region: selectedAddrRegion.name[language],
      district: districtObj[language],
      streetAddress: addrStreet.trim(),
    });
    setAddrLabel('');
    setAddrStreet('');
    setShowAddAddress(false);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#777777] dark:text-[#9A9A9E]">{t.account.demoBanner}</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] dark:text-white">
            {t.account.welcomeBack}, {currentUser.fullName}
          </h1>
        </div>
        <button
          type="button"
          onClick={signOutDemo}
          className="h-10 px-4 rounded-xl border border-[#E8E8E8] dark:border-[#242426] text-xs font-semibold inline-flex items-center gap-2 text-[#111111] dark:text-white hover:border-red-400 self-start sm:self-auto cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.account.signOut}</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {(
          [
            {id: 'overview', label: t.account.tabs.overview, icon: UserIcon},
            {id: 'profile', label: t.account.tabs.profile, icon: UserIcon},
            {id: 'addresses', label: t.account.tabs.addresses, icon: MapPin},
            {id: 'orders', label: t.account.tabs.orders, icon: Package},
            {id: 'favorites', label: t.account.tabs.favorites, icon: Heart},
            {id: 'recent', label: t.account.tabs.recent, icon: Clock},
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (tab.id === 'profile') {
                  setEditName(currentUser.fullName);
                  setEditPhone(currentUser.phone);
                  setEditEmail(currentUser.email);
                }
                setActiveTab(tab.id);
              }}
              className={`h-10 px-4 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#A3FF00] text-[#111111] font-semibold'
                  : 'bg-white dark:bg-[#141414] border border-[#E8E8E8] dark:border-[#242426] text-[#111111] dark:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-5 space-y-2">
            <p className="text-xs text-[#777777]">{t.account.tabs.profile}</p>
            <p className="text-base font-bold text-[#111111] dark:text-white">
              {currentUser.fullName}
            </p>
            <p className="text-sm text-[#777777] font-mono-num">{currentUser.phone}</p>
            <p className="text-xs text-[#777777]">{currentUser.email}</p>
          </div>
          <div className="rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-5 space-y-2">
            <p className="text-xs text-[#777777]">{t.account.tabs.orders}</p>
            <p className="text-2xl font-bold font-mono-num text-[#111111] dark:text-white">
              {orders.length}
            </p>
            <Link
              to="/orders"
              className="text-xs font-semibold text-[#4D8800] dark:text-[#A3FF00] hover:underline inline-block"
            >
              {t.orders.viewDetails}
            </Link>
          </div>
          <div className="rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-5 space-y-2">
            <p className="text-xs text-[#777777]">{t.account.tabs.favorites}</p>
            <p className="text-2xl font-bold font-mono-num text-[#111111] dark:text-white">
              {favoriteProducts.length}
            </p>
            <Link
              to="/favorites"
              className="text-xs font-semibold text-[#4D8800] dark:text-[#A3FF00] hover:underline inline-block"
            >
              {t.home.viewAll}
            </Link>
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateProfile({fullName: editName, phone: editPhone, email: editEmail});
          }}
          className="max-w-xl rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-6 space-y-4"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#555555] dark:text-[#A1A1AA]">
              {t.account.fullNameLabel}
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#555555] dark:text-[#A1A1AA]">
              {t.account.phoneLabel}
            </label>
            <input
              type="tel"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm font-mono-num"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#555555] dark:text-[#A1A1AA]">
              {t.account.emailLabel}
            </label>
            <input
              type="email"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm"
            />
          </div>
          <button
            type="submit"
            className="h-11 px-6 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold cursor-pointer"
          >
            {t.account.saveChanges}
          </button>
        </form>
      )}

      {activeTab === 'addresses' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-[#111111] dark:text-white">
              {t.account.tabs.addresses}
            </h2>
            <button
              type="button"
              onClick={() => setShowAddAddress((p) => !p)}
              className="h-10 px-4 rounded-xl bg-[#A3FF00] text-[#111111] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.account.addAddress}</span>
            </button>
          </div>

          {showAddAddress && (
            <form
              onSubmit={handleSaveAddress}
              className="rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <input
                type="text"
                placeholder={t.account.addressLabel}
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                className="h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm"
              />
              <select
                value={addrRegionId}
                onChange={(e) => {
                  setAddrRegionId(e.target.value);
                  setAddrDistrictIdx(0);
                }}
                className="h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm"
              >
                {UZBEKISTAN_REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name[language]}
                  </option>
                ))}
              </select>
              <select
                value={addrDistrictIdx}
                onChange={(e) => setAddrDistrictIdx(Number(e.target.value))}
                className="h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm"
              >
                {selectedAddrRegion.districts.map((d, i) => (
                  <option key={i} value={i}>
                    {d[language]}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder={t.checkout.streetAddress}
                value={addrStreet}
                onChange={(e) => setAddrStreet(e.target.value)}
                className="h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm"
              />
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="h-11 px-6 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold cursor-pointer"
                >
                  {t.account.saveChanges}
                </button>
              </div>
            </form>
          )}

          {currentUser.addresses.length === 0 ? (
            <p className="text-sm text-[#777777]">{t.account.noAddresses}</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentUser.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-[#111111] dark:text-white">
                      {addr.label}
                    </p>
                    <p className="text-sm text-[#555555] dark:text-[#A1A1AA]">
                      {addr.region}, {addr.district}
                    </p>
                    <p className="text-xs text-[#777777]">{addr.streetAddress}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAddress(addr.id)}
                    aria-label={t.account.deleteAddress}
                    className="p-2 rounded-lg text-[#777777] hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.slice(0, 5).map((ord) => (
            <div
              key={ord.id}
              className="rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
            >
              <div>
                <p className="text-sm font-bold font-mono-num text-[#111111] dark:text-white">
                  {ord.orderNumber}
                </p>
                <p className="text-xs text-[#777777] mt-0.5">
                  {t.orders.statuses[ord.status]} · {ord.items.length} {t.orders.itemsCount}
                </p>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-4">
                <span className="text-sm font-bold font-mono-num">
                  {formatMoney(ord.totalUsd)}
                </span>
                <Link
                  to="/orders"
                  className="text-xs font-semibold text-[#4D8800] dark:text-[#A3FF00] hover:underline whitespace-nowrap"
                >
                  {t.orders.viewDetails}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'favorites' && (
        <div>
          {favoriteProducts.length === 0 ? (
            <p className="text-sm text-[#777777]">{t.account.favoritesEmpty}</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
              {favoriteProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'recent' && (
        <div>
          {recentProducts.length === 0 ? (
            <p className="text-sm text-[#777777]">{t.account.recentEmpty}</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
              {recentProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
