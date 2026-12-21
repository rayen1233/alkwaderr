import "server-only";
import { createClient } from "@/lib/supabase/server";
import { assertStaff } from "./auth";

export type MessageKind = "contact" | "employer_request";

export type ContactMessage = {
  id: string;
  kind: MessageKind | "consultation";
  full_name: string;
  email: string;
  phone: string | null;
  company: string | null;
  country: string | null;
  message: string;
  locale: string;
  handled: boolean;
  created_at: string;
};

export async function listMessages({ kind, handled }: { kind?: MessageKind; handled?: boolean }) {
  await assertStaff();
  const supabase = await createClient();
  let query = supabase
    .from("contact_messages")
    .select("id, kind, full_name, email, phone, company, country, message, locale, handled, created_at")
    .order("handled", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(200);
  if (kind) query = query.eq("kind", kind);
  if (handled !== undefined) query = query.eq("handled", handled);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as ContactMessage[];
}

/** Messages non traités, par type (pour le menu et le tableau de bord). */
export async function unhandledCounts() {
  await assertStaff();
  const supabase = await createClient();
  const { data } = await supabase.from("contact_messages").select("kind").eq("handled", false);
  const counts = { contact: 0, employer_request: 0 };
  for (const row of data ?? []) {
    if (row.kind === "employer_request") counts.employer_request++;
    else counts.contact++;
  }
  return counts;
}
