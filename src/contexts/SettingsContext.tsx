import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';
import {TRANSLATIONS, TranslationDictionary} from '../i18n/translations';
import {storageService} from '../services/storageService';
import {Currency, Language, ThemeMode, ToastMessage} from '../types';
import {formatPrice} from '../utils/currency';

interface SettingsContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  t: TranslationDictionary;
  formatMoney: (amountUsd: number) => string;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export const SettingsProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => storageService.getTheme());
  const [language, setLanguageState] = useState<Language>(() => storageService.getLanguage());
  const [currency, setCurrencyState] = useState<Currency>(() => storageService.getCurrency());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    storageService.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    storageService.setLanguage(language);
  }, [language]);

  useEffect(() => {
    storageService.setCurrency(currency);
  }, [currency]);

  const showToast = useCallback(
    (message: string, type: ToastMessage['type'] = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), {id, type, message}]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3200);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
  }, []);

  const setCurrency = useCallback((next: Currency) => {
    setCurrencyState(next);
  }, []);

  const formatMoney = useCallback(
    (amountUsd: number) => formatPrice(amountUsd, currency, language),
    [currency, language],
  );

  const t = TRANSLATIONS[language];

  return (
    <SettingsContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        language,
        setLanguage,
        currency,
        setCurrency,
        t,
        formatMoney,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
