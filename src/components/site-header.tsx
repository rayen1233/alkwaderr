import { Clock, Mail, MapPin, Menu, Phone } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/language-switcher";
import { TunisiaFlag } from "@/components/tunisia-flag";
import { Link } from "@/i18n/navigation";
import { navItems, site } from "@/lib/site";

export async function SiteHeader() {
  const t = await getTranslations();

  return (
    <header className="sticky top-0 z-40">
      {/* Barre d'informations */}
      <div className="hidden bg-navy-900 text-xs text-white/80 md:block">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-6 px-6">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5">
              <MapPin aria-hidden className="size-3.5 text-gold-500" />
              {t("topbar.location")}
            </span>
            <a href={`mailto:${site.email}`} className="flex items-center gap-1.5 hover:text-white">
              <Mail aria-hidden className="size-3.5 text-gold-500" />
              <span dir="ltr">{site.email}</span>
            </a>
            <a href={site.phoneHref} className="flex items-center gap-1.5 hover:text-white">
              <Phone aria-hidden className="size-3.5 text-gold-500" />
              <span dir="ltr">{site.phone}</span>
            </a>
            <span className="hidden items-center gap-1.5 lg:flex">
              <Clock aria-hidden className="size-3.5 text-gold-500" />
              {t("topbar.hours")}
            </span>
          </div>
          <LanguageSwitcher />
        </div>
      </div>

      {/* En-tête principal */}
      <div className="border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
          <Link href="/" className="shrink-0" aria-label={t("meta.siteName")}>
            <Image
              src="/brand/logo-alkawader.png"
              alt={t("meta.siteName")}
              width={1465}
              height={645}
              priority
              className="h-12 w-auto"
            />
          </Link>

          <nav aria-label={t("nav.menu")} className="hidden xl:block">
            <ul className="flex items-center gap-6 text-[13px] font-semibold tracking-wide whitespace-nowrap text-navy-900 uppercase rtl:text-[15px] rtl:normal-case rtl:tracking-normal">
              {navItems.map((item) => (
                <li key={item.key}>
                  <Link href={item.href} className="transition-colors hover:text-rose-600">
                    {t(`nav.${item.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ms-auto flex items-center gap-3 xl:ms-0">
            {/* Agence tunisienne : le drapeau à l'opposé du logo */}
            <TunisiaFlag width={54} className="shrink-0 rounded-[4px] shadow-sm ring-1 ring-black/10" />
            <Link
              href="/jobs"
              className="hidden rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-rose-600 sm:inline-block"
            >
              {t("nav.findJob")}
            </Link>

            {/* Menu mobile : fonctionne sans JavaScript */}
            <details className="group relative xl:hidden">
              <summary
                aria-label={t("nav.menu")}
                className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-line text-navy-900"
              >
                <Menu aria-hidden className="size-5" />
              </summary>
              <div className="absolute end-0 top-14 w-72 rounded-2xl border border-line bg-white p-4 shadow-xl">
                <ul className="flex flex-col text-base font-medium">
                  {navItems.map((item) => (
                    <li key={item.key}>
                      <Link href={item.href} className="block rounded-lg px-3 py-2.5 hover:bg-sand-100">
                        {t(`nav.${item.key}`)}
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
                  <Link
                    href="/jobs"
                    className="rounded-full bg-navy-900 px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    {t("nav.findJob")}
                  </Link>
                  <Link
                    href="/employers"
                    className="rounded-full bg-rose-500 px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    {t("nav.hire")}
                  </Link>
                </div>
                <LanguageSwitcher className="mt-3 justify-center border-t border-line pt-3 text-sm text-navy-900" />
              </div>
            </details>
          </div>
        </div>
      </div>
    </header>
  );
}
