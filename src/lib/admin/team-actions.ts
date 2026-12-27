"use server";

import { refresh } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { assertStaff } from "./auth";
import { teamRoles, type TeamRole } from "./team";

const uuid = /^[0-9a-f-]{36}$/i;

/** Change le rôle et le nom affiché d'un compte. Réservé aux administrateurs. */
export async function updateMember(formData: FormData) {
  const staff = await assertStaff();
  if (staff.role !== "admin") throw new Error("Réservé aux administrateurs");

  const id = String(formData.get("id") ?? "");
  if (!uuid.test(id)) throw new Error("Compte invalide");
  const role = String(formData.get("role") ?? "") as TeamRole;
  if (!teamRoles.includes(role)) throw new Error("Rôle invalide");
  const name = String(formData.get("name") ?? "").trim().slice(0, 120);

  // Un administrateur ne peut pas retirer ses propres droits : il resterait bloqué dehors.
  if (id === staff.id && role !== "admin") throw new Error("Vous ne pouvez pas retirer vos propres droits d'administrateur");

  const db = createAdminClient();
  const { error } = await db.from("profiles").upsert({ id, role, full_name: name || null });
  if (error) throw new Error(error.message);
  refresh();
}
