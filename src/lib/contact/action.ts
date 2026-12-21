"use server";

import { after } from "next/server";
import { routing } from "@/i18n/routing";
import { sendEmail, teamEmail } from "@/lib/email/send";
import { messageReceived, teamNewMessage } from "@/lib/email/templates";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { ContactErrorCode, ContactField, ContactKind, ContactState } from "./state";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function text(formData: FormData, name: string) {
  const v = formData.get(name);
  return typeof v === "string" ? v.trim() : "";
}

export async function sendContactMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Piège à robots : on fait semblant d'accepter.
  if (text(formData, "website")) return { status: "success" };

  const kind: ContactKind = text(formData, "kind") === "employer_request" ? "employer_request" : "contact";
  const localeInput = text(formData, "locale");
  const locale = (routing.locales as readonly string[]).includes(localeInput) ? localeInput : routing.defaultLocale;
  const values = {
    fullName: text(formData, "fullName"),
    email: text(formData, "email").toLowerCase(),
    phone: text(formData, "phone"),
    company: text(formData, "company"),
    country: text(formData, "country"),
    message: text(formData, "message"),
  };

  const fields: Partial<Record<ContactField, ContactErrorCode>> = {};
  const check = (key: ContactField, max: number, required: boolean) => {
    if (!values[key]) {
      if (required) fields[key] = "required";
    } else if (values[key].length > max) fields[key] = "tooLong";
  };
  const employer = kind === "employer_request";
  check("fullName", 120, true);
  check("email", 200, true);
  check("phone", 30, employer);
  check("company", 160, employer);
  check("country", 80, employer);
  check("message", 4000, true);
  if (!fields.email && !emailRe.test(values.email)) fields.email = "email";
  if (values.phone && !fields.phone) {
    const digits = values.phone.replace(/\D/g, "");
    if (!/^[+\d\s().-]+$/.test(values.phone) || digits.length < 8 || digits.length > 15) fields.phone = "phone";
  }

  if (Object.keys(fields).length > 0) {
    return { status: "error", error: "form", attempt: Date.now(), fields, values };
  }
  if (!isSupabaseConfigured({ requireSecret: true })) {
    return { status: "error", error: "notConfigured", attempt: Date.now(), fields: {}, values };
  }

  const { error } = await createAdminClient()
    .from("contact_messages")
    .insert({
      kind,
      full_name: values.fullName,
      email: values.email,
      phone: values.phone || null,
      company: values.company || null,
      country: values.country || null,
      message: values.message,
      locale,
    });
  if (error) {
    console.error("Enregistrement du message impossible :", error.message);
    return { status: "error", error: "server", attempt: Date.now(), fields: {}, values };
  }

  // ── E-mails (après la réponse) : accusé de réception + notification à l'équipe ──
  after(async () => {
    await Promise.all([
      sendEmail({ to: values.email, ...messageReceived({ locale, name: values.fullName, kind }) }),
      sendEmail({
        to: teamEmail(),
        replyTo: values.email,
        ...teamNewMessage({
          kind,
          name: values.fullName,
          email: values.email,
          phone: values.phone || null,
          company: values.company || null,
          country: values.country || null,
          message: values.message,
          locale,
        }),
      }),
    ]);
  });
  return { status: "success" };
}
