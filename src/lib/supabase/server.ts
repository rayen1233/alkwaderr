import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseEnv } from "./env";

/**
 * Client Supabase côté serveur, au nom de l'utilisateur connecté
 * (équipe Alkwader ou entreprise). Les règles d'accès (RLS) s'appliquent.
 */
export async function createClient() {
  const cookieStore = await cookies();
  const { url, publishableKey } = supabaseEnv();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Appelé depuis un composant serveur : les cookies ne peuvent pas être écrits ici.
          // Le rafraîchissement de session sera fait dans le proxy une fois l'authentification branchée.
        }
      },
    },
  });
}
