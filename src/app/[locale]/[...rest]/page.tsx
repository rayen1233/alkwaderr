import { notFound } from "next/navigation";

// Cette route ne fait qu'afficher la 404 : pas de validation de navigation instantanée.
export const instant = false;

// Toute adresse inconnue affiche la page 404 traduite du site.
export default function CatchAll() {
  notFound();
}
