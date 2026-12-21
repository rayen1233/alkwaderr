import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { navItems, site } from "@/lib/site";

const socials = [
  { label: "Facebook", short: "f", href: site.social.facebook },
  { label: "Instagram", short: "ig", href: site.social.instagram },
  { label: "LinkedIn", short: "in", href: site.social.linkedin },
  { label: "X", short: "X", href: site.social.x },
];

const candidateHrefs = ["/jobs", "/apply", "/guide", "/#faq"];
const employerHrefs = ["/employers", "/employers#request", "/employers#portal"];

export async function SiteFooter() {
  const t = await getTranslations();
  const candidateLinks = t.raw("footer.candidateLinks") as string[];
  const employerLinks = t.raw("footer.employerLinks") as string[];
  const year = 2026; // Fixe pour garder la page statique.

  const heading = "font-display text-lg font-semibold text-white";

  return (
    <footer className="bg-navy-950 text-white/75">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1.3fr]">
        <div>
          <div className="inline-block rounded-2xl bg-white px-4 py-3">
            <Image
              src="/brand/logo-alkawader.png"
              alt={t("meta.siteName")}
              width={1465}
              height={645}
              className="h-12 w-auto"
            />
          </div>
          <p className="mt-5 max-w-sm text-sm leading-7">{t("footer.about")}</p>
          <ul className="mt-6 flex gap-2" aria-label={t("footer.follow")}>
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="flex size-10 items-center justify-center rounded-full border border-white/20 text-sm font-semibold transition-colors hover:border-rose-500 hover:bg-rose-500 hover:text-white"
                >
                  {s.short}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className={heading}>{t("footer.links")}</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {navItems.slice(0, 5).map((item) => (
              <li key={item.key}>
                <Link href={item.href} className="hover:text-white">
                  {t(`nav.${item.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className={heading}>{t("footer.candidates")}</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {candidateLinks.map((label, i) => (
              <li key={label}>
                <Link href={candidateHrefs[i] ?? "/"} className="hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className={heading}>{t("footer.employers")}</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {employerLinks.map((label, i) => (
              <li key={label}>
                <Link href={employerHrefs[i] ?? "/"} className="hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className={heading}>{t("footer.contact")}</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2.5">
              <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-500" />
              <span>{t("footer.address")}</span>
            </li>
            <li className="flex gap-2.5">
              <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-500" />
              <a href={site.phoneHref} dir="ltr" className="hover:text-white">
                {site.phone}
              </a>
            </li>
            <li className="flex gap-2.5">
              <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-500" />
              <a href={`mailto:${site.email}`} dir="ltr" className="hover:text-white">
                {site.email}
              </a>
            </li>
            <li className="flex gap-2.5">
              <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-500" />
              <span>{t("footer.hours")}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {year} {t("meta.siteName")}. {t("footer.rights")}
          </p>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:text-white">
              {t("footer.privacy")}
            </Link>
            <Link href="/terms" className="hover:text-white">
              {t("footer.terms")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
