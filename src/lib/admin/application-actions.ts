"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { assertStaff } from "./auth";
import { applicationStatuses, type ApplicationStatus } from "./labels";

const uuid = /^[0-9a-f-]{36}$/i;

function id(formData: FormData) {
  const value = String(formData.get("id") ?? "");
  if (!uuid.test(value)) throw new Error("Candidature invalide");
  return value;
}

export async function updateApplicationStatus(formData: FormData) {
  const staff = await assertStaff();
  const appId = id(formData);
  const status = String(formData.get("status") ?? "") as ApplicationStatus;
  if (!applicationStatuses.includes(status)) throw new Error("Statut invalide");

  const supabase = await createClient();
  const { data: before } = await supabase.from("applications").select("status").eq("id", appId).single();
  if (!before || before.status === status) return;

  const { error } = await supabase.from("applications").update({ status }).eq("id", appId);
  if (error) throw new Error(error.message);
  await supabase.from("application_events").insert({
    application_id: appId,
    actor_id: staff.id,
    action: status === "forwarded" ? "forwarded" : "status_change",
    details: { from: before.status, to: status },
  });
  refresh();
}

export async function saveApplicationNotes(formData: FormData) {
  const staff = await assertStaff();
  const appId = id(formData);
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 5000);

  const supabase = await createClient();
  const { error } = await supabase.from("applications").update({ internal_notes: notes || null }).eq("id", appId);
  if (error) throw new Error(error.message);
  await supabase.from("application_events").insert({ application_id: appId, actor_id: staff.id, action: "note", details: {} });
  refresh();
}
