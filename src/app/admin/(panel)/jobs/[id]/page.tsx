import { ArrowLeft, CheckCircle2, ExternalLink, Trash2, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { JobForm } from "@/components/admin/job-form";
import { Badge, btn, PageTitle, Skeleton } from "@/components/admin/ui";
import { deleteJob } from "@/lib/admin/job-actions";
import { adminTitle, getJob, jobToDefaults } from "@/lib/admin/jobs";
import { posterUrl } from "@/lib/jobs/types";
import { categoryOptions, countryOptions, formatDateTime, jobStatusLabel, jobStatusTone } from "@/lib/admin/labels";

export const metadata: Metadata = { title: "Modifier l'offre" };

export default function EditJobPage({ params, searchParams }: PageProps<"/admin/jobs/[id]">) {
  return (
    <>
      <Link href="/admin/jobs" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-navy-900">
        <ArrowLeft aria-hidden className="size-4" />
        Toutes les offres
      </Link>
      <Suspense fallback={<Skeleton rows={6} />}>
        <Editor params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Editor({
  params,
  searchParams,
}: Pick<PageProps<"/admin/jobs/[id]">, "params" | "searchParams">) {
  const { id } = await params;
  const { saved } = await searchParams;
  const job = await getJob(id);
  if (!job) notFound();
  const count = job.applications?.[0]?.count ?? 0;

  return (
    <>
      <PageTitle title={adminTitle(job.title)} subtitle={`Modifiée le ${formatDateTime(job.updated_at)}`}>
        <Badge tone={jobStatusTone[job.status]}>{jobStatusLabel[job.status]}</Badge>
      </PageTitle>

      {saved && (
        <p role="status" className="mt-6 flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          <CheckCircle2 aria-hidden className="size-5" />
          Offre enregistrée.{job.status === "published" ? " Elle est visible sur le site." : ""}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={`/admin/applications?job=${job.id}`} className={btn.secondary}>
          <Users aria-hidden className="size-4" />
          {count} candidature{count > 1 ? "s" : ""}
        </Link>
        {job.status === "published" && (
          <a href={`/fr/jobs/${job.slug}`} target="_blank" rel="noopener" className={btn.secondary}>
            <ExternalLink aria-hidden className="size-4" />
            Voir sur le site
          </a>
        )}
        {job.status === "draft" && (
          <form action={deleteJob}>
            <input type="hidden" name="id" value={job.id} />
            <ConfirmButton message="Supprimer définitivement ce brouillon ?" className={btn.danger}>
              <Trash2 aria-hidden className="size-4" />
              Supprimer le brouillon
            </ConfirmButton>
          </form>
        )}
      </div>

      <JobForm id={job.id} posterUrl={posterUrl(job.poster_path)} defaults={jobToDefaults(job)} categories={categoryOptions} countries={countryOptions} />
    </>
  );
}
