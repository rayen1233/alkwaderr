import "server-only";
import { site } from "@/lib/site";

export type Email = {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  /** Adresse à laquelle répondre (ex. : le candidat, pour l'e-mail envoyé à l'équipe). */
  replyTo?: string;
};

/** Adresse d'envoi, une fois le domaine vérifié chez Resend. */
const from = () => process.env.EMAIL_FROM || `Alkwader Recruitment <noreply@${site.domain}>`;

/** Boîte de l'équipe qui reçoit les notifications. */
export const teamEmail = () => process.env.NOTIFY_EMAIL || site.email;

export const isEmailConfigured = () => Boolean(process.env.RESEND_API_KEY);

/**
 * Envoie un e-mail par l'API Resend. Sans clé (RESEND_API_KEY), ne fait rien :
 * le site fonctionne, les candidatures restent visibles dans l'admin.
 * Ne lève jamais d'erreur : un e-mail raté ne doit pas faire échouer une candidature.
 */
export async function sendEmail(email: Email): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: from(),
        to: Array.isArray(email.to) ? email.to : [email.to],
        subject: email.subject,
        html: email.html,
        text: email.text,
        reply_to: email.replyTo,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("Envoi d'e-mail refusé :", res.status, (await res.text()).slice(0, 300));
      return false;
    }
    return true;
  } catch (e) {
    console.error("Envoi d'e-mail impossible :", e instanceof Error ? e.message : e);
    return false;
  }
}
