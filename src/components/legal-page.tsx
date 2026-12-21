import { getLocale, getTranslations } from "next-intl/server";
import { container, PageHero } from "@/components/page-hero";
import { Link } from "@/i18n/navigation";

type Section = { title: string; paragraphs: string[] };

/** Gabarit commun aux pages juridiques (confidentialité, conditions). */
export async function LegalPage({ ns, related }: { ns: "privacyPage" | "termsPage"; related: { href: string; label: string } }) {
  const t = await getTranslations();
  const locale = await getLocale();
  const sections = t.raw(`${ns}.sections`) as Section[];
  const updated = new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date(t(`${ns}.updated`)));

  return (
    <>
      <PageHero eyebrow={t("legal.eyebrow")} titleKey={`${ns}.title`} subtitle={t(`${ns}.intro`)} />
      <div className={`${container} grid gap-10 py-14 lg:grid-cols-[260px_1fr] lg:py-20`}>
        <nav aria-label={t("legal.contents")} className="h-fit lg:sticky lg:top-32">
          <p className="text-xs font-semibold tracking-wider text-muted uppercase">{t("legal.contents")}</p>
          <ol className="mt-3 space-y-2 text-sm">
            {sections.map((s, i) => (
              <li key={s.title}>
                <a href={`#s${i + 1}`} className="text-navy-900 hover:text-rose-600">
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="max-w-3xl">
          <p className="text-sm text-muted">{t("legal.updated", { date: updated })}</p>
          {sections.map((s, i) => (
            <section key={s.title} id={`s${i + 1}`} className="mt-10 scroll-mt-32 first-of-type:mt-6">
              <h2 className="font-display text-2xl font-semibold text-navy-900">{s.title}</h2>
              <div className="mt-3 space-y-3 leading-8 text-ink">
                {s.paragraphs.map((p) =>
                  p.startsWith("- ") ? (
                    <p key={p} className="flex gap-3 ps-2">
                      <span aria-hidden className="text-rose-500">
                        •
                      </span>
                      <span>{p.slice(2)}</span>
                    </p>
                  ) : (
                    <p key={p}>{p}</p>
                  ),
                )}
              </div>
            </section>
          ))}
          <Link href={related.href} className="mt-12 inline-flex font-semibold text-rose-600 hover:text-rose-700">
            {related.label} →
          </Link>
        </article>
      </div>
    </>
  );
}
