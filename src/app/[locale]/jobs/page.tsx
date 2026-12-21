import { ArrowRight, BadgeCheck, SearchX, Send } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { JobCard } from "@/components/jobs/job-card";
import { JobSearchForm } from "@/components/jobs/search-form";
import { Eyebrow, RichTitle } from "@/components/rich-title";
import { Link } from "@/i18n/navigation";
import { toCards } from "@/lib/jobs/card";
import { getJobs } from "@/lib/jobs/data";
import { filterJobs, isJobCategory, type JobFilters } from "@/lib/jobs/types";
import { searchCountries } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("nav.jobs"), description: t("jobsPage.subtitle") };
}

const container = "mx-auto max-w-7xl px-4 sm:px-6";

export default async function JobsPage({ searchParams }: PageProps<"/[locale]/jobs">) {
  const t = await getTranslations();

  return (
    <>
      {/* En-tête : statique, servi immédiatement */}
      <section className="relative overflow-hidden bg-rose-50">
        <div aria-hidden className="absolute -top-24 start-[10%] size-72 rounded-full bg-rose-100" />
        <div aria-hidden className="absolute -end-20 top-10 size-80 rounded-full bg-gold-100" />
        <div className={`${container} relative pt-14 pb-32 text-center lg:pt-20`}>
          <Eyebrow>{t("jobsPage.eyebrow")}</Eyebrow>
          <RichTitle
            k="jobsPage.title"
            as="h1"
            className="mx-auto mt-3 max-w-3xl text-4xl leading-tight font-semibold text-navy-900 sm:text-5xl"
          />
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-muted">{t("jobsPage.subtitle")}</p>
          <p className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-navy-900">
            <BadgeCheck aria-hidden className="size-5 text-rose-500" />
            {t("hero.free")}
          </p>
        </div>
      </section>

      {/* Recherche et résultats : dépendent de l'URL, chargés à la demande */}
      <Suspense fallback={<ResultsSkeleton label={t("jobsPage.loading")} />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.slice(0, 80);
}

async function Results({ searchParams }: { searchParams: PageProps<"/[locale]/jobs">["searchParams"] }) {
  const sp = await searchParams;
  const t = await getTranslations();
  const locale = await getLocale();

  // Seules les valeurs connues sont prises en compte
  const category = first(sp.category);
  const country = first(sp.country);
  const filters: JobFilters = {
    q: first(sp.q),
    category: isJobCategory(category) ? category : undefined,
    country: (searchCountries as readonly string[]).includes(country ?? "") ? country : undefined,
  };
  const hasFilters = Boolean(filters.q || filters.category || filters.country);

  const all = await getJobs(locale);
  const jobs = filterJobs(all, filters, locale);
  const cards = await toCards(jobs, locale);
  const labels = { sample: t("jobs.sample"), apply: t("job.apply") };

  return (
    <div className={`${container} relative -mt-20 pb-20 lg:pb-28`}>
      <JobSearchForm defaults={filters} />

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-display text-2xl font-semibold text-navy-900" aria-live="polite">
              {t("jobsPage.results", { count: jobs.length })}
            </p>
            {hasFilters && (
              <Link href="/jobs" className="text-sm font-semibold text-rose-600 hover:text-rose-700">
                {t("jobsPage.reset")}
              </Link>
            )}
          </div>

          {all.some((j) => j.isSample) && (
            <p className="mt-4 rounded-xl border border-dashed border-gold-500 bg-gold-100/60 px-4 py-2 text-sm text-gold-700">
              {t("jobs.sampleNote")}
            </p>
          )}

          {cards.length > 0 ? (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2">
              {cards.map((card) => (
                <li key={card.slug}>
                  <JobCard job={card} labels={labels} headingLevel="h2" />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6 flex flex-col items-center rounded-3xl border border-line bg-sand-50 px-6 py-14 text-center">
              <SearchX aria-hidden className="size-10 text-rose-500" />
              <h2 className="mt-4 font-display text-2xl font-semibold text-navy-900">{t("jobsPage.emptyTitle")}</h2>
              <p className="mt-3 max-w-lg leading-7 text-muted">{t("jobsPage.emptyText")}</p>
              <Link
                href="/apply"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-rose-500 px-6 py-3 font-semibold text-white hover:bg-rose-600"
              >
                {t("jobsPage.spontaneousCta")}
                <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
              </Link>
            </div>
          )}
        </div>

        <aside className="h-fit rounded-3xl bg-navy-900 p-7 text-white lg:sticky lg:top-32">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-rose-500">
            <Send aria-hidden className="size-6" />
          </span>
          <h2 className="mt-5 font-display text-2xl font-semibold">{t("jobsPage.spontaneousTitle")}</h2>
          <p className="mt-3 text-sm leading-6 text-white/75">{t("jobsPage.spontaneousText")}</p>
          <Link
            href="/apply"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 hover:bg-gold-100"
          >
            {t("jobsPage.spontaneousCta")}
            <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
          </Link>
        </aside>
      </div>
    </div>
  );
}

function ResultsSkeleton({ label }: { label: string }) {
  return (
    <div className={`${container} relative -mt-20 pb-20`} role="status" aria-label={label}>
      <div className="h-24 animate-pulse rounded-3xl bg-white shadow-lg" />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:w-[calc(100%-360px)]">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-56 animate-pulse rounded-3xl bg-sand-100" />
        ))}
      </div>
    </div>
  );
}
