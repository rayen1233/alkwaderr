// Types partagés (serveur et navigateur) pour les offres d'emploi.

export const jobCategories = [
  "health",
  "engineering",
  "hospitality",
  "teaching",
  "fitness",
  "beauty",
  "technical",
  "accounting",
  "other",
] as const;
export type JobCategory = (typeof jobCategories)[number];

export function isJobCategory(value: unknown): value is JobCategory {
  return typeof value === "string" && (jobCategories as readonly string[]).includes(value);
}

/** Texte en plusieurs langues, tel que stocké en base (colonnes jsonb). */
export type Localized = Partial<Record<"ar" | "fr" | "en", string>>;

/** Une ligne de la table `jobs` (colonnes utiles au site public). */
export type JobRow = {
  id: string;
  slug: string;
  category: JobCategory;
  title: Localized;
  description: Localized;
  requirements: Localized;
  benefits: Localized;
  required_documents: Localized;
  country_code: string;
  /** Texte simple en base ; traduit pour les offres d'exemple. */
  city: string | Localized | null;
  positions: number | null;
  experience_min_years: number | null;
  contract_type: string | null;
  salary_text: Localized;
  employer_name: string | null;
  show_employer: boolean;
  deadline: string | null;
  featured: boolean;
  published_at: string | null;
  /** Chemin de l'affiche dans le bucket public « job-posters ». */
  poster_path?: string | null;
  /** Offre d'exemple affichée tant que la base n'est pas branchée. */
  is_sample?: boolean;
};

/** Offre prête à afficher dans une langue donnée. */
export type Job = {
  id: string;
  slug: string;
  category: JobCategory;
  title: string;
  description: string;
  requirements: string[];
  benefits: string[];
  documents: string[];
  countryCode: string;
  city: string | null;
  positions: number | null;
  experienceMinYears: number | null;
  contractType: string | null;
  salary: string | null;
  employer: string | null;
  deadline: string | null;
  featured: boolean;
  publishedAt: string | null;
  /** Adresse publique de l'affiche de l'offre, s'il y en a une. */
  posterUrl: string | null;
  isSample: boolean;
};

const fallbackOrder = ["ar", "fr", "en"] as const;

/** Choisit la langue demandée, sinon la première disponible. */
export function pick(value: Localized | null | undefined, locale: string): string {
  if (!value) return "";
  const wanted = value[locale as keyof Localized];
  if (wanted?.trim()) return wanted.trim();
  for (const l of fallbackOrder) {
    if (value[l]?.trim()) return value[l]!.trim();
  }
  return "";
}

/** Une ligne par élément de liste (saisie dans un champ texte côté admin). */
function lines(value: Localized, locale: string): string[] {
  return pick(value, locale)
    .split("\n")
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

export function localizeJob(row: JobRow, locale: string): Job {
  return {
    id: row.id,
    slug: row.slug,
    category: row.category,
    title: pick(row.title, locale),
    description: pick(row.description, locale),
    requirements: lines(row.requirements, locale),
    benefits: lines(row.benefits, locale),
    documents: lines(row.required_documents, locale),
    countryCode: row.country_code,
    city: (typeof row.city === "string" ? row.city : pick(row.city, locale)) || null,
    positions: row.positions,
    experienceMinYears: row.experience_min_years,
    contractType: row.contract_type,
    salary: pick(row.salary_text, locale) || null,
    employer: row.show_employer ? row.employer_name : null,
    deadline: row.deadline,
    featured: row.featured,
    publishedAt: row.published_at,
    posterUrl: posterUrl(row.poster_path),
    isSample: Boolean(row.is_sample),
  };
}

/** Adresse publique d'une affiche (bucket public « job-posters »). */
export function posterUrl(path: string | null | undefined): string | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!path || !base) return null;
  return `${base}/storage/v1/object/public/job-posters/${path}`;
}

/** Nom du pays dans la langue de la page (Intl, sans dépendance). */
/** Destination sans pays fixe (code « ZZ »), par exemple à bord de navires de croisière. */
const international: Record<string, string> = { fr: "International", en: "International", ar: "دولي" };

export function countryName(code: string, locale: string): string {
  if (code.toUpperCase() === "ZZ") return international[locale] ?? international.fr;
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

export type JobFilters = { q?: string; category?: string; country?: string };

export function filterJobs(jobs: Job[], filters: JobFilters, locale: string): Job[] {
  const q = filters.q?.trim().toLocaleLowerCase(locale);
  return jobs.filter((job) => {
    if (filters.category && job.category !== filters.category) return false;
    if (filters.country && job.countryCode !== filters.country) return false;
    if (q) {
      const haystack = [job.title, job.description, job.city ?? "", ...job.requirements]
        .join(" ")
        .toLocaleLowerCase(locale);
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

/** « Ville, Pays » avec la virgule de la langue (« ، » en arabe). */
export function formatPlace(city: string | null, countryCode: string, locale: string): string {
  return [city, countryName(countryCode, locale)].filter(Boolean).join(locale === "ar" ? "، " : ", ");
}
