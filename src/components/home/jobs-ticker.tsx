import { ArrowRight, Briefcase, MapPin } from "lucide-react";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getJobs } from "@/lib/jobs/data";
import { formatPlace, type Job } from "@/lib/jobs/types";

const MAX = 10;

/**
 * Bandeau défilant des 10 dernières offres publiées, en continu.
 * Pause au survol ou au clavier ; immobile (et défilable à la main)
 * si le visiteur a demandé de réduire les animations.
 */
export async function JobsTicker() {
  const locale = await getLocale();
  const t = await getTranslations("ticker");
  const jobs = (await getJobs(locale))
    .toSorted((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
    .slice(0, MAX);
  if (jobs.length === 0) return null;

  // Assez d'éléments pour remplir les grands écrans : la liste est répétée,
  // puis doublée pour une boucle sans saut (l'animation se décale de 50 %).
  const repeat = Math.ceil(8 / jobs.length);
  const loop = Array.from({ length: repeat }, () => jobs).flat();
  const seconds = loop.length * 6;

  return (
    <section aria-labelledby="ticker-title" className="border-y border-line bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 pt-5 sm:px-6">
        <h2 id="ticker-title" className="flex items-center gap-2 text-sm font-semibold tracking-wide text-navy-900 uppercase">
          <span aria-hidden className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-rose-400 opacity-75 motion-reduce:hidden" />
            <span className="relative inline-flex size-2.5 rounded-full bg-rose-500" />
          </span>
          {t("title")}
        </h2>
        <Link href="/jobs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600 hover:text-rose-700">
          {t("all")}
          <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
        </Link>
      </div>

      <div className="ticker relative mt-3 pb-5">
        {/* Fondu sur les bords */}
        <div aria-hidden className="pointer-events-none absolute inset-y-0 start-0 z-10 w-12 bg-gradient-to-r from-white to-transparent sm:w-24 rtl:bg-gradient-to-l" />
        <div aria-hidden className="pointer-events-none absolute inset-y-0 end-0 z-10 w-12 bg-gradient-to-l from-white to-transparent sm:w-24 rtl:bg-gradient-to-r" />

        <div className="ticker-track flex w-max" style={{ "--ticker-duration": `${seconds}s` } as React.CSSProperties}>
          <TickerList jobs={loop} unique={jobs.length} locale={locale} />
          <TickerList jobs={loop} unique={jobs.length} locale={locale} hidden />
        </div>
      </div>
    </section>
  );
}

function TickerList({
  jobs,
  unique,
  locale,
  hidden = false,
}: {
  jobs: Job[];
  /** Nombre d'offres différentes : au-delà, ce sont des répétitions. */
  unique: number;
  locale: string;
  hidden?: boolean;
}) {
  return (
    // La seconde copie ne sert qu'à l'effet de boucle : ignorée par les lecteurs d'écran et le clavier.
    <ul className="flex" aria-hidden={hidden || undefined}>
      {jobs.map((job, i) => (
        <li key={`${job.id}-${i}`} className="pe-4">
          <Link
            href={`/jobs/${job.slug}`}
            tabIndex={hidden || i >= unique ? -1 : undefined}
            aria-hidden={!hidden && i >= unique ? true : undefined}
            className="group flex w-72 items-center gap-3 rounded-2xl bg-sand-50 p-2.5 ring-1 ring-line transition hover:bg-rose-50 hover:ring-rose-200 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
          >
            <span className="relative flex aspect-[4/5] w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-navy-900 text-gold-300">
              {job.posterUrl ? (
                <Image src={job.posterUrl} alt="" fill sizes="56px" className="object-cover object-top" />
              ) : (
                <Briefcase aria-hidden className="size-5" />
              )}
            </span>
            <span className="min-w-0">
              <span className="line-clamp-2 text-sm leading-snug font-semibold text-navy-900 group-hover:text-rose-700">
                {job.title}
              </span>
              <span className="mt-1 flex items-center gap-1 text-xs text-muted">
                <MapPin aria-hidden className="size-3.5 shrink-0 text-rose-500" />
                <span className="truncate">{formatPlace(job.city, job.countryCode, locale)}</span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
