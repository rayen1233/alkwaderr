import "server-only";
import { site } from "@/lib/site";
import { siteUrl } from "@/lib/site-url";
import type { Email } from "./send";

type Locale = "ar" | "fr" | "en";
const asLocale = (l: string): Locale => (l === "ar" || l === "en" ? l : "fr");

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Mise en page commune : sobre, lisible sur téléphone, sans image externe. */
function layout({ locale, title, paragraphs, button }: {
  locale: Locale;
  title: string;
  paragraphs: string[]; // déjà échappés / HTML sûr
  button?: { label: string; href: string };
}) {
  const dir = locale === "ar" ? "rtl" : "ltr";
  const align = locale === "ar" ? "right" : "left";
  const font = locale === "ar" ? "Tahoma, Arial, sans-serif" : "Helvetica, Arial, sans-serif";
  return `<!doctype html><html lang="${locale}" dir="${dir}"><body style="margin:0;background:#f7f1ea;padding:24px 12px;font-family:${font};color:#1d2433">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#0b2745;padding:20px 28px;color:#f2c46d;font-weight:bold;font-size:18px;text-align:${align}">Alkwader Recruitment</td></tr>
<tr><td style="padding:28px;text-align:${align};font-size:15px;line-height:1.6">
<h1 style="margin:0 0 16px;font-size:21px;color:#0b2745">${esc(title)}</h1>
${paragraphs.map((p) => `<p style="margin:0 0 14px">${p}</p>`).join("\n")}
${button ? `<p style="margin:22px 0 6px"><a href="${esc(button.href)}" style="display:inline-block;background:#e94e77;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:999px">${esc(button.label)}</a></p>` : ""}
</td></tr>
<tr><td style="padding:16px 28px;background:#f7f1ea;font-size:12px;color:#6b7280;text-align:${align}">
Alkwader Recruitment · ${esc(site.phone)} · <a href="mailto:${site.email}" style="color:#6b7280">${site.email}</a>
</td></tr></table></td></tr></table></body></html>`;
}

/** Version texte : les paragraphes sans balises. */
const plain = (title: string, paragraphs: string[], button?: { label: string; href: string }) =>
  [title, "", ...paragraphs.map((p) => p.replace(/<[^>]+>/g, "")), button ? `${button.label} : ${button.href}` : "", "", `Alkwader Recruitment · ${site.phone} · ${site.email}`]
    .join("\n")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

function build(locale: Locale, title: string, subject: string, paragraphs: string[], button?: { label: string; href: string }) {
  return { subject, html: layout({ locale, title, paragraphs, button }), text: plain(title, paragraphs, button) };
}

/* ───────────── Pour le candidat / l'expéditeur (dans sa langue) ───────────── */

const whatsapp = `<a href="${site.whatsappHref}">${esc(site.phone)}</a>`;

const candidateCopy = {
  fr: {
    subject: "Nous avons bien reçu votre candidature",
    hello: (n: string) => `Bonjour ${n},`,
    forJob: (t: string) => `Merci pour votre candidature à l'offre « ${t} ».`,
    spontaneous: "Merci pour votre candidature spontanée.",
    next: "Un conseiller étudie votre profil. Si celui-ci correspond à une offre, nous vous contacterons par téléphone ou WhatsApp.",
    free: "<strong>Rappel : nos services sont gratuits pour les candidats.</strong> Alkwader ne vous demandera jamais de payer pour obtenir un emploi.",
    questions: `Une question ? Écrivez-nous sur WhatsApp au ${whatsapp}.`,
    button: "Voir les autres offres",
  },
  en: {
    subject: "We have received your application",
    hello: (n: string) => `Hello ${n},`,
    forJob: (t: string) => `Thank you for applying to “${t}”.`,
    spontaneous: "Thank you for your application.",
    next: "An advisor is reviewing your profile. If it matches a job, we will contact you by phone or WhatsApp.",
    free: "<strong>Reminder: our services are free for candidates.</strong> Alkwader will never ask you to pay to get a job.",
    questions: `Any question? Message us on WhatsApp at ${whatsapp}.`,
    button: "See other jobs",
  },
  ar: {
    subject: "لقد استلمنا طلبك",
    hello: (n: string) => `مرحباً ${n}،`,
    forJob: (t: string) => `شكراً على تقديمك لعرض «${t}».`,
    spontaneous: "شكراً على طلبك.",
    next: "يدرس أحد مستشارينا ملفك، وسنتصل بك عبر الهاتف أو واتساب إذا كان ملفك مناسباً لأحد العروض.",
    free: "<strong>تذكير: خدماتنا مجانية للمترشحين.</strong> لن تطلب منك كوادر أبداً دفع أي مبلغ مقابل الحصول على عمل.",
    questions: `لديك سؤال؟ راسلنا عبر واتساب على الرقم <span dir="ltr">${whatsapp}</span>.`,
    button: "اطّلع على العروض الأخرى",
  },
};

export function applicationReceived(p: { locale: string; name: string; jobTitle: string | null }): Omit<Email, "to"> {
  const l = asLocale(p.locale);
  const c = candidateCopy[l];
  return build(l, c.subject, `${c.subject} · Alkwader Recruitment`, [
    esc(c.hello(p.name)),
    esc(p.jobTitle ? c.forJob(p.jobTitle) : c.spontaneous),
    esc(c.next),
    c.free,
    c.questions,
  ], { label: c.button, href: `${siteUrl()}/${l}/jobs` });
}

const messageCopy = {
  fr: {
    contact: { subject: "Nous avons bien reçu votre message", body: "Merci pour votre message. Notre équipe vous répondra dans les meilleurs délais." },
    employer_request: {
      subject: "Votre demande de recrutement a bien été reçue",
      body: "Merci pour votre demande. Un conseiller va l'étudier et vous recontactera rapidement pour préciser vos besoins et la suite du processus.",
    },
    hello: (n: string) => `Bonjour ${n},`,
    questions: `Pour toute urgence, joignez-nous sur WhatsApp au ${whatsapp}.`,
  },
  en: {
    contact: { subject: "We have received your message", body: "Thank you for your message. Our team will get back to you as soon as possible." },
    employer_request: {
      subject: "Your hiring request has been received",
      body: "Thank you for your request. An advisor will review it and contact you shortly to clarify your needs and the next steps.",
    },
    hello: (n: string) => `Hello ${n},`,
    questions: `For anything urgent, reach us on WhatsApp at ${whatsapp}.`,
  },
  ar: {
    contact: { subject: "لقد استلمنا رسالتك", body: "شكراً على رسالتك. سيرد عليك فريقنا في أقرب الآجال." },
    employer_request: {
      subject: "لقد استلمنا طلب التوظيف الخاص بكم",
      body: "شكراً على طلبكم. سيدرسه أحد مستشارينا ويتصل بكم قريباً لتحديد احتياجاتكم والخطوات القادمة.",
    },
    hello: (n: string) => `مرحباً ${n}،`,
    questions: `للحالات العاجلة، تواصلوا معنا عبر واتساب على الرقم <span dir="ltr">${whatsapp}</span>.`,
  },
};

export function messageReceived(p: { locale: string; name: string; kind: "contact" | "employer_request" }): Omit<Email, "to"> {
  const l = asLocale(p.locale);
  const c = messageCopy[l];
  const k = c[p.kind];
  return build(l, k.subject, `${k.subject} · Alkwader Recruitment`, [esc(c.hello(p.name)), esc(k.body), c.questions]);
}

/* ───────────── Pour l'équipe (en français) ───────────── */

const row = (label: string, value: string | null | undefined) =>
  value ? `<strong>${esc(label)} :</strong> ${esc(value)}` : "";

export function teamNewApplication(p: {
  id: string;
  name: string;
  profession: string;
  phone: string;
  email: string;
  experience: string;
  governorate: string | null;
  jobTitle: string | null;
  locale: string;
}): Omit<Email, "to"> {
  const what = p.jobTitle ? `« ${p.jobTitle} »` : "candidature spontanée";
  return build(
    "fr",
    "Nouvelle candidature",
    `Nouvelle candidature : ${p.name} — ${p.profession} (${p.jobTitle ?? "spontanée"})`,
    [
      `${esc(p.name)} a postulé : ${esc(what)}.`,
      [
        row("Métier", p.profession),
        row("Expérience", p.experience),
        row("Gouvernorat", p.governorate),
        row("Téléphone", p.phone),
        row("E-mail", p.email),
        row("Langue du site", p.locale),
      ].filter(Boolean).join("<br>"),
      "Le CV est disponible dans l'espace équipe (il n'est pas joint à cet e-mail, pour protéger les données du candidat).",
    ],
    { label: "Ouvrir la candidature", href: `${siteUrl()}/admin/applications/${p.id}` },
  );
}

export function teamNewMessage(p: {
  kind: "contact" | "employer_request";
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  country: string | null;
  message: string;
  locale: string;
}): Omit<Email, "to"> {
  const employer = p.kind === "employer_request";
  const title = employer ? "Nouvelle demande employeur" : "Nouveau message de contact";
  return build(
    "fr",
    title,
    employer ? `Demande employeur : ${p.company ?? p.name}${p.country ? ` (${p.country})` : ""}` : `Message de ${p.name}`,
    [
      [
        row("Nom", p.name),
        row("Société", p.company),
        row("Pays", p.country),
        row("Téléphone", p.phone),
        row("E-mail", p.email),
        row("Langue du site", p.locale),
      ].filter(Boolean).join("<br>"),
      esc(p.message).replace(/\n/g, "<br>"),
      "Répondez directement à cet e-mail pour écrire à l'expéditeur.",
    ],
    { label: "Ouvrir les messages", href: `${siteUrl()}/admin/messages?kind=${p.kind}` },
  );
}
