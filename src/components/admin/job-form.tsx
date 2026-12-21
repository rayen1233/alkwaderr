"use client";

import { ImageUp, Loader2 } from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import { saveJob, type JobFormState } from "@/lib/admin/job-actions";
import { btn, field, fieldLabel } from "./ui";

type Option = { value: string; label: string };

const languages = [
  { code: "fr", label: "Français", dir: "ltr" },
  { code: "ar", label: "العربية", dir: "rtl" },
  { code: "en", label: "English", dir: "ltr" },
] as const;

const statusOptions = [
  { value: "draft", label: "Brouillon", hint: "Invisible sur le site" },
  { value: "published", label: "Publiée", hint: "Visible sur le site" },
  { value: "archived", label: "Archivée", hint: "Retirée du site" },
];

const initial: JobFormState = { error: null, fields: {} };

export function JobForm({
  id,
  defaults,
  categories,
  countries,
  posterUrl,
  social,
}: {
  id?: string;
  posterUrl?: string | null;
  /** Réseaux connectés, et publication déjà faite pour cette offre ? */
  social: { facebook: boolean; instagram: boolean; alreadyShared: boolean; suggestedCaption: string | null };
  defaults: Record<string, string>;
  categories: Option[];
  countries: Option[];
}) {
  const [state, action, pending] = useActionState(saveJob, initial);
  const values = state.values ?? defaults;
  const v = (name: string) => values[name] ?? "";
  const err = (name: string) =>
    state.fields[name] ? (
      <p id={`${name}-error`} className="mt-1 text-sm text-rose-700">
        {state.fields[name]}
      </p>
    ) : null;
  const aria = (name: string) =>
    state.fields[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {};

  return (
    <form key={state.attempt ?? 0} action={action} className="mt-8 space-y-6" noValidate>
      {id && <input type="hidden" name="id" value={id} />}

      {state.error && (
        <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">
          {state.error}
        </p>
      )}

      <PosterField current={posterUrl ?? null} error={err("poster")} />

      <section className="rounded-2xl bg-white p-5 ring-1 ring-line sm:p-6">
        <h2 className="font-display text-xl font-semibold text-navy-900">Le poste</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="category" className={fieldLabel}>
              Secteur *
            </label>
            <select id="category" name="category" defaultValue={v("category")} className={field} {...aria("category")}>
              <option value="">Choisir…</option>
              {categories.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            {err("category")}
          </div>
          <div>
            <label htmlFor="country_code" className={fieldLabel}>
              Pays *
            </label>
            <select id="country_code" name="country_code" defaultValue={v("country_code")} className={field} {...aria("country_code")}>
              <option value="">Choisir…</option>
              {countries.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            {err("country_code")}
          </div>
          <div>
            <label htmlFor="city" className={fieldLabel}>
              Ville
            </label>
            <input id="city" name="city" defaultValue={v("city")} placeholder="Ex. Riyad" className={field} {...aria("city")} />
            {err("city")}
          </div>
          <div>
            <label htmlFor="positions" className={fieldLabel}>
              Nombre de postes
            </label>
            <input id="positions" name="positions" type="number" min={1} defaultValue={v("positions")} className={field} {...aria("positions")} />
            {err("positions")}
          </div>
          <div>
            <label htmlFor="experience_min_years" className={fieldLabel}>
              Expérience minimale (années)
            </label>
            <input
              id="experience_min_years"
              name="experience_min_years"
              type="number"
              min={0}
              defaultValue={v("experience_min_years")}
              className={field}
              {...aria("experience_min_years")}
            />
            {err("experience_min_years")}
          </div>
          <div>
            <label htmlFor="contract_type" className={fieldLabel}>
              Type de contrat
            </label>
            <input id="contract_type" name="contract_type" defaultValue={v("contract_type")} placeholder="Ex. CDD 2 ans, temps plein" className={field} {...aria("contract_type")} />
            {err("contract_type")}
          </div>
          <div>
            <label htmlFor="deadline" className={fieldLabel}>
              Date limite
            </label>
            <input id="deadline" name="deadline" type="date" defaultValue={v("deadline")} className={field} {...aria("deadline")} />
            <p className="mt-1 text-xs text-muted">Après cette date, l&apos;offre disparaît du site.</p>
            {err("deadline")}
          </div>
          <div>
            <label htmlFor="employer_name" className={fieldLabel}>
              Employeur
            </label>
            <input id="employer_name" name="employer_name" defaultValue={v("employer_name")} className={field} {...aria("employer_name")} />
            <label className="mt-2 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="show_employer" defaultChecked={v("show_employer") === "on"} className="size-4 accent-navy-900" />
              Afficher le nom sur le site
            </label>
            {err("employer_name")}
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="featured" defaultChecked={v("featured") === "on"} className="size-4 accent-navy-900" />
              Mettre en avant (en tête de liste)
            </label>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-line sm:p-6">
        <h2 className="font-display text-xl font-semibold text-navy-900">Textes de l&apos;offre</h2>
        <p className="mt-1 text-sm text-muted">
          Remplissez au moins le titre dans une langue. Si une langue est vide, le site affiche une autre langue à la place.
          Pour les listes, mettez un élément par ligne.
        </p>
        <div className="mt-5 grid gap-6 xl:grid-cols-3">
          {languages.map((lang) => (
            <fieldset key={lang.code} dir={lang.dir} className="space-y-4 rounded-xl bg-sand-50 p-4 ring-1 ring-line">
              <legend className="rounded-full bg-navy-900 px-3 py-1 text-xs font-semibold text-white">{lang.label}</legend>
              {(
                [
                  ["title", "Titre du poste", "input"],
                  ["description", "Description", "textarea-lg"],
                  ["requirements", "Profil recherché", "textarea"],
                  ["benefits", "Avantages", "textarea"],
                  ["required_documents", "Documents demandés", "textarea"],
                  ["salary_text", "Salaire", "input"],
                ] as const
              ).map(([name, label, kind]) => {
                const key = `${name}_${lang.code}`;
                return (
                  <div key={key}>
                    <label htmlFor={key} className={fieldLabel}>
                      {label}
                      {name === "title" && lang.code === "fr" ? " *" : ""}
                    </label>
                    {kind === "input" ? (
                      <input id={key} name={key} defaultValue={v(key)} className={field} {...aria(key)} />
                    ) : (
                      <textarea id={key} name={key} rows={kind === "textarea-lg" ? 6 : 4} defaultValue={v(key)} className={field} {...aria(key)} />
                    )}
                    {err(key)}
                  </div>
                );
              })}
            </fieldset>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-line sm:p-6">
        <h2 className="font-display text-xl font-semibold text-navy-900">Facebook et Instagram</h2>
        {!social.facebook && !social.instagram ? (
          <p className="mt-2 rounded-xl bg-gold-100/60 p-3 text-sm text-gold-700">
            Les comptes Facebook et Instagram de l&apos;agence ne sont pas encore connectés au site. Une fois connectés, chaque
            offre publiée y sera partagée automatiquement avec son affiche, son texte et son lien.
          </p>
        ) : (
          <>
            <label className="mt-4 flex items-start gap-3 text-sm text-ink">
              <input
                type="checkbox"
                name="share_social"
                defaultChecked={values === defaults ? !social.alreadyShared : v("share_social") === "on"}
                disabled={social.alreadyShared}
                className="mt-0.5 size-4 accent-navy-900"
              />
              <span>
                <span className="font-semibold text-navy-900">
                  {social.alreadyShared ? "Déjà partagée sur les réseaux" : "Partager l'offre dès qu'elle est publiée"}
                </span>
                <span className="block text-muted">
                  Sur {[social.facebook && "la Page Facebook", social.instagram && "Instagram"].filter(Boolean).join(" et ")}, avec
                  l&apos;affiche, le texte ci-dessous et le lien vers l&apos;offre. Instagram demande une affiche.
                </span>
              </span>
            </label>
          </>
        )}
        <div className="mt-4">
          <label htmlFor="social_caption" className={fieldLabel}>
            Texte de la publication
          </label>
          <textarea
            id="social_caption"
            name="social_caption"
            rows={8}
            defaultValue={v("social_caption")}
            placeholder={social.suggestedCaption ?? "Laissez vide : le texte est préparé automatiquement en arabe et en français (titre, lieu, postes, lien, hashtags)."}
            className={field}
            {...aria("social_caption")}
          />
          <p className="mt-1 text-xs text-muted">
            Laissez vide pour utiliser le texte automatique (affiché en gris ci-dessus). 2 200 caractères maximum.
          </p>
          {err("social_caption")}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 ring-1 ring-line sm:p-6">
        <h2 className="font-display text-xl font-semibold text-navy-900">Publication</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {statusOptions.map((o) => (
            <label
              key={o.value}
              className="flex cursor-pointer items-start gap-3 rounded-xl p-4 ring-1 ring-line has-checked:bg-navy-50 has-checked:ring-2 has-checked:ring-navy-900"
            >
              <input type="radio" name="status" value={o.value} defaultChecked={(v("status") || "draft") === o.value} className="mt-1 accent-navy-900" />
              <span>
                <span className="block font-semibold text-navy-900">{o.label}</span>
                <span className="text-sm text-muted">{o.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className={btn.primary}>
          {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          Enregistrer
        </button>
      </div>
    </form>
  );
}

/** Affiche de l'offre : aperçu de l'image actuelle ou de celle choisie. */
function PosterField({ current, error }: { current: string | null; error: React.ReactNode }) {
  // Adresse locale (blob:) de l'image choisie, libérée quand on en change ou qu'on quitte la page
  const [preview, setPreview] = useState<string | null>(null);
  const [remove, setRemove] = useState(false);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const choose = (file: File | null) => setPreview(file ? URL.createObjectURL(file) : null);
  const shown = preview ?? (remove ? null : current);

  return (
    <section className="rounded-2xl bg-white p-5 ring-1 ring-line sm:p-6">
      <h2 className="font-display text-xl font-semibold text-navy-900">Affiche de l&apos;offre</h2>
      <p className="mt-1 text-sm text-muted">
        Affichée sur la carte de l&apos;offre, sur sa page et dans l&apos;aperçu quand on partage le lien (WhatsApp, Facebook).
        Format conseillé : portrait 4:5 (par exemple 1080 × 1350 px). JPG, PNG ou WebP, 5 Mo maximum.
      </p>
      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="flex aspect-[4/5] w-40 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-sand-100 ring-1 ring-line">
          {shown ? (
            // eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:) ou image déjà en ligne
            <img src={shown} alt="Aperçu de l'affiche" className="size-full object-cover object-top" />
          ) : (
            <ImageUp aria-hidden className="size-8 text-muted" />
          )}
        </div>
        <div className="space-y-3">
          <label htmlFor="poster" className={fieldLabel}>
            {current ? "Remplacer l'affiche" : "Choisir une image"}
          </label>
          <input
            id="poster"
            name="poster"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => choose(e.currentTarget.files?.[0] ?? null)}
            className="block w-full text-sm text-ink file:me-3 file:rounded-full file:border-0 file:bg-navy-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-rose-600"
          />
          {error}
          {current && !preview && (
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                name="remove_poster"
                checked={remove}
                onChange={(e) => setRemove(e.currentTarget.checked)}
                className="size-4 accent-rose-600"
              />
              Retirer l&apos;affiche
            </label>
          )}
        </div>
      </div>
    </section>
  );
}
