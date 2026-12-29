"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { STRINGS, type Lang, type StringKey } from "@/lib/i18n";
import { getDeviceId } from "@/lib/client";
import { suggestCountry } from "@/lib/countries";

type Ctx = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: StringKey) => string;
  ready: boolean;
  agreed: boolean;
  agree: () => void;
  myCountry: string | null;
};

const AppCtx = createContext<Ctx | null>(null);

export function Providers({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [ready, setReady] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [myCountry, setMyCountry] = useState<string | null>(null);

  useEffect(() => {
    getDeviceId();
    try {
      const stored = localStorage.getItem("cg_lang");
      if (stored === "hi" || stored === "en") setLangState(stored);
      setAgreed(localStorage.getItem("cg_age") === "1");
    } catch {
      setAgreed(false);
    }
    const locale = navigator.language;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setMyCountry(suggestCountry(locale, tz));
    setReady(true);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      lang,
      setLang: (next) => {
        setLangState(next);
        try {
          localStorage.setItem("cg_lang", next);
        } catch {
          /* ignore */
        }
      },
      t: (key) => STRINGS[lang][key],
      ready,
      agreed,
      agree: () => {
        setAgreed(true);
        try {
          localStorage.setItem("cg_age", "1");
        } catch {
          /* ignore */
        }
      },
      myCountry,
    }),
    [lang, ready, agreed, myCountry],
  );

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp outside provider");
  return ctx;
}
