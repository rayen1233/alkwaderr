import { ArrowLeft, Download, Eye, Mail, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NotesForm, StatusSelect } from "@/components/admin/application-controls";
import { btn, Card, PageTitle, Skeleton } from "@/components/admin/ui";
import { getApplication } from "@/lib/admin/applications";
import { adminTitle } from "@/lib/admin/jobs";
import {
  applicationStatuses,
  applicationStatusLabel,
  eventLabel,
  experienceLabel,
  formatDate,
  formatDateTime,
  governorateLabel,
  qualificationLabel,
} from "@/lib/admin/labels";

export const metadata: Metadata = { title: "Candidature" };

const statusOptions = applicationStatuses.map((s) => ({ value: s, label: applicationStatusLabel[s] }));
const languageLabel: Record<string, string> = { ar: "Arabe", fr: "Français", en: "Anglais" };

export default function ApplicationPage({ params }: PageProps<"/admin/applications/[id]">) {
  return (
    <>
      <Link
        href="/admin/applications"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-navy-900"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Toutes les candidatures
      </Link>
      <Suspense fallback={<Skeleton rows={6} />}>
        <Detail params={params} />
      </Suspense>
    </>
  );
}

async function Detail({ params }: Pick<PageProps<"/admin/applications/[id]">, "params">) {
  const { id } = await params;
  const result = await getApplication(id);
  if (!result) notFound();
  const { application: a, events } = result;
  const whatsapp = whatsappNumber(a.phone);

  const rows: [string, React.ReactNode][] = [
    ["Métier", a.profession],
    ["Expérience", experienceLabel[a.experience_years] ?? a.experience_years],
    ["Diplôme", qualificationLabel[a.qualifications] ?? a.qualifications],
    ["Gouvernorat", governorateLabel(a.governorate)],
    [
      "Offre",
      a.job ? (
        <Link href={`/admin/jobs/${a.job.id}`} className="font-semibold text-navy-900 underline">
          {adminTitle(a.job.title)}
        </Link>
      ) : (
        "Candidature spontanée"
      ),
    ],
    ["Langue du site", languageLabel[a.locale] ?? a.locale],
    ["Reçue le", formatDateTime(a.created_at)],
    ["Consentement", formatDateTime(a.consent_at)],
    ["Suppression prévue", formatDate(a.delete_after)],
  ];

  return (
    <>
      <PageTitle title={a.full_name} subtitle={a.profession}>
        <StatusSelect id={a.id} value={a.status} options={statusOptions} />
      </PageTitle>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Card>
            <h2 className="font-display text-xl font-semibold text-navy-900">CV</h2>
            <p className="mt-1 text-sm text-muted">Ouvert par un lien temporaire. Chaque ouverture est notée dans l&apos;historique.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href={`/admin/cv/${a.id}`} target="_blank" rel="noopener noreferrer" className={btn.primary}>
                <Eye aria-hidden className="size-4" />
                Voir le CV
              </a>
              <a href={`/admin/cv/${a.id}?download=1`} className={btn.secondary}>
                <Download aria-hidden className="size-4" />
                Télécharger
              </a>
            </div>
          </Card>

          <Card>
            <h2 className="font-display text-xl font-semibold text-navy-900">Profil</h2>
            <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {rows.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</dt>
                  <dd className="mt-0.5 text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            {a.skills && (
              <div className="mt-5 border-t border-line pt-5">
                <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">Compétences et message</h3>
                <p className="mt-1 whitespace-pre-line text-ink">{a.skills}</p>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="font-display text-xl font-semibold text-navy-900">Notes internes</h2>
            <p className="mt-1 text-sm text-muted">Visibles uniquement par l&apos;équipe.</p>
            <div className="mt-4">
              <NotesForm id={a.id} notes={a.internal_notes ?? ""} />
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="font-display text-xl font-semibold text-navy-900">Contact</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a href={`tel:${a.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 text-ink hover:text-navy-900">
                  <Phone aria-hidden className="size-4 text-muted" />
                  <span dir="ltr">{a.phone}</span>
                </a>
              </li>
              {whatsapp && (
                <li>
                  <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-ink hover:text-navy-900">
                    <MessageCircle aria-hidden className="size-4 text-muted" />
                    WhatsApp
                  </a>
                </li>
              )}
              <li>
                <a href={`mailto:${a.email}`} className="flex items-center gap-2 break-all text-ink hover:text-navy-900">
                  <Mail aria-hidden className="size-4 shrink-0 text-muted" />
                  {a.email}
                </a>
              </li>
            </ul>
          </Card>

          <Card>
            <h2 className="font-display text-xl font-semibold text-navy-900">Historique</h2>
            {events.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Aucune action pour le moment.</p>
            ) : (
              <ol className="mt-4 space-y-3 text-sm">
                {events.map((e) => {
                  const to = typeof e.details.to === "string" ? e.details.to : null;
                  return (
                    <li key={e.id} className="border-s-2 border-line ps-3">
                      <p className="font-semibold text-ink">
                        {eventLabel[e.action] ?? e.action}
                        {to && ` : ${applicationStatusLabel[to as keyof typeof applicationStatusLabel] ?? to}`}
                      </p>
                      <p className="text-xs text-muted">
                        {formatDateTime(e.created_at)}
                        {e.actor?.full_name && ` · ${e.actor.full_name}`}
                      </p>
                    </li>
                  );
                })}
              </ol>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

/** Numéro au format international pour wa.me (8 chiffres = numéro tunisien). */
function whatsappNumber(phone: string) {
  let digits = phone.replace(/[^\d]/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.length === 8) digits = `216${digits}`;
  return digits.length >= 10 ? digits : "";
}
