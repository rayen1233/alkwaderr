import { BadgeCheck, Clock } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ApplicationForm } from "@/components/jobs/application-form";
import { Eyebrow, RichTitle } from "@/components/rich-title";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("jobsPage.spontaneousCta"), description: t("apply.pageSubtitle") };
}

// Candidature spontanée : sans offre précise
export default async function ApplyPage() {
  const t = await getTranslations();
  const points = [
    { icon: BadgeCheck, text: t("job.free") },
    { icon: Clock, text: t("apply.intro") },
  ];

  return (
    <section className="relative overflow-hidden bg-rose-50">
      <div aria-hidden className="absolute -top-24 start-[8%] size-72 rounded-full bg-rose-100" />
      <div aria-hidden className="absolute -end-24 top-40 size-80 rounded-full bg-gold-100" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:py-20">
        <div>
          <Eyebrow>{t("apply.eyebrow")}</Eyebrow>
          <RichTitle
            k="apply.titleSpontaneous"
            as="h1"
            className="mt-3 text-4xl leading-tight font-semibold text-navy-900 sm:text-5xl"
          />
          <p className="mt-5 text-lg leading-8 text-muted">{t("apply.pageSubtitle")}</p>
          <ul className="mt-8 space-y-4">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex gap-3 leading-7 text-ink">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-rose-500 shadow-sm">
                  <Icon aria-hidden className="size-5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <ApplicationForm whatsappHref={site.whatsappHref} />
      </div>
    </section>
  );
}
