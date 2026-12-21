import { Eye, HeartHandshake, type LucideIcon, Scale, Wallet } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Destinations, FinalCta, Services } from "@/components/home/sections";
import { btnOutline, btnPrimary, container, PageHero } from "@/components/page-hero";
import { Eyebrow, RichTitle } from "@/components/rich-title";
import { Link } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("nav.about"), description: t("pageAbout.subtitle") };
}

const valueIcons: LucideIcon[] = [Scale, Eye, HeartHandshake, Wallet];
const valueTones = ["bg-navy-900 text-white", "bg-rose-500 text-white", "bg-gold-100 text-navy-900", "bg-white text-navy-900 ring-1 ring-line"];

export default async function AboutPage() {
  const t = await getTranslations("pageAbout");
  const story = t.raw("story") as string[];
  const values = t.raw("values") as { title: string; text: string }[];
  const numbers = t.raw("numbers") as { value: string; label: string }[];

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} titleKey="pageAbout.title" subtitle={t("subtitle")}>
        <Link href="/jobs" className={btnPrimary}>
          {t("ctaJobs")}
        </Link>
        <Link href="/employers" className={btnOutline}>
          {t("ctaEmployers")}
        </Link>
      </PageHero>

      {/* Chiffres confirmés par l'agence uniquement */}
      <div className={`${container} relative -mt-8`}>
        <dl className="grid grid-cols-2 gap-3 rounded-3xl bg-white p-4 shadow-[0_20px_60px_-20px_rgba(11,39,69,0.3)] md:grid-cols-4">
          {numbers.map((n) => (
            <div key={n.label} className="rounded-2xl bg-sand-50 px-4 py-5 text-center">
              <dt className="sr-only">{n.label}</dt>
              <dd>
                <span className="block font-display text-3xl font-semibold text-rose-500">
                  <bdi>{n.value}</bdi>
                </span>
                <span className="mt-1 block text-sm text-muted">{n.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <section className="py-20 lg:py-28">
        <div className={`${container} grid items-center gap-14 lg:grid-cols-2`}>
          <div className="relative">
            <div aria-hidden className="absolute -start-4 -top-4 h-full w-full rounded-[2.5rem] bg-gold-100" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2.5rem]">
              <Image src="/photos/about-team.jpg" alt="" fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover object-[50%_12%]" />
            </div>
          </div>
          <div>
            <Eyebrow>{t("storyEyebrow")}</Eyebrow>
            <RichTitle k="pageAbout.storyTitle" className="mt-3 text-4xl leading-tight font-semibold text-navy-900" />
            <div className="mt-6 space-y-4 text-lg leading-8 text-muted">
              {story.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-sand-100 py-20 lg:py-28">
        <div className={container}>
          <div className="max-w-2xl">
            <Eyebrow>{t("valuesEyebrow")}</Eyebrow>
            <RichTitle k="pageAbout.valuesTitle" className="mt-3 text-4xl leading-tight font-semibold text-navy-900" />
          </div>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => {
              const Icon = valueIcons[i] ?? Scale;
              const tone = valueTones[i] ?? valueTones[3];
              const dark = i < 2;
              return (
                <li key={v.title} className={`rounded-3xl p-7 ${tone}`}>
                  <span
                    className={`flex size-12 items-center justify-center rounded-2xl ${dark ? "bg-white/15" : "bg-rose-50 text-rose-500"}`}
                  >
                    <Icon aria-hidden className="size-6" />
                  </span>
                  <h3 className="mt-6 font-display text-2xl font-semibold">{v.title}</h3>
                  <p className={`mt-2 leading-7 ${dark ? "text-white/80" : "text-muted"}`}>{v.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <Services />
      <Destinations />
      <div className="py-20 lg:py-28">
        <FinalCta />
      </div>
    </>
  );
}
