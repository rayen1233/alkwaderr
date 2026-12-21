import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

// Page provisoire pour les sections pas encore construites.
export async function ComingSoon({ title }: { title: string }) {
  const t = await getTranslations("soon");

  return (
    <section className="bg-sand-100">
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <h1 className="text-4xl font-bold text-navy-900">{title}</h1>
        <p className="mt-4 text-sm font-semibold text-gold-700">{t("title")}</p>
        <p className="mt-2 text-muted">{t("text")}</p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-navy-800 px-5 py-3 font-semibold text-white hover:bg-navy-900"
        >
          {t("back")}
          <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
        </Link>
      </div>
    </section>
  );
}
