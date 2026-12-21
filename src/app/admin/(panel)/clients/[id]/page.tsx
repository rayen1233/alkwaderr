import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ClientForm } from "@/components/admin/client-form";
import { Card, PageTitle, Skeleton } from "@/components/admin/ui";
import { getAdminClient } from "@/lib/admin/clients";
import { countryOptions } from "@/lib/admin/labels";

export const metadata: Metadata = { title: "Modifier un client" };

export default function EditClientPage({ params }: PageProps<"/admin/clients/[id]">) {
  return (
    <>
      <Link href="/admin/clients" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-navy-900">
        <ArrowLeft aria-hidden className="size-4" />
        Tous les clients
      </Link>
      <PageTitle title="Modifier un client" />
      <Suspense fallback={<Skeleton rows={4} />}>
        <Edit params={params} />
      </Suspense>
    </>
  );
}

async function Edit({ params }: Pick<PageProps<"/admin/clients/[id]">, "params">) {
  const { id } = await params;
  const client = await getAdminClient(id);
  if (!client) notFound();
  return (
    <Card className="mt-8">
      <ClientForm client={client} countries={countryOptions} />
    </Card>
  );
}
