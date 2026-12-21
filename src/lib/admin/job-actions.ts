"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isJobCategory } from "@/lib/jobs/types";
import { searchCountries } from "@/lib/site";
import { assertStaff } from "./auth";
import { jobStatuses, type JobStatus } from "./labels";

const langs = ["fr", "ar", "en"] as const;
const localizedFields = {
  title: 160,
  description: 6000,
  requirements: 3000,
  benefits: 3000,
  required_documents: 3000,
  salary_text: 120,
} as const;
type LocalizedField = keyof typeof localizedFields;

export type JobFormState = {
  error: string | null;
  fields: Record<string, string>;
  /** Valeurs saisies, pour remplir à nouveau le formulaire après une erreur. */
  values?: Record<string, string>;
  /** Change à chaque envoi : le formulaire est recréé avec ces valeurs. */
  attempt?: number;
};

function failure(formData: FormData, error: string, fields: Record<string, string> = {}): JobFormState {
  const values: Record<string, string> = {};
  for (const [k, v] of formData.entries()) if (typeof v === "string" && !k.startsWith("$")) values[k] = v;
  return { error, fields, values, attempt: Date.now() };
}

const MAX_POSTER_BYTES = 5 * 1024 * 1024;

/** Reconnaît une image à ses premiers octets (on ne se fie pas au nom du fichier). */
function imageKind(b: Uint8Array): { ext: string; mime: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", mime: "image/png" };
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { ext: "webp", mime: "image/webp" };
  return null;
}

function str(formData: FormData, name: string) {
  const v = formData.get(name);
  return typeof v === "string" ? v.trim() : "";
}

function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

export async function saveJob(_prev: JobFormState, formData: FormData): Promise<JobFormState> {
  const staff = await assertStaff();
  const id = str(formData, "id");
  const fields: Record<string, string> = {};

  // Textes en 3 langues
  const localized = {} as Record<LocalizedField, Record<string, string>>;
  for (const [name, max] of Object.entries(localizedFields) as [LocalizedField, number][]) {
    localized[name] = {};
    for (const l of langs) {
      const value = str(formData, `${name}_${l}`);
      if (value.length > max) fields[`${name}_${l}`] = `${max} caractères maximum.`;
      if (value) localized[name][l] = value;
    }
  }
  if (Object.keys(localized.title).length === 0) fields.title_fr = "Donnez un titre au moins dans une langue.";

  const category = str(formData, "category");
  if (!isJobCategory(category)) fields.category = "Choisissez un secteur.";
  const country = str(formData, "country_code");
  if (!(searchCountries as readonly string[]).includes(country)) fields.country_code = "Choisissez un pays.";
  const status = str(formData, "status") as JobStatus;
  if (!jobStatuses.includes(status)) fields.status = "Statut invalide.";

  const city = str(formData, "city");
  const contract = str(formData, "contract_type");
  const employer = str(formData, "employer_name");
  if (city.length > 80) fields.city = "80 caractères maximum.";
  if (contract.length > 80) fields.contract_type = "80 caractères maximum.";
  if (employer.length > 120) fields.employer_name = "120 caractères maximum.";

  const intOrNull = (name: string, min: number, max: number) => {
    const raw = str(formData, name);
    if (!raw) return null;
    const n = Number(raw);
    if (!Number.isInteger(n) || n < min || n > max) {
      fields[name] = `Nombre entier entre ${min} et ${max}.`;
      return null;
    }
    return n;
  };
  const positions = intOrNull("positions", 1, 10000);
  const experience = intOrNull("experience_min_years", 0, 50);

  const deadline = str(formData, "deadline");
  if (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) fields.deadline = "Date invalide.";

  // Affiche (facultative) : image JPG, PNG ou WebP, 5 Mo maximum
  const posterFile = formData.get("poster");
  let poster: { bytes: Uint8Array; ext: string; mime: string } | null = null;
  if (posterFile instanceof File && posterFile.size > 0) {
    if (posterFile.size > MAX_POSTER_BYTES) fields.poster = "Image trop lourde : 5 Mo maximum.";
    else {
      const bytes = new Uint8Array(await posterFile.arrayBuffer());
      const kind = imageKind(bytes);
      if (!kind) fields.poster = "Format accepté : JPG, PNG ou WebP.";
      else poster = { bytes, ...kind };
    }
  }

  if (Object.keys(fields).length > 0) return failure(formData, "Certains champs sont à corriger.", fields);

  const supabase = await createClient();
  const row = {
    category,
    country_code: country,
    status,
    title: localized.title,
    description: localized.description,
    requirements: localized.requirements,
    benefits: localized.benefits,
    required_documents: localized.required_documents,
    salary_text: localized.salary_text,
    city: city || null,
    contract_type: contract || null,
    employer_name: employer || null,
    show_employer: formData.get("show_employer") === "on",
    featured: formData.get("featured") === "on",
    positions,
    experience_min_years: experience,
    deadline: deadline || null,
  };

  let savedId = id;
  if (id) {
    const { data: existing } = await supabase.from("jobs").select("published_at").eq("id", id).maybeSingle();
    if (!existing) return failure(formData, "Cette offre n'existe plus.");
    const { error } = await supabase
      .from("jobs")
      .update({ ...row, published_at: status === "published" && !existing.published_at ? new Date().toISOString() : existing.published_at })
      .eq("id", id);
    if (error) return failure(formData, `Enregistrement impossible : ${error.message}`);
  } else {
    const base = slugify(localized.title.fr || localized.title.en || "") || "offre";
    const slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
    const { data, error } = await supabase
      .from("jobs")
      .insert({ ...row, slug, created_by: staff.id, published_at: status === "published" ? new Date().toISOString() : null })
      .select("id")
      .single();
    if (error) return failure(formData, `Enregistrement impossible : ${error.message}`);
    savedId = data.id;
  }

  const removePoster = formData.get("remove_poster") === "on";
  if (poster || removePoster) {
    const { data: current } = await supabase.from("jobs").select("poster_path").eq("id", savedId).single();
    let newPath: string | null = null;
    if (poster) {
      newPath = `${savedId}/${crypto.randomUUID()}.${poster.ext}`;
      const { error } = await supabase.storage
        .from("job-posters")
        .upload(newPath, poster.bytes, { contentType: poster.mime, cacheControl: "31536000", upsert: false });
      if (error) {
        updateTag("jobs");
        return failure(formData, `Offre enregistrée, mais l'affiche n'a pas pu être envoyée : ${error.message}`);
      }
    }
    await supabase.from("jobs").update({ poster_path: newPath }).eq("id", savedId);
    if (current?.poster_path) await supabase.storage.from("job-posters").remove([current.poster_path]);
  }

  updateTag("jobs"); // le site public affiche tout de suite la nouvelle version
  redirect(`/admin/jobs/${savedId}?saved=1`);
}

export async function deleteJob(formData: FormData) {
  await assertStaff();
  const id = str(formData, "id");
  const supabase = await createClient();
  // Seuls les brouillons se suppriment ; une offre publiée s'archive (on garde l'historique).
  const { data, error } = await supabase.from("jobs").delete().eq("id", id).eq("status", "draft").select("poster_path");
  if (error) throw new Error(error.message);
  const paths = (data ?? []).map((j) => j.poster_path).filter(Boolean) as string[];
  if (paths.length) await supabase.storage.from("job-posters").remove(paths);
  updateTag("jobs");
  redirect("/admin/jobs");
}
