import {Check, CheckCircle2, CreditCard, MapPin, ShieldCheck, Truck} from 'lucide-react';
import React, {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {useSettings} from '../../contexts/SettingsContext';
import {DELIVERY_FEES_USD, useStore} from '../../contexts/StoreContext';
import {UZBEKISTAN_REGIONS} from '../../data/regions';
import {catalogService} from '../../services/catalogService';
import {DeliveryMethodId, Order, PaymentMethodId} from '../../types';

export const CheckoutPage: React.FC = () => {
  const {language, t, formatMoney} = useSettings();
  const {cart, cartSubtotalUsd, cartDiscountUsd, currentUser, placeDemoOrder} = useStore();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '+998 ');
  const [email, setEmail] = useState(currentUser?.email || '');

  const [regionId, setRegionId] = useState(UZBEKISTAN_REGIONS[0].id);
  const selectedRegion = useMemo(
    () => UZBEKISTAN_REGIONS.find((r) => r.id === regionId) || UZBEKISTAN_REGIONS[0],
    [regionId],
  );
  const [districtIndex, setDistrictIndex] = useState(0);
  const district = (selectedRegion.districts[districtIndex] || selectedRegion.districts[0])[language];
  const [streetAddress, setStreetAddress] = useState(
    currentUser?.addresses[0]?.streetAddress || '',
  );
  const [instructions, setInstructions] = useState(
    currentUser?.addresses[0]?.instructions || '',
  );

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethodId>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('payme');
  const [errorMsg, setErrorMsg] = useState('');

  const deliveryFeeUsd = DELIVERY_FEES_USD[deliveryMethod];
  const grandTotalUsd = cartSubtotalUsd + deliveryFeeUsd;

  if (cart.length === 0 && !confirmedOrder) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#111111] dark:text-white">
          {t.checkout.emptyCheckoutTitle}
        </h1>
        <p className="text-sm text-[#777777] dark:text-[#9A9A9E] max-w-md mx-auto">
          {t.checkout.emptyCheckoutDesc}
        </p>
        <Link
          to="/catalog"
          className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold"
        >
          {t.cart.continueShopping}
        </Link>
      </div>
    );
  }

  const stepsList = [
    {num: 1, label: t.checkout.steps.customer},
    {num: 2, label: t.checkout.steps.address},
    {num: 3, label: t.checkout.steps.delivery},
    {num: 4, label: t.checkout.steps.payment},
    {num: 5, label: t.checkout.steps.confirm},
  ] as const;

  const validateAndNext = () => {
    setErrorMsg('');
    if (step === 1) {
      if (!fullName.trim()) {
        setErrorMsg(t.checkout.validationRequired);
        return;
      }
      if (phone.replace(/\D/g, '').length < 9) {
        setErrorMsg(t.checkout.validationPhone);
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!streetAddress.trim()) {
        setErrorMsg(t.checkout.validationRequired);
        return;
      }
      setStep(3);
    } else if (step === 3) {
      setStep(4);
    }
  };

  const handleConfirmOrder = () => {
    const order = placeDemoOrder({
      customerInfo: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
      },
      shippingAddress: {
        region: selectedRegion.name[language],
        district: district || selectedRegion.districts[0][language],
        address: streetAddress.trim(),
        instructions: instructions.trim() || undefined,
      },
      deliveryMethod,
      paymentMethod,
    });
    setConfirmedOrder(order);
    setStep(5);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] dark:text-white">
          {t.checkout.title}
        </h1>
        <p className="text-xs text-[#777777] dark:text-[#9A9A9E]">{t.checkout.demoNotice}</p>
      </div>

      {/* 5-Step Progress Indicator */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
        {stepsList.map((s) => {
          const isCompleted = step > s.num || step === 5;
          const isCurrent = step === s.num;
          return (
            <div
              key={s.num}
              className={`rounded-xl border px-2 sm:px-3 py-2.5 flex items-center gap-2 transition-colors ${
                isCurrent
                  ? 'border-[#A3FF00] bg-white dark:bg-[#141414]'
                  : isCompleted
                    ? 'border-[#E8E8E8] dark:border-[#242426] bg-[#EFF1ED] dark:bg-[#1C1C1E]'
                    : 'border-[#E8E8E8] dark:border-[#242426] bg-white/60 dark:bg-[#141414]/50 opacity-60'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full text-xs font-mono-num font-bold flex items-center justify-center shrink-0 ${
                  isCurrent || isCompleted
                    ? 'bg-[#A3FF00] text-[#111111]'
                    : 'bg-[#E8E8E8] dark:bg-[#2A2A2D] text-[#777777]'
                }`}
              >
                {isCompleted && s.num < step ? <Check className="w-3.5 h-3.5" /> : s.num}
              </span>
              <span className="text-xs font-medium text-[#111111] dark:text-white truncate hidden sm:inline">
                {s.label}
              </span>
            </div>
          );
        })}
      </div>

      {step === 5 && confirmedOrder ? (
        <div className="max-w-2xl mx-auto rounded-3xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-6 sm:p-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#A3FF00] text-[#111111] mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-[#111111] dark:text-white">
              {t.checkout.confirmedTitle}
            </h2>
            <p className="text-sm text-[#777777] dark:text-[#9A9A9E]">
              {t.checkout.confirmedSubtitle}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-[#F7F8F6] dark:bg-[#1A1A1D] p-4 sm:p-5 space-y-3 text-left text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#777777]">{t.checkout.orderNumberLabel}</span>
              <span className="font-mono-num font-bold text-[#111111] dark:text-[#A3FF00] text-right">
                {confirmedOrder.orderNumber}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-[#777777] shrink-0">{t.orders.shippingTo}</span>
              <span className="font-medium text-right text-[#111111] dark:text-white break-words">
                {confirmedOrder.shippingAddress.region}, {confirmedOrder.shippingAddress.district}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#777777]">{t.checkout.total}</span>
              <span className="font-mono-num font-bold text-[#111111] dark:text-white text-right">
                {formatMoney(confirmedOrder.totalUsd)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link
              to="/orders"
              className="h-12 px-6 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold inline-flex items-center justify-center hover:bg-[#94EB00]"
            >
              {t.checkout.viewOrders}
            </Link>
            <Link
              to="/"
              className="h-12 px-6 rounded-xl border border-[#E8E8E8] dark:border-[#242426] text-sm font-medium text-[#111111] dark:text-white inline-flex items-center justify-center"
            >
              {t.checkout.backHome}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Active Step Form */}
          <div className="lg:col-span-8 rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-5 sm:p-8 space-y-6">
            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300"
              >
                {errorMsg}
              </div>
            )}

            {/* Step 1: Customer Information */}
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-[#111111] dark:text-white">
                  1. {t.checkout.steps.customer}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#555555] dark:text-[#A1A1AA]">
                      {t.checkout.fullName} *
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
                      {t.checkout.phone} *
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm font-mono-num text-[#111111] dark:text-white focus:outline-none focus:border-[#A3FF00]"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-semibold text-[#555555] dark:text-[#A1A1AA]">
                      {t.checkout.email}
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#A3FF00]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Delivery Address */}
            {step === 2 && (
              <div className="space-y-5">
                <h2 className="text-lg font-bold text-[#111111] dark:text-white">
                  2. {t.checkout.steps.address}
                </h2>

                {currentUser && currentUser.addresses.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#777777]">
                      {t.checkout.savedAddressesLabel}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {currentUser.addresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => {
                            const matchedRegion = UZBEKISTAN_REGIONS.find(
                              (r) =>
                                r.name.uz === addr.region ||
                                r.name.ru === addr.region ||
                                r.name.en === addr.region,
                            );
                            if (matchedRegion) {
                              setRegionId(matchedRegion.id);
                              const matchedDistIdx = matchedRegion.districts.findIndex(
                                (d) =>
                                  d.uz === addr.district ||
                                  d.ru === addr.district ||
                                  d.en === addr.district,
                              );
                              setDistrictIndex(matchedDistIdx >= 0 ? matchedDistIdx : 0);
                            }
                            setStreetAddress(addr.streetAddress);
                            setInstructions(addr.instructions || '');
                          }}
                          className="p-3 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] text-left hover:border-[#A3FF00] transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#111111] dark:text-white">
                            <MapPin className="w-3.5 h-3.5 text-[#4D8800] dark:text-[#A3FF00]" />
                            <span>{addr.label}</span>
                          </div>
                          <p className="mt-1 text-xs text-[#777777] truncate">
                            {addr.region}, {addr.streetAddress}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#555555] dark:text-[#A1A1AA]">
                      {t.checkout.region} *
                    </label>
                    <select
                      value={regionId}
                      onChange={(e) => {
                        setRegionId(e.target.value);
                        setDistrictIndex(0);
                      }}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#A3FF00]"
                    >
                      {UZBEKISTAN_REGIONS.map((reg) => (
                        <option key={reg.id} value={reg.id}>
                          {reg.name[language]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#555555] dark:text-[#A1A1AA]">
                      {t.checkout.district} *
                    </label>
                    <select
                      value={districtIndex}
                      onChange={(e) => setDistrictIndex(Number(e.target.value))}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#A3FF00]"
                    >
                      {selectedRegion.districts.map((dist, idx) => (
                        <option key={idx} value={idx}>
                          {dist[language]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-semibold text-[#555555] dark:text-[#A1A1AA]">
                      {t.checkout.streetAddress} *
                    </label>
                    <input
                      type="text"
                      value={streetAddress}
                      onChange={(e) => setStreetAddress(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#A3FF00]"
                    />
                  </div>

                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-semibold text-[#555555] dark:text-[#A1A1AA]">
                      {t.checkout.instructions}
                    </label>
                    <input
                      type="text"
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-[#F7F8F6] dark:bg-[#1C1C1E] text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#A3FF00]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Delivery Method */}
            {step === 3 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-[#111111] dark:text-white">
                  3. {t.checkout.steps.delivery}
                </h2>
                <div className="space-y-3">
                  {([
                    {
                      id: 'standard',
                      title: t.checkout.deliveryMethods.standardTitle,
                      desc: t.checkout.deliveryMethods.standardDesc,
                      fee: DELIVERY_FEES_USD.standard,
                    },
                    {
                      id: 'express',
                      title: t.checkout.deliveryMethods.expressTitle,
                      desc: t.checkout.deliveryMethods.expressDesc,
                      fee: DELIVERY_FEES_USD.express,
                    },
                    {
                      id: 'pickup',
                      title: t.checkout.deliveryMethods.pickupTitle,
                      desc: t.checkout.deliveryMethods.pickupDesc,
                      fee: DELIVERY_FEES_USD.pickup,
                    },
                  ] as const).map((opt) => {
                    const selected = deliveryMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDeliveryMethod(opt.id)}
                        className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#A3FF00] bg-[#F7F8F6] dark:bg-[#1C1C1E]'
                            : 'border-[#E8E8E8] dark:border-[#242426]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <Truck className="w-5 h-5 text-[#4D8800] dark:text-[#A3FF00] mt-0.5 shrink-0" />
                          <div>
                            <p className="text-sm font-semibold text-[#111111] dark:text-white">
                              {opt.title}
                            </p>
                            <p className="text-xs text-[#777777] dark:text-[#9A9A9E] mt-0.5">
                              {opt.desc}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-mono-num font-bold text-[#111111] dark:text-white shrink-0">
                          {opt.fee === 0 ? t.checkout.freeLabel : formatMoney(opt.fee)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 4: Payment Method (Configurable Local + International) */}
            {step === 4 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-[#111111] dark:text-white">
                    4. {t.checkout.steps.payment}
                  </h2>
                  <p className="mt-1 text-xs text-[#777777] dark:text-[#9A9A9E]">
                    {t.checkout.paymentDemoHint}
                  </p>
                </div>

                {/* Local Uzbekistan Gateways */}
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
                    {t.checkout.paymentLocalGroup}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {([
                      {id: 'payme', label: 'Payme'},
                      {id: 'click', label: 'Click'},
                      {id: 'uzcard', label: 'Uzcard'},
                      {id: 'humo', label: 'Humo'},
                    ] as const).map((pm) => (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`h-14 px-3 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                          paymentMethod === pm.id
                            ? 'border-[#A3FF00] bg-[#A3FF00] text-[#111111]'
                            : 'border-[#E8E8E8] dark:border-[#242426] text-[#111111] dark:text-white'
                        }`}
                      >
                        <CreditCard className="w-4 h-4 shrink-0" />
                        <span>{pm.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* International Cards & COD */}
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
                    {t.checkout.paymentIntlGroup}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {([
                      {id: 'visa', label: 'Visa'},
                      {id: 'mastercard', label: 'Mastercard'},
                      {id: 'cod', label: t.checkout.paymentCodLabel},
                    ] as const).map((pm) => (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`min-h-[56px] px-3.5 py-2 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 text-center transition-colors cursor-pointer ${
                          paymentMethod === pm.id
                            ? 'border-[#A3FF00] bg-[#A3FF00] text-[#111111]'
                            : 'border-[#E8E8E8] dark:border-[#242426] text-[#111111] dark:text-white'
                        }`}
                      >
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                        <span>{pm.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step Navigation Buttons */}
            <div className="pt-4 border-t border-[#E8E8E8] dark:border-[#242426] flex items-center justify-between gap-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                  className="h-11 px-5 rounded-xl border border-[#E8E8E8] dark:border-[#242426] text-sm font-medium text-[#111111] dark:text-white cursor-pointer"
                >
                  {t.checkout.back}
                </button>
              ) : (
                <Link
                  to="/cart"
                  className="h-11 px-5 rounded-xl border border-[#E8E8E8] dark:border-[#242426] text-sm font-medium text-[#111111] dark:text-white inline-flex items-center"
                >
                  {t.checkout.back}
                </Link>
              )}

              {step < 4 ? (
                <button
                  type="button"
                  onClick={validateAndNext}
                  className="h-11 px-6 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold hover:bg-[#94EB00] cursor-pointer"
                >
                  {t.checkout.next}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleConfirmOrder}
                  className="h-12 px-7 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-bold hover:bg-[#94EB00] cursor-pointer"
                >
                  {t.checkout.placeOrder}
                </button>
              )}
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-4 rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[#111111] dark:text-white">
              {t.checkout.orderSummary}
            </h2>
            <div className="divide-y divide-[#E8E8E8] dark:divide-[#242426] max-h-60 overflow-y-auto">
              {cart.map((item) => {
                const product = catalogService.getProductById(item.productId);
                if (!product) return null;
                const variant =
                  product.variants.find((v) => v.id === item.variantId) || product.variants[0];
                const price = product.priceUsd + (variant?.priceDeltaUsd || 0);
                return (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    className="py-2.5 flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#111111] dark:text-white truncate">
                        {product.name[language]}
                      </p>
                      <p className="text-xs text-[#777777]">
                        × {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono-num font-semibold text-[#111111] dark:text-white shrink-0">
                      {formatMoney(price * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            <dl className="pt-3 border-t border-[#E8E8E8] dark:border-[#242426] space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-[#777777]">{t.cart.subtotal}</dt>
                <dd className="font-mono-num font-semibold">{formatMoney(cartSubtotalUsd)}</dd>
              </div>
              {cartDiscountUsd > 0 && (
                <div className="flex items-center justify-between">
                  <dt className="text-[#777777]">{t.cart.discount}</dt>
                  <dd className="font-mono-num font-semibold text-[#4D8800] dark:text-[#A3FF00]">
                    -{formatMoney(cartDiscountUsd)}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between">
                <dt className="text-[#777777]">{t.checkout.deliveryFee}</dt>
                <dd className="font-mono-num font-semibold">
                  {deliveryFeeUsd === 0 ? t.checkout.freeLabel : formatMoney(deliveryFeeUsd)}
                </dd>
              </div>
              <div className="pt-2.5 border-t border-[#E8E8E8] dark:border-[#242426] flex items-center justify-between text-base">
                <dt className="font-bold text-[#111111] dark:text-white">{t.checkout.total}</dt>
                <dd className="text-lg font-bold font-mono-num text-[#111111] dark:text-white">
                  {formatMoney(grandTotalUsd)}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      )}
    </div>
  );
};
