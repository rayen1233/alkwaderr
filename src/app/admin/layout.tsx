import type { Metadata } from "next";
import { fontVariables } from "../fonts";
import "../globals.css";

// Espace de l'équipe Alkwader : en français, jamais indexé.
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin Alkwader" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="fr" dir="ltr" className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full bg-sand-50 text-ink">{children}</body>
    </html>
  );
}
