"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { imageKind } from "@/lib/images";
import { createClient } from "@/lib/supabase/server";
import { assertStaff } from "./auth";

const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const uuid = /^[0-9a-f-]{36}$/i;

export type ClientFormState = { error: string | null; attempt?: number; values?: Record<string, string> };

const str = (fd: FormData, name: string) => {
  const v = fd.get(name);
  return typeof v === "string" ? v.trim() : "";
};

function failure(fd: FormData, error: string): ClientFormState {
  const values: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === "string" && !k.startsWith("$")) values[k] = v;
  return { error, values, attempt: Date.now() };
}

/** Ajoute ou modifie un client (nom, site, pays, logo, visibilité). */
export async function saveClient(_prev: ClientFormState, fd: FormData): Promise<ClientFormState> {
  await assertStaff();
  const id = str(fd, "id");
  const name = str(fd, "name");
  let website = str(fd, "website");
  const country = str(fd, "country_code").toUpperCase();

  if (!name) return failure(fd, "Indiquez le nom du client.");
  if (name.length > 120) return failure(fd, "Nom trop long (120 caractères maximum).");
  if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`;
  if (website) {
    try {
      new URL(website);
    } catch {
      return failure(fd, "Adresse du site invalide.");
    }
  }
  if (country && !/^[A-Z]{2}$/.test(country)) return failure(fd, "Pays invalide.");

  let logo: { bytes: Uint8Array; ext: string; mime: string } | null = null;
  const file = fd.get("logo");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_LOGO_BYTES) return failure(fd, "Logo trop lourd : 2 Mo maximum.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const kind = imageKind(bytes);
    if (!kind) return failure(fd, "Format de logo accepté : PNG, JPG ou WebP.");
    logo = { bytes, ...kind };
  }

  const supabase = await createClient();
  const row = { name, website: website || null, country_code: country || null, visible: fd.get("visible") === "on" };

  let clientId = id;
  let oldLogo: string | null = null;
  if (id) {
    if (!uuid.test(id)) return failure(fd, "Client invalide.");
    const { data: current } = await supabase.from("clients").select("logo_path").eq("id", id).maybeSingle();
    if (!current) return failure(fd, "Ce client n'existe plus.");
    oldLogo = current.logo_path;
    const { error } = await supabase.from("clients").update(row).eq("id", id);
    if (error) return failure(fd, `Enregistrement impossible : ${error.message}`);
  } else {
    // Nouveau client : placé à la fin de la liste
    const { data: last } = await supabase.from("clients").select("sort_order").order("sort_order", { ascending: false }).limit(1);
    const { data, error } = await supabase
      .from("clients")
      .insert({ ...row, sort_order: (last?.[0]?.sort_order ?? 0) + 10 })
      .select("id")
      .single();
    if (error) return failure(fd, `Enregistrement impossible : ${error.message}`);
    clientId = data.id;
  }

  if (logo) {
    const path = `${clientId}/${crypto.randomUUID()}.${logo.ext}`;
    const { error } = await supabase.storage
      .from("client-logos")
      .upload(path, logo.bytes, { contentType: logo.mime, cacheControl: "31536000", upsert: false });
    if (error) return failure(fd, `Client enregistré, mais le logo n'a pas pu être envoyé : ${error.message}`);
    await supabase.from("clients").update({ logo_path: path }).eq("id", clientId);
    if (oldLogo) await supabase.storage.from("client-logos").remove([oldLogo]);
  }

  updateTag("clients");
  redirect("/admin/clients?saved=1");
}

export async function toggleClient(fd: FormData) {
  await assertStaff();
  const id = str(fd, "id");
  if (!uuid.test(id)) throw new Error("Client invalide");
  const supabase = await createClient();
  await supabase.from("clients").update({ visible: fd.get("visible") === "1" }).eq("id", id);
  updateTag("clients");
  refresh();
}

/** Monte ou descend un client d'un cran dans l'ordre d'affichage. */
export async function moveClient(fd: FormData) {
  await assertStaff();
  const id = str(fd, "id");
  const direction = str(fd, "direction") === "up" ? -1 : 1;
  const supabase = await createClient();
  const { data } = await supabase.from("clients").select("id, sort_order").order("sort_order").order("created_at");
  const list = data ?? [];
  const i = list.findIndex((c) => c.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  // Renumérote toute la liste (10, 20, 30…) pour garder un ordre propre
  await Promise.all(list.map((c, k) => supabase.from("clients").update({ sort_order: (k + 1) * 10 }).eq("id", c.id)));
  updateTag("clients");
  refresh();
}

export async function deleteClient(fd: FormData) {
  await assertStaff();
  const id = str(fd, "id");
  if (!uuid.test(id)) throw new Error("Client invalide");
  const supabase = await createClient();
  const { data } = await supabase.from("clients").delete().eq("id", id).select("logo_path");
  const logo = data?.[0]?.logo_path;
  if (logo) await supabase.storage.from("client-logos").remove([logo]);
  updateTag("clients");
  redirect("/admin/clients");
}
