"use client";

import { AlertCircle, CheckCircle2, FileUp, Loader2, MessageCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { Link } from "@/i18n/navigation";
import { experienceKeys, governorates, qualificationKeys } from "@/lib/governorates";
import { submitApplication } from "@/lib/jobs/apply-action";
import { type ApplyField, type ApplyState, MAX_CV_BYTES } from "@/lib/jobs/apply-state";

const initialState: ApplyState = { status: "idle" };

export function ApplicationForm({ jobSlug, whatsappHref }: { jobSlug?: string; whatsappHref: string }) {
  const t = useTranslations("apply");
  const locale = useLocale() as "ar" | "fr" | "en";
  const [state, formAction, pending] = useActionState(submitApplication, initialState);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileError, setFileError] = useState<"fileSize" | null>(null);
  // Après chaque envoi, le navigateur vide le champ fichier : on oublie aussi son nom.
  const [seenState, setSeenState] = useState(state);
  if (seenState !== state) {
    setSeenState(state);
    setFileName(null);
    setFileError(null);
  }

  if (state.status === "success") {
    return (
      <div role="status" className="flex flex-col items-center rounded-3xl bg-white p-10 text-center ring-1 ring-line">
        <CheckCircle2 aria-hidden className="size-14 text-rose-500" />
        <h3 className="mt-4 font-display text-3xl font-semibold text-navy-900">{t("successTitle")}</h3>
        <p className="mt-3 max-w-md leading-7 text-muted">{t("successText")}</p>
        <Link
          href="/jobs"
          className="mt-7 rounded-full bg-navy-900 px-6 py-3 font-semibold text-white hover:bg-rose-600"
        >
          {t("successAgain")}
        </Link>
      </div>
    );
  }

  const errors = state.status === "error" ? state.fields : {};
  const values = state.status === "error" ? state.values : {};
  const formError = state.status === "error" ? state.error : null;

  const errorId = (f: ApplyField) => `apply-${f}-error`;
  const fieldProps = (f: ApplyField) => ({
    id: `apply-${f}`,
    name: f,
    defaultValue: values[f] ?? "",
    "aria-invalid": errors[f] ? true : undefined,
    "aria-describedby": errors[f] ? errorId(f) : undefined,
  });
  const inputClass = (f: ApplyField) =>
    `mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-navy-700 focus:ring-2 focus:ring-navy-100 ${
      errors[f] ? "border-rose-500" : "border-line"
    }`;

  const label = (f: ApplyField, children: React.ReactNode, optional = false) => {
    return (
      <label htmlFor={`apply-${f}`} className="text-sm font-semibold text-navy-900">
        {children}
        {!optional && (
          <span className="text-rose-600" aria-hidden>
            {" "}*
          </span>
        )}
      </label>
    );
  };

  const fieldError = (f: ApplyField) => {
    const code = errors[f] ?? (f === "cv" ? fileError : null);
    if (!code) return null;
    return (
      <p id={errorId(f)} className="mt-1.5 text-sm text-rose-600">
        {t(`errors.${code}`)}
      </p>
    );
  };

  return (
    <form key={state.status === "error" ? state.attempt : 0} action={formAction} noValidate className="rounded-3xl bg-white p-6 ring-1 ring-line sm:p-8">
      <input type="hidden" name="locale" value={locale} />
      {jobSlug && <input type="hidden" name="job" value={jobSlug} />}
      {/* Piège à robots : invisible et ignoré par les lecteurs d'écran */}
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
            {(formError === "notConfigured" || formError === "server") && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 font-semibold underline"
              >
                <MessageCircle aria-hidden className="size-4" />
                WhatsApp
              </a>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          {label("fullName", t("fullName"))}
          <input {...fieldProps("fullName")} autoComplete="name" maxLength={120} required className={inputClass("fullName")} />
          {fieldError("fullName")}
        </div>
        <div>
          {label("email", t("email"))}
          <input {...fieldProps("email")} type="email" dir="ltr" autoComplete="email" maxLength={200} required className={inputClass("email")} />
          {fieldError("email")}
        </div>
        <div>
          {label("phone", t("phone"))}
          <input
            {...fieldProps("phone")}
            type="tel"
            dir="ltr"
            autoComplete="tel"
            maxLength={30}
            placeholder={t("phonePlaceholder")}
            required
            className={`${inputClass("phone")} rtl:text-end`}
          />
          {fieldError("phone")}
        </div>
        <div>
          {label("profession", t("profession"))}
          <input
            {...fieldProps("profession")}
            maxLength={120}
            placeholder={t("professionPlaceholder")}
            required
            className={inputClass("profession")}
          />
          {fieldError("profession")}
        </div>
        <div>
          {label("governorate", t("governorate"), true)}
          <select {...fieldProps("governorate")} className={inputClass("governorate")}>
            <option value="">{t("governoratePlaceholder")}</option>
            {governorates.map((g) => (
              <option key={g.id} value={g.id}>
                {g[locale]}
              </option>
            ))}
            <option value="abroad">{t("abroad")}</option>
          </select>
          {fieldError("governorate")}
        </div>
        <div>
          {label("experienceYears", t("experienceYears"))}
          <select {...fieldProps("experienceYears")} required className={inputClass("experienceYears")}>
            <option value="">{t("governoratePlaceholder")}</option>
            {experienceKeys.map((k) => (
              <option key={k} value={k}>
                {t(`experienceOptions.${k}`)}
              </option>
            ))}
          </select>
          {fieldError("experienceYears")}
        </div>
        <div>
          {label("qualifications", t("qualifications"))}
          <select {...fieldProps("qualifications")} required className={inputClass("qualifications")}>
            <option value="">{t("governoratePlaceholder")}</option>
            {qualificationKeys.map((k) => (
              <option key={k} value={k}>
                {t(`qualificationOptions.${k}`)}
              </option>
            ))}
          </select>
          {fieldError("qualifications")}
        </div>
        <div className="sm:col-span-2">
          {label("skills", t("skills"), true)}
          <textarea
            {...fieldProps("skills")}
            rows={3}
            maxLength={1500}
            placeholder={t("skillsPlaceholder")}
            className={inputClass("skills")}
          />
          {fieldError("skills")}
        </div>

        <div className="sm:col-span-2">
          {label("cv", t("cv"))}
          <label
            htmlFor="apply-cv"
            className={`mt-1.5 flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed px-5 py-5 transition-colors hover:border-rose-500 hover:bg-rose-50 ${
              errors.cv || fileError ? "border-rose-500" : "border-line"
            }`}
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
              <FileUp aria-hidden className="size-6" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-semibold text-navy-900">{fileName ?? t("cv")}</span>
              <span className="block text-sm text-muted">{t("cvHelp")}</span>
            </span>
          </label>
          <input
            id="apply-cv"
            name="cv"
            type="file"
            required
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
            aria-invalid={errors.cv || fileError ? true : undefined}
            aria-describedby={errors.cv || fileError ? errorId("cv") : undefined}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              setFileName(file?.name ?? null);
              setFileError(file && file.size > MAX_CV_BYTES ? "fileSize" : null);
            }}
          />
          {fieldError("cv")}
        </div>

        <div className="sm:col-span-2">
          <label className="flex items-start gap-3 text-sm leading-6 text-ink">
            <input
              type="checkbox"
              name="consent"
              required
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={errors.consent ? errorId("consent") : undefined}
              className="mt-1 size-4 shrink-0 accent-rose-500"
            />
            <span>
              {t.rich("consent", {
                link: (chunks) => (
                  <Link href="/privacy" target="_blank" className="font-semibold text-rose-600 underline">
                    {chunks}
                  </Link>
                ),
              })}
            </span>
          </label>
          {fieldError("consent")}
        </div>
      </div>

      <button
        type="submit"
        disabled={pending || Boolean(fileError)}
        className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-rose-500 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
        {pending ? t("sending") : t("submit")}
      </button>
    </form>
  );
}
