import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getClients, type Client } from "@/lib/clients/data";

/**
 * « Ils nous font confiance » : logos des clients, sur deux rangées
 * qui défilent en sens opposés (mêmes règles que le bandeau des offres :
 * pause au survol, immobile si le visiteur réduit les animations).
 */
export async function ClientsSection() {
  const clients = await getClients();
  if (clients.length === 0) return null;
  const t = await getTranslations("clients");

  // Deux rangées équilibrées ; une seule si la liste est courte.
  const rows = clients.length >= 12 ? [clients.filter((_, i) => i % 2 === 0), clients.filter((_, i) => i % 2 === 1)] : [clients];

  return (
    <section aria-labelledby="clients-title" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold tracking-widest text-rose-600 uppercase">{t("eyebrow")}</p>
            <h2 id="clients-title" className="mt-2 font-display text-3xl font-semibold text-navy-900 sm:text-4xl">
              {t("title")}
            </h2>
            <p className="mt-3 text-muted">{t("text")}</p>
          </div>
          <Link
            href="/employers"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600 hover:text-rose-700"
          >
            {t("employers")}
            <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>

      {/* La liste complète, une seule fois, pour les lecteurs d'écran */}
      <ul className="sr-only">
        {clients.map((c) => (
          <li key={c.id}>{c.name}</li>
        ))}
      </ul>

      <div aria-hidden className="mt-10 space-y-5">
        {rows.map((row, r) => (
          <LogoRow key={r} clients={row} reverse={r === 1} />
        ))}
      </div>
    </section>
  );
}

function LogoRow({ clients, reverse }: { clients: Client[]; reverse: boolean }) {
  // Répétée pour remplir les grands écrans, puis doublée pour une boucle sans saut.
  const repeat = Math.ceil(10 / clients.length);
  const loop = Array.from({ length: repeat }, () => clients).flat();
  return (
    <div className="ticker relative">
      <div className="pointer-events-none absolute inset-y-0 start-0 z-10 w-12 bg-gradient-to-r from-white to-transparent sm:w-32 rtl:bg-gradient-to-l" />
      <div className="pointer-events-none absolute inset-y-0 end-0 z-10 w-12 bg-gradient-to-l from-white to-transparent sm:w-32 rtl:bg-gradient-to-r" />
      <div
        className={`ticker-track flex w-max${reverse ? " ticker-reverse" : ""}`}
        style={{ "--ticker-duration": `${loop.length * 3.5}s` } as React.CSSProperties}
      >
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex" aria-hidden={copy === 1 || undefined}>
            {loop.map((client, i) => (
              <li key={`${client.id}-${i}`} className="pe-5">
                <Logo client={client} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

function Logo({ client }: { client: Client }) {
  return (
    <div className="flex h-24 w-44 items-center justify-center rounded-2xl bg-white p-4 ring-1 ring-line sm:h-28 sm:w-52">
      {client.logoUrl ? (
        <Image
          src={client.logoUrl}
          alt={client.name}
          width={176}
          height={80}
          sizes="176px"
          className="max-h-full w-auto object-contain"
        />
      ) : (
        // Pas de logo : le nom, sobrement
        <span className="text-center font-display text-lg leading-tight font-semibold text-navy-900">{client.name}</span>
      )}
    </div>
  );
}
