import { ArrowLeft, CheckCircle2, ExternalLink, Trash2, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { JobForm } from "@/components/admin/job-form";
import { Badge, btn, PageTitle, Skeleton } from "@/components/admin/ui";
import { deleteJob, retrySocial } from "@/lib/admin/job-actions";
import { adminTitle, getJob, getSocialPosts, jobToDefaults, type SocialPost } from "@/lib/admin/jobs";
import { buildCaption } from "@/lib/social/caption";
import { isFacebookConfigured, isInstagramConfigured } from "@/lib/social/meta";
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
  const posts = await getSocialPosts(job.id);
  const social = {
    facebook: isFacebookConfigured(),
    instagram: isInstagramConfigured(),
    alreadyShared: posts.some((p) => p.status === "published" || p.status === "pending"),
    suggestedCaption: buildCaption(job),
  };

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

      {(posts.length > 0 || (job.status === "published" && (social.facebook || social.instagram))) && (
        <SocialStatus jobId={job.id} posts={posts} published={job.status === "published"} />
      )}

      <JobForm id={job.id} social={social} posterUrl={posterUrl(job.poster_path)} defaults={jobToDefaults(job)} categories={categoryOptions} countries={countryOptions} />
    </>
  );
}

const networkLabel = { facebook: "Facebook", instagram: "Instagram" } as const;
const socialTone: Record<SocialPost["status"], string> = {
  published: "bg-emerald-100 text-emerald-800",
  pending: "bg-gold-100 text-gold-700",
  failed: "bg-rose-100 text-rose-700",
  skipped: "bg-sand-200 text-muted",
};
const socialLabel: Record<SocialPost["status"], string> = {
  published: "Publiée",
  pending: "Envoi en cours…",
  failed: "Échec",
  skipped: "Non publiée",
};

/** Où en est le partage de l'offre sur les réseaux, avec un bouton pour relancer. */
function SocialStatus({ jobId, posts, published }: { jobId: string; posts: SocialPost[]; published: boolean }) {
  const byNetwork = new Map(posts.map((p) => [p.network, p]));
  const canRetry = published && (["facebook", "instagram"] as const).some((n) => byNetwork.get(n)?.status !== "published");
  return (
    <section className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-line sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold text-navy-900">Partage sur les réseaux</h2>
        {canRetry && (
          <form action={retrySocial}>
            <input type="hidden" name="id" value={jobId} />
            <button type="submit" className={btn.secondary}>
              {posts.length ? "Réessayer" : "Publier maintenant"}
            </button>
          </form>
        )}
      </div>
      <ul className="mt-4 space-y-3">
        {(["facebook", "instagram"] as const).map((network) => {
          const post = byNetwork.get(network);
          return (
            <li key={network} className="flex flex-wrap items-start gap-3 text-sm">
              <span className="w-24 font-semibold text-navy-900">{networkLabel[network]}</span>
              {post ? (
                <div className="min-w-0 flex-1">
                  <Badge tone={socialTone[post.status]}>{socialLabel[post.status]}</Badge>
                  {post.permalink && (
                    <a href={post.permalink} target="_blank" rel="noopener noreferrer" className="ms-3 font-semibold text-navy-900 underline">
                      Voir la publication
                    </a>
                  )}
                  {post.error && <p className="mt-1 text-rose-700">{post.error}</p>}
                  <p className="mt-0.5 text-xs text-muted">{formatDateTime(post.updated_at)}</p>
                </div>
              ) : (
                <span className="text-muted">Pas encore publiée</span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
