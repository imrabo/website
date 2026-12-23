import { useEffect, useState } from "react";
import { Globe2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { defaultLocale, localeNames, locales, storageKey, type Locale } from "../../lib/i18n";

function normalizeLocale(value: string | null): Locale {
  if (!value) return defaultLocale;
  if ((locales as readonly string[]).includes(value)) return value as Locale;
  const normalized = value.toLowerCase();
  if (normalized.startsWith("zh")) return "zh-CN";
  const base = normalized.split("-")[0];
  return (locales as readonly string[]).includes(base) ? base as Locale : defaultLocale;
}

export default function LanguageSelector() {
  const [locale, setLocale] = useState<Locale>(defaultLocale);

  useEffect(() => {
    let initial = defaultLocale;
    try {
      const saved = localStorage.getItem(storageKey);
      const detected = navigator.languages?.map(normalizeLocale).find((item) => item !== defaultLocale);
      initial = normalizeLocale(saved ?? detected ?? navigator.language);
    } catch {
      initial = defaultLocale;
    }
    setLocale(initial);
    document.documentElement.lang = initial;

    const syncLocale = (event: Event) => {
      const next = normalizeLocale((event as CustomEvent<{ locale?: string }>).detail?.locale ?? null);
      setLocale(next);
    };
    window.addEventListener("imrabo:localechange", syncLocale);
    return () => window.removeEventListener("imrabo:localechange", syncLocale);
  }, []);

  const changeLocale = (value: string) => {
    const next = normalizeLocale(value);
    setLocale(next);
    document.documentElement.lang = next;
    try { localStorage.setItem(storageKey, next); } catch { /* Storage may be unavailable. */ }
    window.dispatchEvent(new CustomEvent("imrabo:localechange", { detail: { locale: next } }));
  };

  return (
    <Select value={locale} onValueChange={(value) => { if (value) changeLocale(value); }}>
      <SelectTrigger aria-label="Language" size="sm" className="h-9 min-w-[118px] gap-2 rounded-md border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-accent">
        <Globe2 aria-hidden="true" className="size-3.5 text-muted-foreground" />
        <SelectValue>{localeNames[locale]}</SelectValue>
      </SelectTrigger>
      <SelectContent align="end" className="min-w-[160px] rounded-md">
        {locales.map((item) => (
          <SelectItem key={item} value={item} className="rounded-sm">
            {localeNames[item]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
