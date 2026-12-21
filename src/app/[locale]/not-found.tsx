import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { btnOutline, btnPrimary } from "@/components/page-hero";
import { Link } from "@/i18n/navigation";

// Page 404 dans la langue du visiteur, avec l'en-tête et le pied de page du site.
export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <section className="relative overflow-hidden bg-rose-50">
      <div aria-hidden className="absolute -top-24 start-[10%] size-72 rounded-full bg-rose-100" />
      <div aria-hidden className="absolute -end-20 bottom-0 size-80 rounded-full bg-gold-100" />
      <div className="relative mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 lg:py-32">
        <p className="font-display text-8xl font-semibold text-rose-500">
          <bdi>404</bdi>
        </p>
        <h1 className="mt-4 font-display text-4xl font-semibold text-navy-900">{t("title")}</h1>
        <p className="mt-4 text-lg leading-8 text-muted">{t("text")}</p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className={btnPrimary}>
            {t("home")}
            <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
          </Link>
          <Link href="/jobs" className={btnOutline}>
            {t("jobs")}
          </Link>
        </div>
      </div>
    </section>
  );
}
