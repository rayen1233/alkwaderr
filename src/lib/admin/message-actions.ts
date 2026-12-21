"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { assertStaff } from "./auth";

function id(formData: FormData) {
  const value = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(value)) throw new Error("Message invalide");
  return value;
}

export async function setMessageHandled(formData: FormData) {
  await assertStaff();
  const supabase = await createClient();
  const { error } = await supabase
    .from("contact_messages")
    .update({ handled: formData.get("handled") === "1" })
    .eq("id", id(formData));
  if (error) throw new Error(error.message);
  refresh();
}

export async function deleteMessage(formData: FormData) {
  await assertStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").delete().eq("id", id(formData));
  if (error) throw new Error(error.message);
  refresh();
}
