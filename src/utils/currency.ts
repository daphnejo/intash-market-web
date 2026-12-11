import {Currency, Language} from '../types';

const envExchangeRate = Number(import.meta.env.VITE_USD_TO_UZS_RATE);
export const USD_TO_UZS_RATE =
  Number.isFinite(envExchangeRate) && envExchangeRate > 0 ? envExchangeRate : 12850;

export function convertUsdToUzs(amountUsd: number): number {
  const raw = amountUsd * USD_TO_UZS_RATE;
  return Math.round(raw / 1000) * 1000;
}

export function convertToDisplayAmount(amountUsd: number, currency: Currency): number {
  if (currency === 'USD') {
    return Number(amountUsd.toFixed(2));
  }
  return convertUsdToUzs(amountUsd);
}

export function formatPrice(
  amountUsd: number,
  currency: Currency,
  language: Language = 'uz',
): string {
  if (currency === 'USD') {
    return `$${amountUsd.toLocaleString('en-US', {
      minimumFractionDigits: amountUsd % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    })}`;
  }

  const uzs = convertUsdToUzs(amountUsd);
  const formatted = uzs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const suffix = language === 'ru' ? 'сум' : language === 'en' ? 'UZS' : "so'm";
  return `${formatted} ${suffix}`;
}

export function getDiscountPercent(priceUsd: number, originalPriceUsd?: number): number | null {
  if (!originalPriceUsd || originalPriceUsd <= priceUsd) return null;
  return Math.round(((originalPriceUsd - priceUsd) / originalPriceUsd) * 100);
}
