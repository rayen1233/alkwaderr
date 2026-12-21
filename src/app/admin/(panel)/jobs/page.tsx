import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge, btn, Empty, PageTitle, Skeleton } from "@/components/admin/ui";
import { adminTitle, listJobs } from "@/lib/admin/jobs";
import {
  categoryLabel,
  countryLabel,
  formatDate,
  jobStatuses,
  jobStatusLabel,
  jobStatusTone,
  type JobStatus,
} from "@/lib/admin/labels";

export const metadata: Metadata = { title: "Offres" };

export default function JobsPage({ searchParams }: PageProps<"/admin/jobs">) {
  return (
    <>
      <PageTitle title="Offres d'emploi" subtitle="Créez les offres en 3 langues et choisissez quand elles apparaissent sur le site.">
        <Link href="/admin/jobs/new" className={btn.primary}>
          <Plus aria-hidden className="size-4" />
          Nouvelle offre
        </Link>
      </PageTitle>
      <Suspense fallback={<Skeleton />}>
        <JobsList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function JobsList({ searchParams }: { searchParams: PageProps<"/admin/jobs">["searchParams"] }) {
  const { status: raw } = await searchParams;
  const status = jobStatuses.includes(raw as JobStatus) ? (raw as JobStatus) : undefined;
  const jobs = await listJobs(status);

  return (
    <>
      <nav aria-label="Filtrer par statut" className="mt-8 flex flex-wrap gap-2">
        {[undefined, ...jobStatuses].map((s) => (
          <Link
            key={s ?? "all"}
            href={s ? `/admin/jobs?status=${s}` : "/admin/jobs"}
            aria-current={s === status ? "page" : undefined}
            className="rounded-full px-4 py-1.5 text-sm font-semibold ring-1 ring-line aria-[current=page]:bg-navy-900 aria-[current=page]:text-white aria-[current=page]:ring-navy-900 bg-white text-navy-900 hover:ring-navy-900"
          >
            {s ? jobStatusLabel[s] : "Toutes"}
          </Link>
        ))}
      </nav>

      {jobs.length === 0 ? (
        <div className="mt-6">
          <Empty>
            {status ? "Aucune offre avec ce statut." : "Aucune offre pour le moment. Créez la première avec « Nouvelle offre »."}
          </Empty>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white ring-1 ring-line">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-line text-start text-xs tracking-wide text-muted uppercase">
              <tr>
                <th className="px-5 py-3 text-start font-semibold">Poste</th>
                <th className="px-5 py-3 text-start font-semibold">Lieu</th>
                <th className="px-5 py-3 text-start font-semibold">Statut</th>
                <th className="px-5 py-3 text-start font-semibold">Candidatures</th>
                <th className="px-5 py-3 text-start font-semibold">Date limite</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {jobs.map((job) => (
                <tr key={job.id} className="relative hover:bg-sand-50">
                  <td className="px-5 py-4">
                    <Link href={`/admin/jobs/${job.id}`} className="font-semibold text-navy-900 after:absolute after:inset-0">
                      {adminTitle(job.title)}
                    </Link>
                    <p className="text-xs text-muted">
                      {categoryLabel[job.category]}
                      {job.featured && " · Mise en avant"}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-ink">
                    {[typeof job.city === "string" ? job.city : null, countryLabel(job.country_code)].filter(Boolean).join(", ")}
                  </td>
                  <td className="px-5 py-4">
                    <Badge tone={jobStatusTone[job.status]}>{jobStatusLabel[job.status]}</Badge>
                  </td>
                  <td className="px-5 py-4 text-ink">{job.applications?.[0]?.count ?? 0}</td>
                  <td className="px-5 py-4 text-ink">{job.deadline ? formatDate(job.deadline) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
