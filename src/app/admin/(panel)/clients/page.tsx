import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ClientForm } from "@/components/admin/client-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Badge, btn, Card, Empty, PageTitle, Skeleton } from "@/components/admin/ui";
import { deleteClient, moveClient, toggleClient } from "@/lib/admin/client-actions";
import { listAdminClients } from "@/lib/admin/clients";
import { countryOptions } from "@/lib/admin/labels";

export const metadata: Metadata = { title: "Clients" };

export default function ClientsPage({ searchParams }: PageProps<"/admin/clients">) {
  return (
    <>
      <PageTitle
        title="Clients"
        subtitle="Les entreprises affichées à l'accueil, dans la bande « Ils nous font confiance ». L'ordre ici est l'ordre sur le site."
      />
      <Suspense fallback={<Skeleton rows={8} />}>
        <Clients searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Clients({ searchParams }: Pick<PageProps<"/admin/clients">, "searchParams">) {
  const [clients, { saved }] = await Promise.all([listAdminClients(), searchParams]);
  const visible = clients.filter((c) => c.visible).length;

  return (
    <div className="mt-8 space-y-6">
      {saved && (
        <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
          Client enregistré. L&apos;accueil du site est à jour.
        </p>
      )}

      <details className="group rounded-2xl bg-white ring-1 ring-line" open={clients.length === 0}>
        <summary className="cursor-pointer list-none p-5 font-display text-xl font-semibold text-navy-900 sm:p-6">
          + Ajouter un client
        </summary>
        <div className="px-5 pb-6 sm:px-6">
          <ClientForm countries={countryOptions} />
        </div>
      </details>

      {clients.length === 0 ? (
        <Empty>Aucun client pour l&apos;instant.</Empty>
      ) : (
        <Card className="p-0 sm:p-0">
          <p className="border-b border-line px-5 py-3 text-sm text-muted sm:px-6">
            {clients.length} clients · {visible} affichés sur le site
          </p>
          <ul className="divide-y divide-line">
            {clients.map((c, i) => (
              <li key={c.id} className="flex flex-wrap items-center gap-4 px-5 py-3 sm:px-6">
                <span className="flex h-14 w-28 shrink-0 items-center justify-center rounded-lg bg-white p-1.5 ring-1 ring-line">
                  {c.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- petite vignette dans l'admin
                    <img src={c.logoUrl} alt="" className="max-h-full max-w-full object-contain" loading="lazy" />
                  ) : (
                    <span className="text-center text-[11px] leading-tight text-muted">sans logo</span>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-navy-900">{c.name}</p>
                  {!c.visible && <Badge tone="bg-sand-200 text-muted">Masqué</Badge>}
                </div>
                <div className="flex items-center gap-1">
                  <form action={moveClient}>
                    <input type="hidden" name="id" value={c.id} />
                    <input type="hidden" name="direction" value="up" />
                    <button type="submit" disabled={i === 0} className={iconBtn} aria-label={`Monter ${c.name}`}>
                      <ArrowUp aria-hidden className="size-4" />
                    </button>
                  </form>
                  <form action={moveClient}>
                    <input type="hidden" name="id" value={c.id} />
                    <input type="hidden" name="direction" value="down" />
                    <button type="submit" disabled={i === clients.length - 1} className={iconBtn} aria-label={`Descendre ${c.name}`}>
                      <ArrowDown aria-hidden className="size-4" />
                    </button>
                  </form>
                  <form action={toggleClient}>
                    <input type="hidden" name="id" value={c.id} />
                    <input type="hidden" name="visible" value={c.visible ? "0" : "1"} />
                    <button type="submit" className={iconBtn} aria-label={c.visible ? `Masquer ${c.name}` : `Afficher ${c.name}`}>
                      {c.visible ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
                    </button>
                  </form>
                  <Link href={`/admin/clients/${c.id}`} className={iconBtn} aria-label={`Modifier ${c.name}`}>
                    <Pencil aria-hidden className="size-4" />
                  </Link>
                  <form action={deleteClient}>
                    <input type="hidden" name="id" value={c.id} />
                    <ConfirmButton message={`Supprimer « ${c.name} » et son logo ?`} className={`${iconBtn} hover:text-rose-700`}>
                      <Trash2 aria-hidden className="size-4" />
                      <span className="sr-only">Supprimer {c.name}</span>
                    </ConfirmButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <p className="text-xs text-muted">
        Ne publiez que les entreprises qui ont accepté d&apos;apparaître sur le site. Pour remplacer un logo, cliquez sur le crayon.{" "}
        <Link href="/fr#clients-title" className="underline" target="_blank">
          Voir sur le site
        </Link>
      </p>
    </div>
  );
}

const iconBtn = `${btn.secondary} !px-2.5 !py-2 disabled:opacity-30`;
