import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { I18nManager } from "react-native";
import * as SecureStore from "expo-secure-store";
import { ar } from "./locales/ar";
import { en } from "./locales/en";

const LOCALE_KEY = "nasaq.locale";

export type Locale = "ar" | "en";
export type TranslationKey = keyof typeof ar;

type I18nContextValue = {
  locale: Locale;
  isRtl: boolean;
  t: (key: TranslationKey) => string;
  toggleLocale: () => Promise<void>;
};

const translations = { ar, en } as const;

const I18nContext = createContext<I18nContextValue | null>(null);

function applyRtl(locale: Locale): void {
  const rtl = locale === "ar";
  I18nManager.allowRTL(true);
  if (I18nManager.isRTL !== rtl) {
    I18nManager.forceRTL(rtl);
  }
}

export function I18nProvider({ children }: PropsWithChildren) {
  const [locale, setLocale] = useState<Locale>("ar");

  useEffect(() => {
    void (async () => {
      const stored = await SecureStore.getItemAsync(LOCALE_KEY);
      const next: Locale = stored === "en" ? "en" : "ar";
      setLocale(next);
      applyRtl(next);
    })();
  }, []);

  const toggleLocale = useCallback(async () => {
    const next: Locale = locale === "ar" ? "en" : "ar";
    await SecureStore.setItemAsync(LOCALE_KEY, next);
    setLocale(next);
    applyRtl(next);
  }, [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      isRtl: locale === "ar",
      t: (key) => translations[locale][key],
      toggleLocale,
    }),
    [locale, toggleLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within I18nProvider");
  }

  return context;
}
