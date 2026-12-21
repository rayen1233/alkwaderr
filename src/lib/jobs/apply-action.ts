"use server";

import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { routing } from "@/i18n/routing";
import { experienceKeys, governorateIds, qualificationKeys } from "@/lib/governorates";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { experienceLabel, governorateLabel } from "@/lib/admin/labels";
import { sendEmail, teamEmail } from "@/lib/email/send";
import { applicationReceived, teamNewApplication } from "@/lib/email/templates";
import { getJobBySlug } from "./data";
import { type ApplyErrorCode, type ApplyField, type ApplyState, MAX_CV_BYTES } from "./apply-state";

// Formats de CV acceptés, vérifiés par leur contenu (pas seulement l'extension).
const fileKinds = [
  { ext: "pdf", mime: "application/pdf", magic: [0x25, 0x50, 0x44, 0x46] }, // %PDF
  { ext: "docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", magic: [0x50, 0x4b, 0x03, 0x04] },
  { ext: "doc", mime: "application/msword", magic: [0xd0, 0xcf, 0x11, 0xe0] },
  { ext: "jpg", mime: "image/jpeg", magic: [0xff, 0xd8, 0xff] },
  { ext: "jpeg", mime: "image/jpeg", magic: [0xff, 0xd8, 0xff] },
  { ext: "png", mime: "image/png", magic: [0x89, 0x50, 0x4e, 0x47] },
];

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function text(formData: FormData, name: string) {
  const v = formData.get(name);
  return typeof v === "string" ? v.trim() : "";
}

export async function submitApplication(_prev: ApplyState, formData: FormData): Promise<ApplyState> {
  // Piège à robots : champ invisible pour les humains. On fait semblant d'accepter.
  if (text(formData, "website")) return { status: "success" };

  const values = {
    fullName: text(formData, "fullName"),
    email: text(formData, "email").toLowerCase(),
    phone: text(formData, "phone"),
    governorate: text(formData, "governorate"),
    profession: text(formData, "profession"),
    experienceYears: text(formData, "experienceYears"),
    qualifications: text(formData, "qualifications"),
    skills: text(formData, "skills"),
  };
  const jobSlug = text(formData, "job");
  const localeInput = text(formData, "locale");
  const locale = (routing.locales as readonly string[]).includes(localeInput) ? localeInput : routing.defaultLocale;
  const consent = formData.get("consent") === "on";
  const cv = formData.get("cv");

  // ── Vérification des champs ──
  const fields: Partial<Record<ApplyField, ApplyErrorCode>> = {};
  const need = (key: keyof typeof values, max: number) => {
    if (!values[key]) fields[key] = "required";
    else if (values[key].length > max) fields[key] = "tooLong";
  };
  need("fullName", 120);
  need("email", 200);
  need("phone", 30);
  need("profession", 120);
  if (values.skills.length > 1500) fields.skills = "tooLong";
  if (!fields.email && !emailRe.test(values.email)) fields.email = "email";
  const digits = values.phone.replace(/\D/g, "");
  if (!fields.phone && (!/^[+\d\s().-]+$/.test(values.phone) || digits.length < 8 || digits.length > 15)) {
    fields.phone = "phone";
  }
  if (values.governorate && !governorateIds.includes(values.governorate)) fields.governorate = "required";
  if (!(experienceKeys as readonly string[]).includes(values.experienceYears)) fields.experienceYears = "required";
  if (!(qualificationKeys as readonly string[]).includes(values.qualifications)) fields.qualifications = "required";
  if (!consent) fields.consent = "consent";

  let fileKind: (typeof fileKinds)[number] | undefined;
  let bytes: Uint8Array | undefined;
  if (!(cv instanceof File) || cv.size === 0) {
    fields.cv = "fileMissing";
  } else if (cv.size > MAX_CV_BYTES) {
    fields.cv = "fileSize";
  } else {
    const ext = cv.name.split(".").pop()?.toLowerCase() ?? "";
    bytes = new Uint8Array(await cv.arrayBuffer());
    fileKind = fileKinds.find((k) => k.ext === ext && k.magic.every((b, i) => bytes![i] === b));
    if (!fileKind) fields.cv = "fileType";
  }

  if (Object.keys(fields).length > 0) {
    return { status: "error", error: "form", attempt: Date.now(), fields, values };
  }

  // ── Offre visée (aucune = candidature spontanée) ──
  let jobId: string | null = null;
  let jobTitle: string | null = null;
  if (jobSlug) {
    const job = await getJobBySlug(jobSlug, locale);
    if (!job) return { status: "error", error: "jobClosed", attempt: Date.now(), fields: {}, values };
    if (job.isSample) return { status: "error", error: "sampleJob", attempt: Date.now(), fields: {}, values };
    jobId = job.id;
    jobTitle = job.title;
  }

  if (!isSupabaseConfigured({ requireSecret: true })) {
    return { status: "error", error: "notConfigured", attempt: Date.now(), fields: {}, values };
  }

  // ── Enregistrement : CV dans le stockage privé, puis la candidature ──
  const supabase = createAdminClient();
  const now = new Date();
  const path = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${fileKind!.ext}`;

  const upload = await supabase.storage.from("cvs").upload(path, bytes!, {
    contentType: fileKind!.mime,
    upsert: false,
  });
  if (upload.error) {
    console.error("Dépôt du CV impossible :", upload.error.message);
    return { status: "error", error: "server", attempt: Date.now(), fields: {}, values };
  }

  const insert = await supabase.from("applications").insert({
    job_id: jobId,
    full_name: values.fullName,
    email: values.email,
    phone: values.phone,
    governorate: values.governorate || null,
    profession: values.profession,
    experience_years: values.experienceYears,
    qualifications: values.qualifications,
    skills: values.skills || null,
    cv_path: path,
    locale,
    consent_at: now.toISOString(),
  }).select("id").single();
  if (insert.error) {
    console.error("Enregistrement de la candidature impossible :", insert.error.message);
    await supabase.storage.from("cvs").remove([path]);
    return { status: "error", error: "server", attempt: Date.now(), fields: {}, values };
  }

  // ── E-mails (après la réponse : le candidat n'attend pas) ──
  const applicationId = insert.data.id as string;
  after(async () => {
    await Promise.all([
      sendEmail({ to: values.email, ...applicationReceived({ locale, name: values.fullName, jobTitle }) }),
      sendEmail({
        to: teamEmail(),
        replyTo: values.email,
        ...teamNewApplication({
          id: applicationId,
          name: values.fullName,
          profession: values.profession,
          phone: values.phone,
          email: values.email,
          experience: experienceLabel[values.experienceYears] ?? values.experienceYears,
          governorate: values.governorate ? governorateLabel(values.governorate) : null,
          jobTitle,
          locale,
        }),
      }),
    ]);
  });

  return { status: "success" };
}
