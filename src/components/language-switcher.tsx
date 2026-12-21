"use client";

import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const labels: Record<string, string> = {
  ar: "العربية",
  fr: "Français",
  en: "English",
};

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const current = useLocale();
  const pathname = usePathname();

  return (
    <nav aria-label="Language" className={`flex items-center gap-1 ${className}`}>
      {routing.locales.map((locale) => {
        const active = locale === current;
        return (
          <Link
            key={locale}
            href={pathname}
            locale={locale}
            lang={locale}
            aria-current={active ? "true" : undefined}
            className={`rounded px-2 py-1 transition-colors ${
              active
                ? "font-semibold text-current"
                : "opacity-70 hover:opacity-100"
            }`}
          >
            {labels[locale]}
          </Link>
        );
      })}
    </nav>
  );
}
