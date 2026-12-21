"use client";

import { AlertCircle, CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { Link } from "@/i18n/navigation";
import { sendContactMessage } from "@/lib/contact/action";
import type { ContactField, ContactKind, ContactState } from "@/lib/contact/state";

const initialState: ContactState = { status: "idle" };

export function ContactForm({ kind = "contact", whatsappHref }: { kind?: ContactKind; whatsappHref: string }) {
  const t = useTranslations("contactForm");
  const locale = useLocale();
  const [state, formAction, pending] = useActionState(sendContactMessage, initialState);
  const employer = kind === "employer_request";

  if (state.status === "success") {
    return (
      <div role="status" className="flex flex-col items-center rounded-3xl bg-white p-10 text-center ring-1 ring-line">
        <CheckCircle2 aria-hidden className="size-14 text-rose-500" />
        <h3 className="mt-4 font-display text-3xl font-semibold text-navy-900">{t("successTitle")}</h3>
        <p className="mt-3 max-w-md leading-7 text-muted">{employer ? t("successEmployer") : t("successText")}</p>
      </div>
    );
  }

  const errors = state.status === "error" ? state.fields : {};
  const values = state.status === "error" ? state.values : {};
  const formError = state.status === "error" ? state.error : null;

  const errorId = (f: ContactField) => `contact-${f}-error`;
  const props = (f: ContactField) => ({
    id: `contact-${f}`,
    name: f,
    defaultValue: values[f] ?? "",
    "aria-invalid": errors[f] ? true : undefined,
    "aria-describedby": errors[f] ? errorId(f) : undefined,
    className: `mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-navy-700 focus:ring-2 focus:ring-navy-100 ${
      errors[f] ? "border-rose-500" : "border-line"
    }`,
  });
  const label = (f: ContactField, required: boolean) => (
    <label htmlFor={`contact-${f}`} className="text-sm font-semibold text-navy-900">
      {t(f)}
      {required ? (
        <span aria-hidden className="text-rose-600">
          {" "}*
        </span>
      ) : (
        <span className="font-normal text-muted"> ({t("optional")})</span>
      )}
    </label>
  );
  const fieldError = (f: ContactField) =>
    errors[f] ? (
      <p id={errorId(f)} className="mt-1.5 text-sm text-rose-600">
        {t(`errors.${errors[f]}`)}
      </p>
    ) : null;

  return (
    <form
      key={state.status === "error" ? state.attempt : 0}
      action={formAction}
      noValidate
      className="relative rounded-3xl bg-white p-6 ring-1 ring-line sm:p-8"
    >
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="locale" value={locale} />
      <div aria-hidden className="absolute -start-[9999px] size-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {formError && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-2xl bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle aria-hidden className="mt-0.5 size-5 shrink-0" />
          <div>
            <p>{t(`errors.${formError}`)}</p>
            {formError !== "form" && (
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 font-semibold underline">
                <MessageCircle aria-hidden className="size-4" />
                WhatsApp
              </a>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className={employer ? "" : "sm:col-span-2"}>
          {label("fullName", true)}
          <input {...props("fullName")} autoComplete="name" maxLength={120} />
          {fieldError("fullName")}
        </div>
        {employer && (
          <div>
            {label("company", true)}
            <input {...props("company")} autoComplete="organization" maxLength={160} />
            {fieldError("company")}
          </div>
        )}
        <div>
          {label("email", true)}
          <input {...props("email")} type="email" dir="ltr" autoComplete="email" maxLength={200} />
          {fieldError("email")}
        </div>
        <div>
          {label("phone", employer)}
          <input {...props("phone")} type="tel" dir="ltr" autoComplete="tel" maxLength={30} />
          {fieldError("phone")}
        </div>
        {employer && (
          <div className="sm:col-span-2">
            {label("country", true)}
            <input {...props("country")} autoComplete="country-name" maxLength={80} placeholder={t("countryPlaceholder")} />
            {fieldError("country")}
          </div>
        )}
        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className="text-sm font-semibold text-navy-900">
            {employer ? t("needs") : t("message")}
            <span aria-hidden className="text-rose-600">
              {" "}*
            </span>
          </label>
          <textarea
            {...props("message")}
            rows={employer ? 6 : 5}
            maxLength={4000}
            placeholder={employer ? t("needsPlaceholder") : t("messagePlaceholder")}
          />
          {fieldError("message")}
        </div>
      </div>

      <p className="mt-5 text-sm leading-6 text-muted">
        {t.rich("privacy", {
          link: (chunks) => (
            <Link href="/privacy" className="font-semibold text-rose-600 underline">
              {chunks}
            </Link>
          ),
        })}
      </p>

      <button
        type="submit"
        disabled={pending}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-rose-500 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
        {pending ? t("sending") : employer ? t("submitEmployer") : t("submit")}
      </button>
    </form>
  );
}
