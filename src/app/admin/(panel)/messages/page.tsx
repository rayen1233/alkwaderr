import { Building2, Check, Mail, MessageCircle, Phone, RotateCcw, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Badge, btn, Empty, PageTitle, Skeleton } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/admin/labels";
import { deleteMessage, setMessageHandled } from "@/lib/admin/message-actions";
import { listMessages, unhandledCounts, type MessageKind } from "@/lib/admin/messages";

export const metadata: Metadata = { title: "Messages" };

const tabs: { kind?: MessageKind; label: string }[] = [
  { kind: "employer_request", label: "Demandes employeurs" },
  { kind: "contact", label: "Messages de contact" },
  { label: "Tout" },
];

const languageLabel: Record<string, string> = { ar: "arabe", fr: "français", en: "anglais" };

export default function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  return (
    <>
      <PageTitle title="Messages" subtitle="Demandes de recrutement des entreprises et messages envoyés depuis le site." />
      <Suspense fallback={<Skeleton rows={6} />}>
        <Inbox searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Inbox({ searchParams }: { searchParams: PageProps<"/admin/messages">["searchParams"] }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.kind) ? sp.kind[0] : sp.kind;
  const kind: MessageKind | undefined =
    raw === "contact" || raw === "employer_request" ? raw : raw === "all" ? undefined : "employer_request";
  const [messages, counts] = await Promise.all([listMessages({ kind }), unhandledCounts()]);

  return (
    <>
      <nav aria-label="Type de message" className="mt-8 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const active = t.kind === kind;
          const count = t.kind ? counts[t.kind] : counts.contact + counts.employer_request;
          return (
            <Link
              key={t.label}
              href={`/admin/messages?kind=${t.kind ?? "all"}`}
              aria-current={active ? "page" : undefined}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-navy-900 ring-1 ring-line hover:ring-navy-900 aria-[current=page]:bg-navy-900 aria-[current=page]:text-white aria-[current=page]:ring-navy-900"
            >
              {t.label}
              {count > 0 && <span className="rounded-full bg-rose-600 px-2 text-xs text-white">{count}</span>}
            </Link>
          );
        })}
      </nav>

      {messages.length === 0 ? (
        <div className="mt-6">
          <Empty>Aucun message pour le moment.</Empty>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {messages.map((m) => (
            <li
              key={m.id}
              className={`rounded-2xl bg-white p-5 ring-1 sm:p-6 ${m.handled ? "opacity-70 ring-line" : "ring-navy-200"}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-navy-900">{m.full_name}</h2>
                    {m.kind === "employer_request" ? (
                      <Badge tone="bg-gold-100 text-gold-700">Demande employeur</Badge>
                    ) : (
                      <Badge tone="bg-navy-100 text-navy-900">Contact</Badge>
                    )}
                    {m.handled ? (
                      <Badge tone="bg-emerald-100 text-emerald-800">Traité</Badge>
                    ) : (
                      <Badge tone="bg-rose-100 text-rose-700">À traiter</Badge>
                    )}
                  </div>
                  {(m.company || m.country) && (
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-ink">
                      <Building2 aria-hidden className="size-4 text-muted" />
                      {[m.company, m.country].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted">
                    {formatDateTime(m.created_at)} · écrit en {languageLabel[m.locale] ?? m.locale}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <form action={setMessageHandled}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="handled" value={m.handled ? "0" : "1"} />
                    <button type="submit" className={btn.secondary}>
                      {m.handled ? <RotateCcw aria-hidden className="size-4" /> : <Check aria-hidden className="size-4" />}
                      {m.handled ? "Remettre à traiter" : "Marquer comme traité"}
                    </button>
                  </form>
                  <form action={deleteMessage}>
                    <input type="hidden" name="id" value={m.id} />
                    <ConfirmButton message={`Supprimer définitivement le message de ${m.full_name} ?`} className={btn.danger}>
                      <Trash2 aria-hidden className="size-4" />
                      <span className="sr-only sm:not-sr-only">Supprimer</span>
                    </ConfirmButton>
                  </form>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line text-ink">{m.message}</p>

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4 text-sm">
                <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1.5 break-all text-navy-900 hover:underline">
                  <Mail aria-hidden className="size-4 shrink-0" />
                  {m.email}
                </a>
                {m.phone && (
                  <>
                    <a href={`tel:${m.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 text-navy-900 hover:underline">
                      <Phone aria-hidden className="size-4" />
                      <span dir="ltr">{m.phone}</span>
                    </a>
                    <a
                      href={`https://wa.me/${m.phone.replace(/[^\d]/g, "").replace(/^00/, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-navy-900 hover:underline"
                    >
                      <MessageCircle aria-hidden className="size-4" />
                      WhatsApp
                    </a>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
