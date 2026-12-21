import { site } from "./site";

/**
 * Adresse publique du site, pour les liens envoyés hors du site
 * (e-mails, publications Facebook et Instagram).
 * NEXT_PUBLIC_SITE_URL permet de pointer vers l'adresse Vercel tant que
 * le domaine alkwader.com n'est pas branché.
 */
export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return `https://${site.domain}`;
}
