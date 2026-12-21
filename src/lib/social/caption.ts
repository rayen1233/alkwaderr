import { countryName, type JobRow } from "@/lib/jobs/types";
import { siteUrl } from "@/lib/site-url";

const hashtags: Record<string, string> = {
  health: "#Santé #Infirmier #صحة",
  engineering: "#Ingénieur #هندسة",
  hospitality: "#Hôtellerie #فندقة",
  teaching: "#Enseignement #تعليم",
  fitness: "#Sport #رياضة",
  beauty: "#Coiffure #تجميل",
  technical: "#MétiersTechniques #مهن_فنية",
  accounting: "#Comptabilité #محاسبة",
  other: "",
};

const country = (code: string, locale: "ar" | "fr") => countryName(code, locale);

/** Lien public vers l'offre : le site choisit la langue du visiteur. */
export const jobLink = (slug: string) => `${siteUrl()}/jobs/${slug}`;

/**
 * Texte de la publication, en arabe puis en français
 * (Instagram : 2 200 caractères et 30 hashtags au maximum).
 */
export function buildCaption(job: Pick<JobRow, "slug" | "title" | "city" | "country_code" | "positions" | "category">): string {
  const city = typeof job.city === "string" ? job.city : job.city?.fr ?? null;
  const ar = job.title.ar?.trim();
  const fr = job.title.fr?.trim() || job.title.en?.trim();

  const blocks: string[] = ["📢 عرض عمل | Offre d'emploi"];
  if (ar) {
    blocks.push(
      [
        `✨ ${ar}`,
        `📍 ${[city, country(job.country_code, "ar")].filter(Boolean).join("، ")}`,
        job.positions ? `👥 عدد المناصب: ${job.positions}` : null,
      ]
        .filter(Boolean)
        .join("\n"),
    );
  }
  if (fr) {
    blocks.push(
      [
        `✨ ${fr}`,
        `📍 ${[city, country(job.country_code, "fr")].filter(Boolean).join(", ")}`,
        job.positions ? `👥 Postes : ${job.positions}` : null,
      ]
        .filter(Boolean)
        .join("\n"),
    );
  }
  blocks.push("✅ التقديم مجاني | Candidature 100 % gratuite");
  blocks.push(`👉 قدّم الآن | Postulez ici :\n${jobLink(job.slug)}`);
  blocks.push(`#كوادر_للتوظيف #توظيف #عمل_بالخارج #تونس #Alkwader #Emploi #Tunisie ${hashtags[job.category] ?? ""}`.trim());

  return blocks.join("\n\n").slice(0, 2200);
}
