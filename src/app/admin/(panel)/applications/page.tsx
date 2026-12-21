import { Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge, btn, Empty, field, PageTitle, Skeleton } from "@/components/admin/ui";
import { jobChoices, listApplications, PAGE_SIZE } from "@/lib/admin/applications";
import { adminTitle } from "@/lib/admin/jobs";
import {
  applicationStatuses,
  applicationStatusLabel,
  applicationStatusTone,
  experienceLabel,
  formatDateTime,
  governorateLabel,
  type ApplicationStatus,
} from "@/lib/admin/labels";

export const metadata: Metadata = { title: "Candidatures" };

type SP = PageProps<"/admin/applications">["searchParams"];

export default function ApplicationsPage({ searchParams }: PageProps<"/admin/applications">) {
  return (
    <>
      <PageTitle title="Candidatures" subtitle="Toutes les candidatures reçues par le site, de la plus récente à la plus ancienne." />
      <Suspense fallback={<Skeleton rows={8} />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function Results({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const rawStatus = one(sp.status);
  const status = applicationStatuses.includes(rawStatus as ApplicationStatus) ? (rawStatus as ApplicationStatus) : undefined;
  const job = one(sp.job) || undefined;
  const q = one(sp.q).trim() || undefined;
  const page = Math.max(1, Number.parseInt(one(sp.page), 10) || 1);

  const [{ items, total }, jobs] = await Promise.all([listApplications({ status, job, q, page }), jobChoices()]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (job) params.set("job", job);
    if (q) params.set("q", q);
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return s ? `/admin/applications?${s}` : "/admin/applications";
  };

  return (
    <>
      <form action="/admin/applications" className="mt-8 grid gap-3 rounded-2xl bg-white p-4 ring-1 ring-line sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
        <div>
          <label htmlFor="q" className="text-xs font-semibold text-muted">
            Rechercher
          </label>
          <div className="relative">
            <Search aria-hidden className="pointer-events-none absolute start-3 top-1/2 mt-0.75 size-4 -translate-y-1/2 text-muted" />
            <input id="q" name="q" type="search" defaultValue={q} placeholder="Nom, e-mail, téléphone, métier" className={`${field} ps-9`} />
          </div>
        </div>
        <div>
          <label htmlFor="status" className="text-xs font-semibold text-muted">
            Statut
          </label>
          <select id="status" name="status" defaultValue={status ?? ""} className={field}>
            <option value="">Tous</option>
            {applicationStatuses.map((s) => (
              <option key={s} value={s}>
                {applicationStatusLabel[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="job" className="text-xs font-semibold text-muted">
            Offre
          </label>
          <select id="job" name="job" defaultValue={job ?? ""} className={`${field} max-w-64`}>
            <option value="">Toutes</option>
            <option value="spontaneous">Candidatures spontanées</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {adminTitle(j.title)}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className={btn.primary}>
          Filtrer
        </button>
      </form>

      <p className="mt-6 text-sm text-muted">
        {total} candidature{total > 1 ? "s" : ""}
        {(status || job || q) && (
          <>
            {" · "}
            <Link href="/admin/applications" className="font-semibold text-navy-900 underline">
              Effacer les filtres
            </Link>
          </>
        )}
      </p>

      {items.length === 0 ? (
        <div className="mt-4">
          <Empty>{status || job || q ? "Aucune candidature ne correspond." : "Aucune candidature pour le moment."}</Empty>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl bg-white ring-1 ring-line">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b border-line text-xs tracking-wide text-muted uppercase">
              <tr>
                <th className="px-5 py-3 text-start font-semibold">Candidat</th>
                <th className="px-5 py-3 text-start font-semibold">Métier</th>
                <th className="px-5 py-3 text-start font-semibold">Offre</th>
                <th className="px-5 py-3 text-start font-semibold">Statut</th>
                <th className="px-5 py-3 text-start font-semibold">Reçue le</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((a) => (
                <tr key={a.id} className="relative hover:bg-sand-50">
                  <td className="px-5 py-4">
                    <Link href={`/admin/applications/${a.id}`} className="font-semibold text-navy-900 after:absolute after:inset-0">
                      {a.full_name}
                    </Link>
                    <p className="text-xs text-muted">{governorateLabel(a.governorate)}</p>
                  </td>
                  <td className="px-5 py-4 text-ink">
                    {a.profession}
                    <p className="text-xs text-muted">{experienceLabel[a.experience_years] ?? a.experience_years}</p>
                  </td>
                  <td className="px-5 py-4 text-ink">{a.job ? adminTitle(a.job.title) : <span className="text-muted">Spontanée</span>}</td>
                  <td className="px-5 py-4">
                    <Badge tone={applicationStatusTone[a.status]}>{applicationStatusLabel[a.status]}</Badge>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-ink">{formatDateTime(a.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-3 text-sm">
          {page > 1 && (
            <Link href={pageHref(page - 1)} className={btn.secondary}>
              Précédent
            </Link>
          )}
          <span className="text-muted">
            Page {page} sur {pages}
          </span>
          {page < pages && (
            <Link href={pageHref(page + 1)} className={btn.secondary}>
              Suivant
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
