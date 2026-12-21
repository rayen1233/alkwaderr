// Libellés français de l'espace admin (l'équipe travaille en français).
import fr from "../../../messages/fr.json";
import { governorates } from "@/lib/governorates";
import { jobCategories } from "@/lib/jobs/types";
import { searchCountries } from "@/lib/site";

export const applicationStatuses = ["received", "reviewing", "shortlisted", "forwarded", "closed"] as const;
export type ApplicationStatus = (typeof applicationStatuses)[number];

export const applicationStatusLabel: Record<ApplicationStatus, string> = {
  received: "Nouvelle",
  reviewing: "En cours d'étude",
  shortlisted: "Présélectionnée",
  forwarded: "Transmise à l'employeur",
  closed: "Clôturée",
};

export const applicationStatusTone: Record<ApplicationStatus, string> = {
  received: "bg-rose-100 text-rose-700",
  reviewing: "bg-gold-100 text-gold-700",
  shortlisted: "bg-navy-100 text-navy-900",
  forwarded: "bg-emerald-100 text-emerald-800",
  closed: "bg-sand-200 text-muted",
};

export const jobStatuses = ["draft", "published", "archived"] as const;
export type JobStatus = (typeof jobStatuses)[number];

export const jobStatusLabel: Record<JobStatus, string> = {
  draft: "Brouillon",
  published: "Publiée",
  archived: "Archivée",
};

export const jobStatusTone: Record<JobStatus, string> = {
  draft: "bg-sand-200 text-muted",
  published: "bg-emerald-100 text-emerald-800",
  archived: "bg-navy-100 text-navy-700",
};

export const categoryLabel = fr.categories as Record<string, string>;
export const experienceLabel = fr.apply.experienceOptions as Record<string, string>;
export const qualificationLabel = fr.apply.qualificationOptions as Record<string, string>;

export function governorateLabel(id: string | null) {
  if (!id) return "—";
  if (id === "abroad") return "Hors de Tunisie";
  return governorates.find((g) => g.id === id)?.fr ?? id;
}

export const eventLabel: Record<string, string> = {
  status_change: "Statut modifié",
  cv_view: "CV consulté",
  cv_download: "CV téléchargé",
  note: "Notes modifiées",
  forwarded: "Transmise",
};

const dateTime = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Tunis" });
const dateOnly = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Africa/Tunis" });
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
export const formatDate = (iso: string) => dateOnly.format(new Date(iso));


const regionFr = new Intl.DisplayNames(["fr"], { type: "region" });
export const countryLabel = (code: string) => (code === "ZZ" ? "International (sans pays fixe)" : (regionFr.of(code) ?? code));

export const categoryOptions = jobCategories.map((c) => ({ value: c, label: categoryLabel[c] ?? c }));
export const countryOptions = searchCountries.map((c) => ({ value: c, label: countryLabel(c) }));
