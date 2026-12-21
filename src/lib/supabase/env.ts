import "server-only";

/** Vrai quand les clés Supabase sont renseignées (.env.local ou Vercel). */
export function isSupabaseConfigured({ requireSecret = false } = {}) {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
      (!requireSecret || process.env.SUPABASE_SECRET_KEY),
  );
}

export function supabaseEnv({ requireSecret = false } = {}) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !publishableKey || (requireSecret && !secretKey)) {
    throw new Error(
      "Supabase n'est pas configuré : copiez .env.example vers .env.local et renseignez les clés du projet.",
    );
  }

  return { url, publishableKey, secretKey };
}
