import { Check, FileText, MessagesSquare, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Faq, Steps } from "@/components/home/sections";
import { btnOutline, btnPrimary, container, PageHero } from "@/components/page-hero";
import { Eyebrow, RichTitle } from "@/components/rich-title";
import { Link } from "@/i18n/navigation";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("nav.guide"), description: t("pageGuide.subtitle") };
}

export default async function GuidePage() {
  const t = await getTranslations("pageGuide");
  const docs = t.raw("docs") as string[];
  const cvTips = t.raw("cvTips") as string[];
  const interviewTips = t.raw("interviewTips") as string[];
  const scamPoints = t.raw("scamPoints") as string[];

  const tipCards = [
    { icon: FileText, title: t("cvTitle"), items: cvTips },
    { icon: MessagesSquare, title: t("interviewTitle"), items: interviewTips },
  ];

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} titleKey="pageGuide.title" subtitle={t("subtitle")}>
        <Link href="/jobs" className={btnPrimary}>
          {t("ctaJobs")}
        </Link>
        <Link href="/apply" className={btnOutline}>
          {t("ctaApply")}
        </Link>
      </PageHero>

      <Steps />

      {/* Documents à préparer */}
      <section className="bg-sand-100 py-20 lg:py-28">
        <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1.3fr]`}>
          <div>
            <Eyebrow>{t("docsEyebrow")}</Eyebrow>
            <RichTitle k="pageGuide.docsTitle" className="mt-3 text-4xl leading-tight font-semibold text-navy-900" />
            <p className="mt-5 text-lg leading-8 text-muted">{t("docsNote")}</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {docs.map((d) => (
              <li key={d} className="flex items-start gap-3 rounded-2xl bg-white p-5 ring-1 ring-line">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-rose-500 text-white">
                  <Check aria-hidden className="size-3.5" />
                </span>
                <span className="font-medium text-ink">{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Conseils CV et entretien */}
      <section className="py-20 lg:py-28">
        <div className={container}>
          <div className="max-w-2xl">
            <Eyebrow>{t("tipsEyebrow")}</Eyebrow>
            <RichTitle k="pageGuide.tipsTitle" className="mt-3 text-4xl leading-tight font-semibold text-navy-900" />
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {tipCards.map(({ icon: Icon, title, items }, i) => (
              <div key={title} className={`rounded-3xl p-7 ${i === 0 ? "bg-navy-900 text-white" : "bg-rose-50 text-ink"}`}>
                <div className="flex items-center gap-3">
                  <span
                    className={`flex size-12 items-center justify-center rounded-2xl ${i === 0 ? "bg-white/15" : "bg-white text-rose-500"}`}
                  >
                    <Icon aria-hidden className="size-6" />
                  </span>
                  <h3 className={`font-display text-2xl font-semibold ${i === 0 ? "" : "text-navy-900"}`}>{title}</h3>
                </div>
                <ul className="mt-6 space-y-3">
                  {items.map((item) => (
                    <li key={item} className="flex gap-3 leading-7">
                      <Check aria-hidden className={`mt-1 size-4 shrink-0 ${i === 0 ? "text-gold-300" : "text-rose-500"}`} />
                      <span className={i === 0 ? "text-white/85" : ""}>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mise en garde contre les arnaques */}
      <section className="px-4 pb-20 sm:px-6 lg:pb-28">
        <div className="mx-auto max-w-5xl rounded-[2rem] border-2 border-rose-500 bg-white p-7 sm:p-10">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500 text-white">
              <ShieldAlert aria-hidden className="size-6" />
            </span>
            <div>
              <h2 className="font-display text-3xl font-semibold text-navy-900">{t("scamTitle")}</h2>
              <p className="mt-2 leading-7 text-muted">{t("scamText")}</p>
            </div>
          </div>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {scamPoints.map((p) => (
              <li key={p} className="flex gap-3 rounded-2xl bg-rose-50 p-4 leading-7 text-ink">
                <Check aria-hidden className="mt-1 size-4 shrink-0 text-rose-600" />
                {p}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm leading-6 text-muted">
            {t("scamOfficial")}{" "}
            <a href={site.phoneHref} dir="ltr" className="font-semibold whitespace-nowrap text-navy-900 hover:text-rose-600">
              {site.phone}
            </a>{" "}
            ·{" "}
            <a href={`mailto:${site.email}`} dir="ltr" className="font-semibold text-navy-900 hover:text-rose-600">
              {site.email}
            </a>{" "}
            · <bdi dir="ltr">{site.domain}</bdi>
          </p>
        </div>
      </section>

      <div className="bg-sand-100">
        <Faq />
      </div>
    </>
  );
}
