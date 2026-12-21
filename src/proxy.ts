import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Redirige "/" vers /ar, /fr ou /en selon la langue du navigateur
// (puis selon le cookie de langue une fois que le visiteur a choisi).
export default createMiddleware(routing);

export const config = {
  // Tout sauf les routes API, les fichiers internes de Next.js et les fichiers statiques
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
