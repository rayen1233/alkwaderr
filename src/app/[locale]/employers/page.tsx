import { BadgeCheck, Clock, Handshake, Languages, type LucideIcon, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/contact-form";
import { btnOutline, btnPrimary, container, PageHero } from "@/components/page-hero";
import { Eyebrow, RichTitle } from "@/components/rich-title";
import { jobCategories } from "@/lib/jobs/types";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("nav.employers"), description: t("pageEmployers.subtitle") };
}

const whyIcons: LucideIcon[] = [BadgeCheck, Languages, ShieldCheck, Handshake];

export default async function EmployersPage() {
  const t = await getTranslations();
  const why = t.raw("pageEmployers.why") as { title: string; text: string }[];
  const process = t.raw("pageEmployers.process") as { title: string; text: string }[];

  return (
    <>
      <PageHero eyebrow={t("pageEmployers.eyebrow")} titleKey="pageEmployers.title" subtitle={t("pageEmployers.subtitle")}>
        <a href="#request" className={btnPrimary}>
          {t("pageEmployers.ctaRequest")}
        </a>
        <a href="#process" className={btnOutline}>
          {t("pageEmployers.ctaProcess")}
        </a>
      </PageHero>

      {/* Pourquoi des talents tunisiens */}
      <section className="py-20 lg:py-28">
        <div className={`${container} grid items-center gap-14 lg:grid-cols-[1fr_1.2fr]`}>
          <div className="relative">
            <div aria-hidden className="absolute -end-4 -top-4 h-full w-full rounded-[2.5rem] bg-rose-100" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem]">
              <Image src="/images/employers-call.jpg" alt="" fill sizes="(min-width: 1024px) 480px, 100vw" className="object-cover" />
            </div>
          </div>
          <div>
            <Eyebrow>{t("pageEmployers.whyEyebrow")}</Eyebrow>
            <RichTitle k="pageEmployers.whyTitle" className="mt-3 text-4xl leading-tight font-semibold text-navy-900" />
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {why.map((w, i) => {
                const Icon = whyIcons[i] ?? BadgeCheck;
                return (
                  <li key={w.title} className="rounded-3xl bg-sand-100 p-6">
                    <Icon aria-hidden className="size-6 text-rose-500" />
                    <h3 className="mt-4 text-lg font-semibold text-navy-900">{w.title}</h3>
                    <p className="mt-1.5 leading-7 text-muted">{w.text}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* Déroulement d'un recrutement */}
      <section id="process" className="scroll-mt-28 bg-navy-900 py-20 text-white lg:py-28">
        <div className={container}>
          <div className="max-w-2xl">
            <Eyebrow tone="light">{t("pageEmployers.processEyebrow")}</Eyebrow>
            <RichTitle k="pageEmployers.processTitle" gold className="mt-3 text-4xl leading-tight font-semibold" />
          </div>
          <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {process.map((p, i) => (
              <li key={p.title} className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
                <span className="font-display text-4xl font-semibold text-gold-300">
                  <bdi>{String(i + 1).padStart(2, "0")}</bdi>
                </span>
                <h3 className="mt-4 text-lg font-semibold">{p.title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/75">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Secteurs */}
      <section className="py-20 lg:py-24">
        <div className={`${container} text-center`}>
          <Eyebrow>{t("pageEmployers.sectorsEyebrow")}</Eyebrow>
          <RichTitle k="pageEmployers.sectorsTitle" className="mx-auto mt-3 max-w-2xl text-4xl leading-tight font-semibold text-navy-900" />
          <ul className="mx-auto mt-10 flex max-w-4xl flex-wrap justify-center gap-3">
            {jobCategories
              .filter((c) => c !== "other")
              .map((c) => (
                <li key={c} className="rounded-full border border-line bg-white px-5 py-2.5 font-semibold text-navy-900">
                  {t(`categories.${c}`)}
                </li>
              ))}
          </ul>
          <p className="mx-auto mt-6 max-w-xl text-muted">{t("pageEmployers.sectorsText")}</p>
        </div>
      </section>

      {/* Demande de candidats */}
      <section id="request" className="scroll-mt-28 bg-rose-50 py-20 lg:py-28">
        <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1.4fr]`}>
          <div>
            <Eyebrow>{t("pageEmployers.requestEyebrow")}</Eyebrow>
            <RichTitle k="pageEmployers.requestTitle" className="mt-3 text-4xl leading-tight font-semibold text-navy-900" />
            <p className="mt-5 text-lg leading-8 text-muted">{t("pageEmployers.requestText")}</p>
            <div id="portal" className="mt-8 scroll-mt-28 rounded-3xl bg-white p-6 ring-1 ring-line">
              <p className="flex items-center gap-2 font-semibold text-navy-900">
                <Clock aria-hidden className="size-5 text-rose-500" />
                {t("pageEmployers.portalTitle")}
              </p>
              <p className="mt-2 leading-7 text-muted">{t("pageEmployers.portalText")}</p>
            </div>
          </div>
          <ContactForm kind="employer_request" whatsappHref={site.whatsappHref} />
        </div>
      </section>
    </>
  );
}
