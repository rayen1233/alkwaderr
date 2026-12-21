import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { JobRow, Localized } from "@/lib/jobs/types";
import { assertStaff } from "./auth";
import type { JobStatus } from "./labels";

export type AdminJob = JobRow & {
  status: JobStatus;
  created_at: string;
  updated_at: string;
  applications?: { count: number }[];
};

/** Offres pour l'admin (tous statuts), avec le nombre de candidatures. */
export async function listJobs(status?: JobStatus): Promise<AdminJob[]> {
  await assertStaff();
  const supabase = await createClient();
  let query = supabase
    .from("jobs")
    .select("*, applications(count)")
    .order("updated_at", { ascending: false });
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminJob[];
}

export async function getJob(id: string): Promise<AdminJob | null> {
  await assertStaff();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("jobs").select("*, applications(count)").eq("id", id).maybeSingle();
  return (data as AdminJob) ?? null;
}

/** Titre à afficher dans l'admin : français, sinon arabe, sinon anglais. */
export function adminTitle(title: Localized | null | undefined) {
  return title?.fr?.trim() || title?.ar?.trim() || title?.en?.trim() || "(sans titre)";
}

/** Valeurs du formulaire d'édition à partir d'une offre (texte uniquement). */
export function jobToDefaults(job: AdminJob): Record<string, string> {
  const d: Record<string, string> = {
    category: job.category,
    country_code: job.country_code,
    city: typeof job.city === "string" ? job.city : "",
    positions: job.positions?.toString() ?? "",
    experience_min_years: job.experience_min_years?.toString() ?? "",
    contract_type: job.contract_type ?? "",
    deadline: job.deadline ?? "",
    employer_name: job.employer_name ?? "",
    show_employer: job.show_employer ? "on" : "",
    featured: job.featured ? "on" : "",
    status: job.status,
    social_caption: (job as AdminJob & { social_caption?: string | null }).social_caption ?? "",
  };
  for (const name of ["title", "description", "requirements", "benefits", "required_documents", "salary_text"] as const) {
    for (const l of ["fr", "ar", "en"] as const) d[`${name}_${l}`] = job[name]?.[l] ?? "";
  }
  return d;
}

export type SocialPost = {
  network: "facebook" | "instagram";
  status: "pending" | "published" | "failed" | "skipped";
  permalink: string | null;
  error: string | null;
  updated_at: string;
};

/** État des publications Facebook / Instagram d'une offre. */
export async function getSocialPosts(jobId: string): Promise<SocialPost[]> {
  await assertStaff();
  const supabase = await createClient();
  const { data } = await supabase
    .from("job_social_posts")
    .select("network, status, permalink, error, updated_at")
    .eq("job_id", jobId);
  return (data ?? []) as SocialPost[];
}
