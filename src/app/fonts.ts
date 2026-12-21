import { Fraunces, IBM_Plex_Sans_Arabic, Noto_Naskh_Arabic } from "next/font/google";

// Une seule famille pour l'arabe et l'alphabet latin : rendu homogène dans les 3 langues.
const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

// Titres, comme sur la maquette : serif avec italiques
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const naskh = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["500", "600", "700"],
  variable: "--font-naskh",
  display: "swap",
});

/** Classes à poser sur <html> dans chaque layout racine (site public et admin). */
export const fontVariables = `${plex.variable} ${fraunces.variable} ${naskh.variable}`;
