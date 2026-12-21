import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { publicFileUrl } from "@/lib/images";
import { isSupabaseConfigured, supabaseEnv } from "@/lib/supabase/env";

export type Client = {
  id: string;
  name: string;
  logoUrl: string | null;
  website: string | null;
  countryCode: string | null;
};

/** Clients visibles, dans l'ordre choisi dans l'admin (cache rafraîchi à chaque modification). */
export async function getClients(): Promise<Client[]> {
  "use cache";
  cacheTag("clients");

  if (!isSupabaseConfigured()) {
    cacheLife("hours");
    return [];
  }
  const { url, publishableKey } = supabaseEnv();
  const supabase = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supabase
    .from("clients")
    .select("id, name, logo_path, website, country_code")
    .eq("visible", true)
    .order("sort_order")
    .order("created_at");
  if (error) {
    // Erreur passagère : on retente vite plutôt que de masquer les clients pendant des heures.
    cacheLife("minutes");
    console.error("Lecture des clients impossible :", error.message);
    return [];
  }
  cacheLife("hours");
  return (data ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    logoUrl: publicFileUrl("client-logos", c.logo_path),
    website: c.website,
    countryCode: c.country_code,
  }));
}
