import "server-only";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type Staff = {
  id: string;
  email: string;
  name: string;
  role: "admin" | "recruiter";
};

/**
 * Membre de l'équipe connecté, ou null. Lu une seule fois par requête.
 * Toute page ou action de l'admin passe par ici : c'est la couche d'accès aux données.
 */
export const getStaff = cache(async (): Promise<Staff | null> => {
  // Session vérifiée à chaque requête (Supabase lit l'heure pour l'expiration du jeton).
  await io();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return null;

  const { data: profile } = await supabase.from("profiles").select("role, full_name").eq("id", userId).maybeSingle();
  if (!profile || (profile.role !== "admin" && profile.role !== "recruiter")) return null;

  const email = typeof claims.claims.email === "string" ? claims.claims.email : "";
  return { id: userId, email, name: profile.full_name || email, role: profile.role };
});

/** Pour les pages : renvoie vers la connexion si la personne n'est pas de l'équipe. */
export async function requireStaff(): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login?error=forbidden");
  return staff;
}

/** Pour les actions serveur : lève une erreur si la personne n'est pas de l'équipe. */
export async function assertStaff(): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) throw new Error("Accès refusé");
  return staff;
}
