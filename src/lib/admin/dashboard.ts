import "server-only";
import { createClient } from "@/lib/supabase/server";
import { listApplications } from "./applications";
import { assertStaff } from "./auth";
import { unhandledCounts } from "./messages";

/** Chiffres du tableau de bord. */
export async function dashboardData() {
  await assertStaff();
  const supabase = await createClient();
  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
  const today = new Date().toISOString().slice(0, 10);
  const head = { count: "exact" as const, head: true };

  const [newApps, weekApps, published, messages, latest, expiredApps, expiredMessages] = await Promise.all([
    supabase.from("applications").select("*", head).eq("status", "received"),
    supabase.from("applications").select("*", head).gte("created_at", weekAgo),
    supabase.from("jobs").select("*", head).eq("status", "published"),
    unhandledCounts(),
    listApplications({ page: 1 }),
    supabase.from("applications").select("*", head).lt("delete_after", today),
    supabase.from("contact_messages").select("*", head).lt("delete_after", today),
  ]);

  return {
    newApplications: newApps.count ?? 0,
    weekApplications: weekApps.count ?? 0,
    publishedJobs: published.count ?? 0,
    messages,
    latest: latest.items.slice(0, 6),
    expiredApplications: expiredApps.count ?? 0,
    expiredMessages: expiredMessages.count ?? 0,
  };
}
