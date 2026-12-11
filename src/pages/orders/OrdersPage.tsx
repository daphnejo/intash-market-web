import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Package,
  Truck,
  XCircle,
} from 'lucide-react';
import React, {useState} from 'react';
import {Link} from 'react-router-dom';
import {ProductVisual} from '../../components/products/ProductVisual';
import {useSettings} from '../../contexts/SettingsContext';
import {useStore} from '../../contexts/StoreContext';
import {OrderStatus} from '../../types';

const TRACKING_SEQUENCE: OrderStatus[] = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
];

export const OrdersPage: React.FC = () => {
  const {language, t, formatMoney} = useSettings();
  const {orders, cancelOrder} = useStore();
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(
    orders[0]?.id || null,
  );

  const getStatusMeta = (status: OrderStatus) => {
    switch (status) {
      case 'delivered':
        return {
          label: t.orders.statuses.delivered,
          icon: CheckCircle2,
          cls: 'text-[#4D8800] dark:text-[#A3FF00]',
        };
      case 'shipped':
        return {
          label: t.orders.statuses.shipped,
          icon: Truck,
          cls: 'text-sky-600 dark:text-sky-400',
        };
      case 'processing':
      case 'confirmed':
        return {
          label: t.orders.statuses[status],
          icon: Package,
          cls: 'text-[#111111] dark:text-white',
        };
      case 'cancelled':
        return {
          label: t.orders.statuses.cancelled,
          icon: XCircle,
          cls: 'text-red-600 dark:text-red-400',
        };
      case 'pending':
      default:
        return {
          label: t.orders.statuses.pending,
          icon: Clock,
          cls: 'text-amber-600 dark:text-amber-400',
        };
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] dark:text-white">
          {t.orders.title}
        </h1>
        <span className="text-sm font-mono-num text-[#777777]">{orders.length}</span>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] py-16 px-6 text-center space-y-4">
          <Package className="w-10 h-10 text-[#777777] mx-auto" />
          <h2 className="text-lg font-semibold text-[#111111] dark:text-white">
            {t.orders.emptyTitle}
          </h2>
          <p className="text-sm text-[#777777] dark:text-[#9A9A9E] max-w-md mx-auto">
            {t.orders.emptyDesc}
          </p>
          <Link
            to="/catalog"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#A3FF00] text-[#111111] text-sm font-semibold"
          >
            {t.cart.continueShopping}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const expanded = expandedOrderId === order.id;
            const statusMeta = getStatusMeta(order.status);
            const StatusIcon = statusMeta.icon;
            const currentStepIdx = TRACKING_SEQUENCE.indexOf(order.status);
            const formattedDate = new Date(order.createdAt).toLocaleDateString(
              language === 'ru' ? 'ru-RU' : language === 'en' ? 'en-US' : 'uz-UZ',
              {year: 'numeric', month: 'short', day: 'numeric'},
            );

            return (
              <article
                key={order.id}
                className="rounded-2xl border border-[#E8E8E8] dark:border-[#242426] bg-white dark:bg-[#141414] overflow-hidden"
              >
                {/* Order Summary Header */}
                <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-base font-bold font-mono-num text-[#111111] dark:text-white">
                        {order.orderNumber}
                      </span>
                      <span className="text-xs text-[#777777] font-mono-num">{formattedDate}</span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusMeta.cls}`}
                      >
                        <StatusIcon className="w-3.5 h-3.5" />
                        <span>{statusMeta.label}</span>
                      </span>
                    </div>
                    <p className="text-xs text-[#777777] dark:text-[#9A9A9E]">
                      {order.items.reduce((sum, i) => sum + i.quantity, 0)} {t.orders.itemsCount} ·{' '}
                      {order.shippingAddress.region}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <span className="text-base sm:text-lg font-bold font-mono-num text-[#111111] dark:text-white">
                      {formatMoney(order.totalUsd)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExpandedOrderId(expanded ? null : order.id)}
                      className="h-9 px-3.5 rounded-xl border border-[#E8E8E8] dark:border-[#242426] text-xs font-semibold text-[#111111] dark:text-white inline-flex items-center gap-1.5 hover:border-[#A3FF00] cursor-pointer"
                    >
                      <span>{expanded ? t.orders.closeDetails : t.orders.viewDetails}</span>
                      {expanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Tracking & Item Details */}
                {expanded && (
                  <div className="px-4 sm:px-6 pb-6 pt-4 border-t border-[#E8E8E8] dark:border-[#242426] space-y-6">
                    {/* Tracking Timeline */}
                    {order.status !== 'cancelled' && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
                            {t.orders.trackingTitle}
                          </h3>
                          <span className="sm:hidden text-xs font-semibold text-[#111111] dark:text-[#A3FF00] font-mono-num">
                            {Math.max(1, currentStepIdx + 1)}/{TRACKING_SEQUENCE.length} ·{' '}
                            {statusMeta.label}
                          </span>
                        </div>
                        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                          {TRACKING_SEQUENCE.map((st, idx) => {
                            const done = currentStepIdx >= idx;
                            return (
                              <div key={st} className="space-y-1.5 min-w-0">
                                <div
                                  className={`h-1.5 rounded-full transition-colors ${
                                    done
                                      ? 'bg-[#A3FF00]'
                                      : 'bg-[#E8E8E8] dark:bg-[#242426]'
                                  }`}
                                />
                                <p
                                  className={`hidden sm:block text-[11px] font-medium truncate ${
                                    done
                                      ? 'text-[#111111] dark:text-white'
                                      : 'text-[#777777]'
                                  }`}
                                >
                                  {t.orders.statuses[st]}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Products List */}
                    <div className="divide-y divide-[#E8E8E8] dark:divide-[#242426]">
                      {order.items.map((item, idx) => (
                        <div
                          key={`${item.productId}-${idx}`}
                          className="py-3 flex items-center gap-3.5"
                        >
                          <div className="w-16 aspect-[4/3] rounded-xl overflow-hidden shrink-0">
                            <ProductVisual
                              visualType={item.visualType}
                              colorHex={item.colorHex}
                              alt={item.productName[language]}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <Link
                              to={`/product/${item.productSlug}`}
                              className="text-sm font-semibold text-[#111111] dark:text-white hover:underline truncate block"
                            >
                              {item.productName[language]}
                            </Link>
                            <p className="text-xs text-[#777777]">
                              {item.variantName[language]} · ×{item.quantity}
                            </p>
                          </div>
                          <span className="text-sm font-mono-num font-semibold text-[#111111] dark:text-white shrink-0">
                            {formatMoney(item.unitPriceUsd * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Metadata Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl bg-[#F7F8F6] dark:bg-[#1A1A1D] p-4 text-xs">
                      <div>
                        <p className="text-[#777777]">{t.orders.shippingTo}</p>
                        <p className="mt-1 font-medium text-[#111111] dark:text-white">
                          {order.shippingAddress.region}, {order.shippingAddress.district},{' '}
                          {order.shippingAddress.address}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#777777]">{t.orders.paymentUsed}</p>
                        <p className="mt-1 font-medium uppercase text-[#111111] dark:text-white">
                          {order.paymentMethod}
                        </p>
                      </div>
                      <div className="flex items-end justify-between sm:block">
                        <div>
                          <p className="text-[#777777]">{t.orders.deliveryUsed}</p>
                          <p className="mt-1 font-medium capitalize text-[#111111] dark:text-white">
                            {order.deliveryMethod}
                          </p>
                        </div>
                      </div>
                    </div>

                    {(order.status === 'pending' || order.status === 'confirmed') && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => cancelOrder(order.id)}
                          className="px-4 py-2 rounded-xl border border-red-300 dark:border-red-900 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                        >
                          {t.orders.cancelOrder}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
