"use client";

import { ImagePlus } from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import { saveClient, type ClientFormState } from "@/lib/admin/client-actions";
import { btn, field, fieldLabel } from "./ui";

type Option = { value: string; label: string };

/** Ajout ou modification d'un client affiché à l'accueil. */
export function ClientForm({
  client,
  countries,
}: {
  client?: { id: string; name: string; website: string | null; country_code: string | null; visible: boolean; logoUrl: string | null };
  countries: Option[];
}) {
  const [state, action, pending] = useActionState<ClientFormState, FormData>(saveClient, { error: null });
  const v = (name: string, fallback: string) => state.values?.[name] ?? fallback;
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  return (
    <form action={action} className="space-y-5" key={state.attempt}>
      {client && <input type="hidden" name="id" value={client.id} />}
      {state.error && (
        <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
          {state.error}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={fieldLabel}>
            Nom de l&apos;entreprise *
          </label>
          <input id="name" name="name" required maxLength={120} defaultValue={v("name", client?.name ?? "")} className={field} />
        </div>
        <div>
          <label htmlFor="website" className={fieldLabel}>
            Site internet <span className="font-normal text-muted">(facultatif)</span>
          </label>
          <input
            id="website"
            name="website"
            inputMode="url"
            placeholder="https://…"
            defaultValue={v("website", client?.website ?? "")}
            className={field}
          />
        </div>
        <div>
          <label htmlFor="country_code" className={fieldLabel}>
            Pays <span className="font-normal text-muted">(facultatif)</span>
          </label>
          <select id="country_code" name="country_code" defaultValue={v("country_code", client?.country_code ?? "")} className={field}>
            <option value="">—</option>
            {countries.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-3 self-end pb-2.5 text-sm font-semibold text-navy-900">
          <input
            type="checkbox"
            name="visible"
            defaultChecked={state.values ? state.values.visible === "on" : (client?.visible ?? true)}
            className="size-4 accent-navy-900"
          />
          Afficher sur le site
        </label>
      </div>

      <div>
        <span className={fieldLabel}>Logo</span>
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <span className="flex h-20 w-40 items-center justify-center rounded-xl bg-white p-3 ring-1 ring-line">
            {preview || client?.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob) ou logo déjà envoyé
              <img src={preview ?? client!.logoUrl!} alt="" className="max-h-full max-w-full object-contain" />
            ) : (
              <span className="text-xs text-muted">Pas de logo : le nom sera affiché</span>
            )}
          </span>
          <label className={`${btn.secondary} cursor-pointer`}>
            <ImagePlus aria-hidden className="size-4" />
            {client?.logoUrl ? "Remplacer le logo" : "Choisir un logo"}
            <input
              type="file"
              name="logo"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                setPreview(file ? URL.createObjectURL(file) : null);
              }}
            />
          </label>
        </div>
        <p className="mt-1.5 text-xs text-muted">PNG (fond transparent de préférence), JPG ou WebP, 2 Mo maximum.</p>
      </div>

      <button type="submit" disabled={pending} className={btn.primary}>
        {pending ? "Enregistrement…" : client ? "Enregistrer" : "Ajouter le client"}
      </button>
    </form>
  );
}
