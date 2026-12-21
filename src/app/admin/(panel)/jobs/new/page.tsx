import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { JobForm } from "@/components/admin/job-form";
import { PageTitle, Skeleton } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { categoryOptions, countryOptions } from "@/lib/admin/labels";
import { isFacebookConfigured, isInstagramConfigured } from "@/lib/social/meta";

export const metadata: Metadata = { title: "Nouvelle offre" };

export default function NewJobPage() {
  return (
    <>
      <Link href="/admin/jobs" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-navy-900">
        <ArrowLeft aria-hidden className="size-4" />
        Toutes les offres
      </Link>
      <PageTitle title="Nouvelle offre" subtitle="Elle reste en brouillon tant que vous ne choisissez pas « Publiée »." />
      <Suspense fallback={<Skeleton rows={6} />}>
        <Form />
      </Suspense>
    </>
  );
}

async function Form() {
  await requireStaff();
  return (
    <JobForm
      defaults={{ status: "draft" }}
      categories={categoryOptions}
      countries={countryOptions}
      social={{ facebook: isFacebookConfigured(), instagram: isInstagramConfigured(), alreadyShared: false, suggestedCaption: null }}
    />
  );
}
