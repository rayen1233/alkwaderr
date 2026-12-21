"use client";

import { Check, Loader2 } from "lucide-react";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { saveApplicationNotes, updateApplicationStatus } from "@/lib/admin/application-actions";
import { btn, field } from "./ui";

type Option = { value: string; label: string };

/** Liste des statuts : enregistre dès qu'on change de valeur. */
export function StatusSelect({ id, value, options }: { id: string; value: string; options: Option[] }) {
  return (
    <form action={updateApplicationStatus} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <label htmlFor="status" className="sr-only">
        Statut
      </label>
      <select
        id="status"
        name="status"
        defaultValue={value}
        key={value}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-navy-900 outline-none focus:ring-2 focus:ring-navy-100"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Pending />
    </form>
  );
}

function Pending() {
  const { pending } = useFormStatus();
  return pending ? <Loader2 aria-label="Enregistrement…" className="size-4 animate-spin text-muted" /> : null;
}

/** Notes internes (jamais visibles par le candidat). */
export function NotesForm({ id, notes }: { id: string; notes: string }) {
  const [saved, action, pending] = useActionState(async (_: boolean, formData: FormData) => {
    await saveApplicationNotes(formData);
    return true;
  }, false);
  const [dirty, setDirty] = useState(false);

  return (
    <form action={action} onSubmit={() => setDirty(false)} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <label htmlFor="notes" className="sr-only">
        Notes internes
      </label>
      <textarea
        id="notes"
        name="notes"
        rows={6}
        defaultValue={notes}
        onChange={() => setDirty(true)}
        placeholder="Entretien, disponibilité, employeurs proposés…"
        className={field}
      />
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={btn.secondary}>
          {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          Enregistrer les notes
        </button>
        {saved && !dirty && !pending && (
          <span role="status" className="inline-flex items-center gap-1 text-sm text-emerald-700">
            <Check aria-hidden className="size-4" /> Enregistré
          </span>
        )}
      </div>
    </form>
  );
}
