import { Search } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { countryName, jobCategories, type JobFilters } from "@/lib/jobs/types";
import { searchCountries } from "@/lib/site";

/** Barre de recherche d'offres (accueil et page Offres). Fonctionne sans JavaScript. */
export async function JobSearchForm({ defaults = {}, className = "" }: { defaults?: JobFilters; className?: string }) {
  const t = await getTranslations();
  const locale = await getLocale();

  const box = "flex flex-col gap-1.5 rounded-2xl bg-sand-50 px-4 py-3 focus-within:ring-2 focus-within:ring-rose-200";
  const label = "text-[11px] font-semibold tracking-wider text-rose-600 uppercase";

  return (
    <form
      action={`/${locale}/jobs`}
      method="get"
      role="search"
      className={`grid gap-3 rounded-3xl bg-white p-4 shadow-[0_20px_60px_-20px_rgba(11,39,69,0.35)] sm:p-5 md:grid-cols-[1.4fr_1fr_1fr_auto] md:items-end ${className}`}
    >
      <label className={box}>
        <span className={label}>{t("search.keyword")}</span>
        <input
          name="q"
          type="search"
          defaultValue={defaults.q}
          maxLength={80}
          placeholder={t("search.keywordPlaceholder")}
          className="bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
        />
      </label>
      <label className={box}>
        <span className={label}>{t("search.sector")}</span>
        <select name="category" defaultValue={defaults.category ?? ""} className="bg-transparent text-sm text-ink outline-none">
          <option value="">{t("search.sectorAll")}</option>
          {jobCategories.map((c) => (
            <option key={c} value={c}>
              {t(`categories.${c}`)}
            </option>
          ))}
        </select>
      </label>
      <label className={box}>
        <span className={label}>{t("search.country")}</span>
        <select name="country" defaultValue={defaults.country ?? ""} className="bg-transparent text-sm text-ink outline-none">
          <option value="">{t("search.countryAll")}</option>
          {searchCountries.map((code) => (
            <option key={code} value={code}>
              {countryName(code, locale)}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="inline-flex h-full min-h-14 items-center justify-center gap-2 rounded-2xl bg-navy-900 px-7 font-semibold text-white transition-colors hover:bg-rose-600"
      >
        <Search aria-hidden className="size-4" />
        {t("search.submit")}
      </button>
    </form>
  );
}
