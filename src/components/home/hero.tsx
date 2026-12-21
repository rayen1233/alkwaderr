import { ArrowRight, BadgeCheck, ShieldCheck } from "lucide-react";
import { TunisiaFlag } from "@/components/tunisia-flag";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { JobSearchForm } from "@/components/jobs/search-form";
import { RichTitle } from "@/components/rich-title";
import { Link } from "@/i18n/navigation";


export async function Hero() {
  const t = await getTranslations();

  return (
    <section className="relative overflow-hidden bg-rose-50">
      {/* Formes décoratives */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 start-[8%] size-72 rounded-full bg-rose-100" />
        <div className="absolute top-40 -end-20 size-96 rounded-full bg-gold-100" />
        <div className="absolute bottom-10 start-[45%] size-40 rounded-full border-[18px] border-rose-200/60" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pt-14 pb-36 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-20 lg:pb-40">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-rose-600 shadow-sm">
              <TunisiaFlag className="shrink-0 rounded-[2px] ring-1 ring-black/10" />
              {t("hero.route")}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3 py-1 text-xs font-semibold text-white">
              <ShieldCheck aria-hidden className="size-3.5 text-gold-300" />
              {t("hero.badge")}
            </span>
          </div>

          <RichTitle
            k="hero.title"
            as="h1"
            className="mt-6 text-[2.6rem] leading-[1.1] font-semibold text-navy-900 sm:text-6xl sm:leading-[1.08]"
          />
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted">{t("hero.subtitle")}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/jobs"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-navy-800"
            >
              {t("hero.ctaJobs")}
              <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
            </Link>
            <Link
              href="/employers"
              className="inline-flex items-center justify-center rounded-full bg-rose-500 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-rose-600"
            >
              {t("hero.ctaHire")}
            </Link>
          </div>

          <p className="mt-6 flex items-center gap-2 text-sm font-semibold text-navy-900">
            <BadgeCheck aria-hidden className="size-5 text-rose-500" />
            {t("hero.free")}
          </p>
        </div>

        {/* Photos, à la place des illustrations de la maquette */}
        <div className="relative mx-auto h-[420px] w-full max-w-[520px] sm:h-[500px]">
          <figure className="absolute start-0 top-6 h-[78%] w-[58%] overflow-hidden rounded-[2rem] bg-rose-200 shadow-xl ring-8 ring-white">
            <Image
              src="/photos/hero-nurse.jpg"
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 300px, 55vw"
              className="object-cover object-top"
            />
            <figcaption className="absolute bottom-3 start-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-navy-900">
              {t("hero.photo1")}
            </figcaption>
          </figure>
          <figure className="absolute end-0 bottom-0 h-[64%] w-[50%] overflow-hidden rounded-[2rem] bg-gold-100 shadow-xl ring-8 ring-white">
            <Image
              src="/photos/hero-engineer.jpg"
              alt=""
              fill
              sizes="(min-width: 1024px) 260px, 48vw"
              className="object-cover object-top"
            />
            <figcaption className="absolute bottom-3 start-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-navy-900">
              {t("hero.photo2")}
            </figcaption>
          </figure>
          <div className="absolute end-2 top-0 rounded-2xl bg-navy-900 px-5 py-4 text-white shadow-xl">
            <p className="font-display text-3xl font-semibold text-gold-300">
              <bdi>{t("hero.placed")}</bdi>
            </p>
            <p className="mt-1 max-w-[10rem] text-xs leading-5 text-white/80">{t("hero.placedLabel")}</p>
          </div>
        </div>
      </div>

      {/* Barre de recherche d'offres */}
      <div className="relative mx-auto -mt-24 max-w-6xl px-4 pb-14 sm:px-6">
        <JobSearchForm />
      </div>
    </section>
  );
}

export async function SectorRibbon() {
  const t = await getTranslations("ribbon");
  const items = t.raw("items") as string[];

  return (
    <section className="bg-rose-500 text-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-4 py-6 text-center sm:px-6">
        <p className="shrink-0 text-sm font-semibold tracking-wide text-white/85">{t("lead")}</p>
        <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-display text-lg italic sm:text-xl rtl:not-italic">
          {items.map((item, i) => (
            <li key={item} className="flex items-center gap-4">
              {i > 0 && <span aria-hidden className="text-gold-300 not-italic">✦</span>}
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
