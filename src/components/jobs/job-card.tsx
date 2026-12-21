import { ArrowRight, MapPin, Users } from "lucide-react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";

/** Données d'une carte d'offre, déjà traduites (utilisable côté serveur et navigateur). */
export type JobCardData = {
  slug: string;
  title: string;
  category: string;
  categoryLabel: string;
  place: string;
  positionsLabel: string | null;
  /** Affiche de l'offre (image publique), si l'équipe en a ajouté une. */
  posterUrl?: string | null;
  isSample: boolean;
};

export type JobCardLabels = { sample: string; apply: string };

export function JobCard({
  job,
  labels,
  tone = "white",
  headingLevel: H = "h3",
}: {
  job: JobCardData;
  labels: JobCardLabels;
  tone?: "white" | "navy" | "rose";
  headingLevel?: "h2" | "h3";
}) {
  const card = {
    navy: "bg-navy-900 text-white",
    rose: "bg-rose-500 text-white",
    white: "bg-white text-ink ring-1 ring-line",
  }[tone];
  const light = tone === "white";

  return (
    <article className={`group relative flex h-full flex-col rounded-3xl p-6 shadow-sm transition-shadow hover:shadow-lg ${card}`}>
      {job.posterUrl && (
        <div className="relative -mx-6 -mt-6 mb-5 aspect-[4/5] overflow-hidden rounded-t-3xl bg-sand-100">
          <Image
            src={job.posterUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
      )}
      <div className="flex items-center justify-between gap-3">
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${light ? "bg-rose-50 text-rose-600" : "bg-white/15 text-white"}`}>
          {job.categoryLabel}
        </span>
        {job.isSample && (
          <span
            className={`rounded-full border border-dashed px-2.5 py-0.5 text-[11px] font-medium ${light ? "border-gold-500 text-gold-700" : "border-white/50 text-white/85"}`}
          >
            {labels.sample}
          </span>
        )}
      </div>
      <H className="mt-5 font-display text-2xl leading-snug font-semibold">
        {/* Toute la carte est cliquable grâce à ce lien étiré */}
        <Link href={`/jobs/${job.slug}`} className="after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none">
          {job.title}
        </Link>
      </H>
      <div className={`mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm ${light ? "text-muted" : "text-white/80"}`}>
        <span className="flex items-center gap-1.5">
          <MapPin aria-hidden className="size-4" />
          {job.place}
        </span>
        {job.positionsLabel && (
          <span className="flex items-center gap-1.5">
            <Users aria-hidden className="size-4" />
            {job.positionsLabel}
          </span>
        )}
      </div>
      <div className="grow" />
      <span
        aria-hidden
        className={`mt-6 inline-flex items-center gap-2 self-start rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
          light ? "bg-navy-900 text-white" : "bg-white text-navy-900"
        } group-hover:bg-rose-600 group-hover:text-white`}
      >
        {labels.apply}
        <ArrowRight className="size-4 rtl:rotate-180" />
      </span>
    </article>
  );
}
