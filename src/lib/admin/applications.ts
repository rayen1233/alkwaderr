import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Localized } from "@/lib/jobs/types";
import { assertStaff } from "./auth";
import type { ApplicationStatus } from "./labels";

export type ApplicationListItem = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  profession: string;
  governorate: string | null;
  experience_years: string;
  status: ApplicationStatus;
  created_at: string;
  job: { id: string; title: Localized } | null;
};

export type ApplicationDetail = ApplicationListItem & {
  qualifications: string;
  skills: string | null;
  cv_path: string;
  internal_notes: string | null;
  locale: string;
  consent_at: string;
  delete_after: string;
  updated_at: string;
};

export type ApplicationEvent = {
  id: number;
  action: string;
  details: Record<string, unknown>;
  created_at: string;
  actor: { full_name: string | null } | null;
};

export type ApplicationFilters = {
  status?: ApplicationStatus;
  job?: string; // id d'offre, ou "spontaneous"
  q?: string;
  page?: number;
};

export const PAGE_SIZE = 25;
const uuid = /^[0-9a-f-]{36}$/i;

export async function listApplications(filters: ApplicationFilters) {
  await assertStaff();
  const supabase = await createClient();
  const page = Math.max(1, filters.page ?? 1);

  let query = supabase
    .from("applications")
    .select("id, full_name, email, phone, profession, governorate, experience_years, status, created_at, job:jobs(id, title)", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (filters.status) query = query.eq("status", filters.status);
  if (filters.job === "spontaneous") query = query.is("job_id", null);
  else if (filters.job && uuid.test(filters.job)) query = query.eq("job_id", filters.job);
  if (filters.q) {
    // Recherche simple sur le nom, l'e-mail, le téléphone et le métier.
    const q = filters.q.replace(/[%,()*\\]/g, " ").trim().slice(0, 80);
    if (q) query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%,phone.ilike.%${q}%,profession.ilike.%${q}%`);
  }

  const { data, count, error } = await query;
  if (error) throw new Error(error.message);
  return { items: (data ?? []) as unknown as ApplicationListItem[], total: count ?? 0, page };
}

export async function getApplication(id: string) {
  await assertStaff();
  if (!uuid.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("applications")
    .select("*, job:jobs(id, title)")
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;

  const { data: events } = await supabase
    .from("application_events")
    .select("id, action, details, created_at, actor_id")
    .eq("application_id", id)
    .order("created_at", { ascending: false })
    .limit(50);

  // Noms des membres de l'équipe pour le journal
  const actorIds = [...new Set((events ?? []).map((e) => e.actor_id).filter(Boolean))] as string[];
  const names = new Map<string, string | null>();
  if (actorIds.length) {
    const { data: people } = await supabase.from("profiles").select("id, full_name").in("id", actorIds);
    for (const p of people ?? []) names.set(p.id, p.full_name);
  }

  return {
    application: data as unknown as ApplicationDetail,
    events: (events ?? []).map((e) => ({
      id: e.id,
      action: e.action,
      details: e.details ?? {},
      created_at: e.created_at,
      actor: e.actor_id ? { full_name: names.get(e.actor_id) ?? null } : null,
    })) as ApplicationEvent[],
  };
}

/** Offres pour le filtre (id + titre). */
export async function jobChoices() {
  await assertStaff();
  const supabase = await createClient();
  const { data } = await supabase.from("jobs").select("id, title, status").order("updated_at", { ascending: false }).limit(200);
  return (data ?? []) as { id: string; title: Localized; status: string }[];
}

export async function countByStatus() {
  await assertStaff();
  const supabase = await createClient();
  const { data } = await supabase.from("applications").select("status");
  const counts: Record<string, number> = {};
  for (const row of data ?? []) counts[row.status] = (counts[row.status] ?? 0) + 1;
  return counts;
}
