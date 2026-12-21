import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  CalendarClock,
  Check,
  FileText,
  Gift,
  GraduationCap,
  Info,
  MapPin,
  Users,
  Wallet,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ApplicationForm } from "@/components/jobs/application-form";
import { Eyebrow } from "@/components/rich-title";
import { Link } from "@/i18n/navigation";
import { getJobBySlug, getJobSlugs } from "@/lib/jobs/data";
import { formatPlace, type Job } from "@/lib/jobs/types";
import { site } from "@/lib/site";

const PLACEHOLDER = "__placeholder__";

// Pages des offres générées à l'avance ; une nouvelle offre est rendue à la demande.
export async function generateStaticParams() {
  const slugs = await getJobSlugs();
  // Au moins un paramètre est exigé par Next.js, même sans aucune offre.
  return (slugs.length ? slugs : [PLACEHOLDER]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/jobs/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const job = await getJobBySlug(slug, locale);
  if (!job) return {};
  const t = await getTranslations();
  const place = formatPlace(job.city, job.countryCode, locale);
  return {
    title: `${job.title} · ${place}`,
    description: job.description.slice(0, 160),
    // Les offres d'exemple ne doivent pas apparaître dans Google
    robots: job.isSample ? { index: false, follow: true } : undefined,
    openGraph: {
      title: `${job.title} · ${place}`,
      description: t("job.free"),
      // L'affiche sert d'aperçu quand l'offre est partagée (WhatsApp, Facebook…)
      images: job.posterUrl ? [job.posterUrl] : undefined,
    },
  };
}

export default function JobPage({ params }: PageProps<"/[locale]/jobs/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] animate-pulse bg-rose-50" />}>
      <JobDetail params={params} />
    </Suspense>
  );
}

async function JobDetail({ params }: { params: PageProps<"/[locale]/jobs/[slug]">["params"] }) {
  const { locale, slug } = await params;
  if (slug === PLACEHOLDER) notFound();
  const job = await getJobBySlug(slug, locale);
  if (!job) notFound();

  const t = await getTranslations();
  const place = formatPlace(job.city, job.countryCode, locale);
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "long" });

  const facts = [
    { icon: MapPin, label: t("job.location"), value: place },
    job.positions ? { icon: Users, label: t("job.openings"), value: t("job.positions", { count: job.positions }) } : null,
    job.experienceMinYears !== null
      ? { icon: GraduationCap, label: t("apply.experienceYears"), value: t("job.experience", { years: job.experienceMinYears }) }
      : null,
    job.contractType ? { icon: Briefcase, label: t("job.contract"), value: job.contractType } : null,
    job.salary ? { icon: Wallet, label: t("job.salary"), value: job.salary } : null,
    job.deadline ? { icon: CalendarClock, label: t("job.deadline"), value: dateFormat.format(new Date(job.deadline)) } : null,
    { icon: Info, label: t("job.employer"), value: job.employer ?? t("job.confidential") },
  ].filter((f) => f !== null);

  return (
    <>
      {!job.isSample && <JobPostingJsonLd job={job} locale={locale} />}

      <section className="relative overflow-hidden bg-rose-50">
        <div aria-hidden className="absolute -end-24 -top-24 size-80 rounded-full bg-rose-100" />
        <div className="relative mx-auto max-w-7xl px-4 pt-10 pb-14 sm:px-6 lg:pt-14">
          <Link href="/jobs" className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900 hover:text-rose-600">
            <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" />
            {t("job.back")}
          </Link>

          {job.isSample && (
            <p className="mt-6 flex items-start gap-2 rounded-xl border border-dashed border-gold-500 bg-gold-100/70 px-4 py-3 text-sm text-gold-700">
              <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
              {t("job.sampleBanner")}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Eyebrow>{t(`categories.${job.category}`)}</Eyebrow>
            {job.isSample && (
              <span className="rounded-full border border-dashed border-gold-500 px-2.5 py-0.5 text-[11px] font-medium text-gold-700">
                {t("jobs.sample")}
              </span>
            )}
          </div>
          <h1 className="mt-3 max-w-4xl font-display text-4xl leading-tight font-semibold text-navy-900 sm:text-5xl">
            {job.title}
          </h1>
          <p className="mt-4 flex items-center gap-2 text-lg text-muted">
            <MapPin aria-hidden className="size-5 text-rose-500" />
            {place}
          </p>
          {!job.isSample && (
            <a
              href="#apply"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-rose-500 px-7 py-3.5 font-semibold text-white hover:bg-rose-600"
            >
              {t("job.apply")}
            </a>
          )}
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_360px] lg:py-20">
        <div className="min-w-0 space-y-12">
          <section>
            <h2 className="font-display text-3xl font-semibold text-navy-900">{t("job.description")}</h2>
            <div className="mt-4 space-y-4 text-lg leading-8 whitespace-pre-line text-ink">{job.description}</div>
          </section>
          <List title={t("job.requirements")} items={job.requirements} icon={Check} />
          <List title={t("job.benefits")} items={job.benefits} icon={Gift} />
          <List title={t("job.documents")} items={job.documents} icon={FileText} />

          <section id="apply" className="scroll-mt-32">
            <Eyebrow>{t("apply.eyebrow")}</Eyebrow>
            <h2 className="mt-3 font-display text-3xl font-semibold text-navy-900">{t("apply.titleJob")}</h2>
            {job.isSample ? (
              <div className="mt-6 rounded-3xl border border-dashed border-gold-500 bg-gold-100/50 p-6">
                <p className="leading-7 text-gold-700">{t("job.sampleApply")}</p>
                <Link
                  href="/apply"
                  className="mt-5 inline-flex rounded-full bg-navy-900 px-6 py-3 font-semibold text-white hover:bg-rose-600"
                >
                  {t("jobsPage.spontaneousCta")}
                </Link>
              </div>
            ) : (
              <>
                <p className="mt-3 max-w-2xl leading-7 text-muted">{t("apply.intro")}</p>
                <div className="mt-6">
                  <ApplicationForm jobSlug={job.slug} whatsappHref={site.whatsappHref} />
                </div>
              </>
            )}
          </section>
        </div>

        <aside className="h-fit space-y-5 lg:sticky lg:top-32">
          {job.posterUrl && (
            <a href={job.posterUrl} target="_blank" rel="noopener" className="block overflow-hidden rounded-3xl bg-white ring-1 ring-line">
              <Image
                src={job.posterUrl}
                alt={t("job.posterAlt", { title: job.title })}
                width={720}
                height={900}
                sizes="(min-width: 1024px) 360px, 100vw"
                className="h-auto w-full"
                priority
              />
            </a>
          )}
          <dl className="divide-y divide-line rounded-3xl bg-white p-6 ring-1 ring-line">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                  <Icon aria-hidden className="size-5" />
                </span>
                <div>
                  <dt className="text-xs font-semibold tracking-wider text-muted uppercase">{label}</dt>
                  <dd className="mt-0.5 font-semibold text-navy-900">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
          <p className="flex gap-3 rounded-3xl bg-navy-900 p-6 text-sm leading-6 text-white">
            <BadgeCheck aria-hidden className="size-6 shrink-0 text-gold-300" />
            {t("job.free")}
          </p>
        </aside>
      </div>
    </>
  );
}

function List({ title, items, icon: Icon }: { title: string; items: string[]; icon: typeof Check }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="font-display text-3xl font-semibold text-navy-900">{title}</h2>
      <ul className="mt-5 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-lg leading-7 text-ink">
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-500">
              <Icon aria-hidden className="size-4" />
            </span>
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Données structurées Google for Jobs (offres réelles uniquement). */
function JobPostingJsonLd({ job, locale }: { job: Job; locale: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: [job.description, ...job.requirements].join("\n"),
    datePosted: job.publishedAt ?? undefined,
    validThrough: job.deadline ?? undefined,
    employmentType: "FULL_TIME",
    hiringOrganization: {
      "@type": "Organization",
      name: job.employer ?? "Alkwader Recruitment",
      sameAs: `https://${site.domain}`,
    },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: job.city ?? undefined, addressCountry: job.countryCode },
    },
    applicantLocationRequirements: { "@type": "Country", name: "TN" },
    directApply: true,
    url: `https://${site.domain}/${locale}/jobs/${job.slug}`,
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
