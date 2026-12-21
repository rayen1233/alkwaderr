import "server-only";
import { getTranslations } from "next-intl/server";
import type { JobCardData } from "@/components/jobs/job-card";
import { formatPlace, type Job } from "./types";

/** Prépare les cartes d'offres traduites pour l'affichage. */
export async function toCards(jobs: Job[], locale: string): Promise<JobCardData[]> {
  const t = await getTranslations();
  return jobs.map((job) => ({
    slug: job.slug,
    title: job.title,
    category: job.category,
    categoryLabel: t(`categories.${job.category}`),
    place: formatPlace(job.city, job.countryCode, locale),
    positionsLabel: job.positions ? t("job.positions", { count: job.positions }) : null,
    posterUrl: job.posterUrl,
    isSample: job.isSample,
  }));
}
