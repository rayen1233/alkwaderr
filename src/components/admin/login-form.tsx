"use client";

import { Loader2 } from "lucide-react";
import { useActionState } from "react";
import { login, type LoginState } from "@/lib/admin/session-actions";

const initial: LoginState = { error: null };

export function LoginForm() {
  const [state, action, pending] = useActionState(login, initial);
  const input =
    "mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-3 outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-100";

  return (
    <form action={action} className="mt-6 space-y-4">
      {state.error && (
        <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
          {state.error === "missing" ? "Saisissez votre e-mail et votre mot de passe." : "E-mail ou mot de passe incorrect."}
        </p>
      )}
      <div>
        <label htmlFor="email" className="text-sm font-semibold text-navy-900">
          E-mail
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required className={input} />
      </div>
      <div>
        <label htmlFor="password" className="text-sm font-semibold text-navy-900">
          Mot de passe
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={input} />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 px-6 py-3 font-semibold text-white hover:bg-rose-600 disabled:opacity-60"
      >
        {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
        Se connecter
      </button>
    </form>
  );
}
