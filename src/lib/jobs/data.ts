import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { isSupabaseConfigured, supabaseEnv } from "@/lib/supabase/env";
import { sampleJobRows } from "./sample";
import { type Job, type JobRow, localizeJob } from "./types";

const columns =
  "id, slug, category, title, description, requirements, benefits, required_documents, country_code, city, positions, experience_min_years, contract_type, salary_text, employer_name, show_employer, deadline, featured, published_at, poster_path";

/**
 * Offres publiées, mises en cache quelques minutes (tag « jobs » pour
 * rafraîchir immédiatement après une publication depuis l'admin).
 * Sans Supabase configuré : offres d'exemple.
 */
async function getPublishedJobRows(): Promise<JobRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("jobs");

  if (!isSupabaseConfigured()) return sampleJobRows;

  const { url, publishableKey } = supabaseEnv();
  // Client anonyme sans cookies : seules les offres publiées sont lisibles (RLS).
  const supabase = createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase
    .from("jobs")
    .select(columns)
    .eq("status", "published")
    .order("featured", { ascending: false })
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Lecture des offres impossible :", error.message);
    return [];
  }
  // Offres dont la date limite est passée : masquées (date lue dans le cache).
  const today = new Date().toISOString().slice(0, 10);
  return ((data ?? []) as JobRow[]).filter((r) => !r.deadline || r.deadline >= today);
}

export async function getJobs(locale: string): Promise<Job[]> {
  const rows = await getPublishedJobRows();
  return rows.map((r) => localizeJob(r, locale));
}

export async function getJobBySlug(slug: string, locale: string): Promise<Job | null> {
  const rows = await getPublishedJobRows();
  const row = rows.find((r) => r.slug === slug);
  return row ? localizeJob(row, locale) : null;
}

export async function getJobSlugs(): Promise<string[]> {
  const rows = await getPublishedJobRows();
  return rows.map((r) => r.slug);
}
