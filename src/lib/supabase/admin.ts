import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "./env";

/**
 * Client avec la clé secrète : contourne les règles d'accès.
 * Réservé au serveur, pour des opérations précises et validées
 * (enregistrer une candidature anonyme, générer un lien temporaire vers un CV…).
 * Ne jamais l'importer dans un composant client.
 */
export function createAdminClient() {
  const { url, secretKey } = supabaseEnv({ requireSecret: true });

  return createClient(url, secretKey!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
