"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { assertStaff } from "./auth";

/**
 * Supprime les candidatures (et leurs CV) et les messages dont la durée de
 * conservation est dépassée, comme annoncé dans la politique de confidentialité.
 * Réservé aux administrateurs.
 */
export async function purgeExpired() {
  const staff = await assertStaff();
  if (staff.role !== "admin") throw new Error("Réservé aux administrateurs");
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data: expired, error } = await supabase
    .from("applications")
    .select("id, cv_path, extra_paths")
    .lt("delete_after", today)
    .limit(500);
  if (error) throw new Error(error.message);

  if (expired?.length) {
    const files = expired.flatMap((a) => [a.cv_path, ...(a.extra_paths ?? [])]).filter(Boolean);
    if (files.length) {
      const { error: storageError } = await supabase.storage.from("cvs").remove(files);
      if (storageError) throw new Error(storageError.message);
    }
    const { error: deleteError } = await supabase
      .from("applications")
      .delete()
      .in("id", expired.map((a) => a.id));
    if (deleteError) throw new Error(deleteError.message);
  }

  const { error: messagesError } = await supabase.from("contact_messages").delete().lt("delete_after", today);
  if (messagesError) throw new Error(messagesError.message);
  refresh();
}
