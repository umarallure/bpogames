import { es, type Dict } from "./es";
import { en } from "./en";

export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";

export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

const dicts: Record<Locale, Dict> = { es, en };
export const getDict = (l: Locale): Dict => dicts[l];
