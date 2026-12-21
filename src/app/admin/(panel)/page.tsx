import { ArrowRight, Briefcase, Inbox, Plus, ShieldCheck, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Badge, btn, Card, Empty, PageTitle, Skeleton } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { dashboardData } from "@/lib/admin/dashboard";
import { adminTitle } from "@/lib/admin/jobs";
import { applicationStatusLabel, applicationStatusTone, formatDateTime } from "@/lib/admin/labels";
import { purgeExpired } from "@/lib/admin/retention";

export const metadata: Metadata = { title: "Tableau de bord" };

export default function DashboardPage() {
  return (
    <>
      <PageTitle title="Tableau de bord" subtitle="Ce qui attend l'équipe aujourd'hui.">
        <Link href="/admin/jobs/new" className={btn.primary}>
          <Plus aria-hidden className="size-4" />
          Nouvelle offre
        </Link>
      </PageTitle>
      <Suspense fallback={<Skeleton rows={4} />}>
        <Overview />
      </Suspense>
    </>
  );
}

async function Overview() {
  const staff = await requireStaff();
  const d = await dashboardData();
  const expired = d.expiredApplications + d.expiredMessages;

  const stats = [
    { label: "Nouvelles candidatures", value: d.newApplications, hint: "à étudier", href: "/admin/applications?status=received", icon: Users, tone: "bg-rose-50 text-rose-700" },
    { label: "Reçues cette semaine", value: d.weekApplications, hint: "7 derniers jours", href: "/admin/applications", icon: Users, tone: "bg-navy-50 text-navy-900" },
    { label: "Demandes employeurs", value: d.messages.employer_request, hint: "à traiter", href: "/admin/messages?kind=employer_request", icon: Inbox, tone: "bg-gold-50 text-gold-700" },
    { label: "Messages de contact", value: d.messages.contact, hint: "à traiter", href: "/admin/messages?kind=contact", icon: Inbox, tone: "bg-sand-100 text-ink" },
    { label: "Offres en ligne", value: d.publishedJobs, hint: "publiées", href: "/admin/jobs?status=published", icon: Briefcase, tone: "bg-emerald-50 text-emerald-800" },
  ];

  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map(({ label, value, hint, href, icon: Icon, tone }) => (
          <Link key={label} href={href} className="group rounded-2xl bg-white p-5 ring-1 ring-line transition hover:ring-navy-900">
            <span className={`inline-flex size-9 items-center justify-center rounded-xl ${tone}`}>
              <Icon aria-hidden className="size-4.5" />
            </span>
            <p className="mt-4 font-display text-4xl font-semibold text-navy-900">{value}</p>
            <p className="mt-1 text-sm font-semibold text-ink">{label}</p>
            <p className="text-xs text-muted">{hint}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-navy-900">Dernières candidatures</h2>
            <Link href="/admin/applications" className="inline-flex items-center gap-1 text-sm font-semibold text-navy-900 hover:underline">
              Tout voir <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          {d.latest.length === 0 ? (
            <div className="mt-4">
              <Empty>Aucune candidature pour le moment.</Empty>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {d.latest.map((a) => (
                <li key={a.id} className="relative flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link href={`/admin/applications/${a.id}`} className="font-semibold text-navy-900 after:absolute after:inset-0">
                      {a.full_name}
                    </Link>
                    <p className="truncate text-sm text-muted">
                      {a.profession} · {a.job ? adminTitle(a.job.title) : "Spontanée"} · {formatDateTime(a.created_at)}
                    </p>
                  </div>
                  <Badge tone={applicationStatusTone[a.status]}>{applicationStatusLabel[a.status]}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-navy-50 text-navy-900">
            <ShieldCheck aria-hidden className="size-4.5" />
          </span>
          <h2 className="mt-3 font-display text-xl font-semibold text-navy-900">Données personnelles</h2>
          <p className="mt-2 text-sm text-muted">
            Les candidatures et messages sont conservés 24 mois, puis supprimés, comme indiqué dans la politique de
            confidentialité.
          </p>
          {expired === 0 ? (
            <p className="mt-4 text-sm font-semibold text-emerald-700">Aucune donnée à supprimer.</p>
          ) : (
            <>
              <p className="mt-4 text-sm font-semibold text-rose-700">
                {d.expiredApplications} candidature(s) et {d.expiredMessages} message(s) ont dépassé la durée de
                conservation.
              </p>
              {staff.role === "admin" ? (
                <form action={purgeExpired} className="mt-3">
                  <ConfirmButton
                    message="Supprimer définitivement ces données et les CV associés ? Cette action est irréversible."
                    className={btn.danger}
                  >
                    Supprimer maintenant
                  </ConfirmButton>
                </form>
              ) : (
                <p className="mt-2 text-sm text-muted">Un administrateur doit lancer la suppression.</p>
              )}
            </>
          )}
        </Card>
      </div>
    </>
  );
}
