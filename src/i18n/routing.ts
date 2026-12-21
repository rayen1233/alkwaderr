import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // Les trois langues sont à égalité : la langue du navigateur décide,
  // l'arabe sert seulement de repli quand aucune ne correspond.
  locales: ["ar", "fr", "en"],
  defaultLocale: "ar",
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];

export const localeDirection = (locale: string): "rtl" | "ltr" =>
  locale === "ar" ? "rtl" : "ltr";
