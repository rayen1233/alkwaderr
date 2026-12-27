import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Staff } from "./auth";

export const teamRoles = ["admin", "recruiter", "employer"] as const;
export type TeamRole = (typeof teamRoles)[number];

export const teamRoleLabel: Record<TeamRole, string> = {
  admin: "Administrateur",
  recruiter: "Recruteur",
  employer: "Sans accès à l'admin",
};

export type TeamMember = {
  id: string;
  email: string;
  name: string | null;
  role: TeamRole;
  createdAt: string;
  lastSignInAt: string | null;
  confirmed: boolean;
};

export const isAdmin = (staff: Staff) => staff.role === "admin";

/**
 * Tous les comptes (Supabase Auth + rôle du profil).
 * Lu avec la clé secrète : la page qui l'appelle doit avoir vérifié que la personne est administrateur.
 */
export async function listTeam(): Promise<TeamMember[]> {
  const db = createAdminClient();
  const [{ data: auth, error }, { data: profiles }] = await Promise.all([
    db.auth.admin.listUsers({ perPage: 1000 }),
    db.from("profiles").select("id, role, full_name"),
  ]);
  if (error) throw new Error(error.message);
  const byId = new Map((profiles ?? []).map((p) => [p.id as string, p]));

  return auth.users
    .map((u) => {
      const p = byId.get(u.id);
      return {
        id: u.id,
        email: u.email ?? "",
        name: (p?.full_name as string | null) ?? null,
        role: (p?.role as TeamRole) ?? "employer",
        createdAt: u.created_at,
        lastSignInAt: u.last_sign_in_at ?? null,
        confirmed: Boolean(u.email_confirmed_at),
      };
    })
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}
