import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Globe,
  Handshake,
  type LucideIcon,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  Quote,
  Search,
  Timer,
  UserRound,
  Users,
} from "lucide-react";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { EmployerTabs, FieldsAccordion, JobsPreview } from "@/components/home/interactive";
import { Skyline } from "@/components/home/skyline";
import { Eyebrow, RichTitle } from "@/components/rich-title";
import { Link } from "@/i18n/navigation";
import { toCards } from "@/lib/jobs/card";
import { getJobs } from "@/lib/jobs/data";
import { site } from "@/lib/site";

type Item = { title: string; text: string };

const container = "mx-auto max-w-7xl px-4 sm:px-6";

/* ---------- Un recrutement à visage humain ---------- */

const humanIcons: LucideIcon[] = [BadgeCheck, UserRound, Globe, Timer];
const humanTones = [
  "bg-rose-500 text-white",
  "bg-gold-500 text-navy-950",
  "bg-navy-900 text-white",
  "bg-rose-100 text-navy-900",
];

export async function HumanTouch() {
  const t = await getTranslations("human");
  const items = t.raw("items") as Item[];

  return (
    <section className="py-20 lg:py-28">
      <div className={container}>
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <RichTitle k="human.title" className="mt-3 text-4xl font-semibold text-navy-900 sm:text-5xl" />
          <p className="mt-5 text-lg leading-8 text-muted">{t("text")}</p>
        </div>
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, i) => {
            const Icon = humanIcons[i];
            return (
              <li key={item.title} className={`flex flex-col rounded-3xl p-7 ${humanTones[i]}`}>
                <div className="flex items-center justify-between">
                  <span className={`flex size-12 items-center justify-center rounded-2xl ${i === 3 ? "bg-white text-rose-500" : "bg-white/20"}`}>
                    <Icon aria-hidden className="size-6" />
                  </span>
                  <span className="font-display text-4xl font-semibold opacity-40">0{i + 1}</span>
                </div>
                <h3 className="mt-8 font-display text-xl font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 opacity-85">{item.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Qui sommes-nous ---------- */

export async function AboutBlock() {
  const t = await getTranslations("about");
  const points = t.raw("points") as string[];

  return (
    <section className="pb-20 lg:pb-28">
      <div className={`${container} grid items-center gap-14 lg:grid-cols-2`}>
        <div className="relative">
          <div className="absolute -start-4 -top-4 h-full w-full rounded-[2.5rem] bg-gold-100" aria-hidden />
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2.5rem]">
            <Image src="/photos/about-team.jpg" alt="" fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover object-[50%_12%]" />
          </div>
          <div className="absolute -bottom-6 end-6 rounded-2xl bg-white px-5 py-4 shadow-xl">
            <p className="font-display text-3xl font-semibold text-rose-500">
              <bdi>{t("years")}</bdi>
            </p>
            <p className="text-sm text-muted">{t("yearsLabel")}</p>
          </div>
          <span className="absolute start-6 top-6 rounded-full bg-navy-900 px-4 py-1.5 text-xs font-semibold text-white">
            {t("badge")}
          </span>
        </div>
        <div>
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <RichTitle k="about.title" className="mt-3 text-4xl leading-tight font-semibold text-navy-900 sm:text-[2.75rem]" />
          <p className="mt-6 text-lg leading-8 text-muted">{t("text")}</p>
          <ul className="mt-7 grid gap-3 sm:grid-cols-2">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-3 font-medium text-ink">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gold-100 text-gold-700">
                  <Check aria-hidden className="size-3.5" />
                </span>
                {p}
              </li>
            ))}
          </ul>
          <Link
            href="/about"
            className="mt-9 inline-flex items-center gap-2 rounded-full bg-navy-900 px-6 py-3 font-semibold text-white transition-colors hover:bg-rose-600"
          >
            {t("cta")}
            <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- Offres d'emploi (6 dernières, ou exemples si la base n'est pas branchée) ---------- */

export async function JobsSection() {
  const t = await getTranslations("jobs");
  const locale = await getLocale();
  const jobs = (await getJobs(locale)).slice(0, 6);
  if (jobs.length === 0) return null;
  const cards = await toCards(jobs, locale);
  const hasSamples = jobs.some((j) => j.isSample);

  return (
    <section className="bg-sand-100 py-20 lg:py-28">
      <div className={container}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Eyebrow>{t("eyebrow")}</Eyebrow>
            <RichTitle k="jobs.title" className="mt-3 text-4xl font-semibold text-navy-900 sm:text-5xl" />
          </div>
          <Link href="/jobs" className="inline-flex items-center gap-2 font-semibold text-rose-600 hover:text-rose-700">
            {t("viewAll")}
            <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
          </Link>
        </div>
        {hasSamples && (
          <p className="mt-6 inline-flex items-center gap-2 rounded-xl border border-dashed border-gold-500 bg-gold-100/60 px-4 py-2 text-sm text-gold-700">
            {t("sampleNote")}
          </p>
        )}
        <JobsPreview jobs={cards} labels={{ all: t("all"), sample: t("sample"), apply: t("apply") }} />
        <div className="mt-10 text-center">
          <Link
            href="/apply"
            className="inline-flex items-center gap-2 rounded-full border-2 border-navy-900 px-6 py-3 font-semibold text-navy-900 transition-colors hover:bg-navy-900 hover:text-white"
          >
            {t("spontaneous")}
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- Secteurs ---------- */

export async function FieldsSection() {
  const t = await getTranslations("fields");
  const fields = t.raw("items") as { key: string; title: string; text: string }[];

  return (
    <section className="py-20 lg:py-28">
      <div className={container}>
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <RichTitle k="fields.title" className="mt-3 text-4xl font-semibold text-navy-900 sm:text-5xl" />
          <p className="mt-5 text-lg leading-8 text-muted">{t("text")}</p>
        </div>
        <FieldsAccordion fields={fields} explore={t("explore")} />
      </div>
    </section>
  );
}

/* ---------- Destinations ---------- */

export async function Destinations() {
  const t = await getTranslations("destinations");
  const items = t.raw("items") as { code: string; country: string; cities: string }[];

  return (
    <section className="relative overflow-hidden bg-navy-900 pt-20 text-white lg:pt-24">
      <div className={`${container} relative z-10`}>
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <RichTitle k="destinations.title" gold className="text-4xl font-semibold sm:text-5xl" />
          <p className="text-lg leading-8 text-white/75">{t("text")}</p>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
            {items.map((d) => (
              <li key={d.code} className="rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-sm">
                <p className="flex items-center gap-2 font-semibold">
                  <MapPin aria-hidden className="size-4 shrink-0 text-rose-500" />
                  {d.country}
                </p>
                <p className="mt-1 text-sm text-white/65">{d.cities}</p>
              </li>
            ))}
        </ul>
      </div>
      <Skyline className="mt-12 h-40 w-full text-navy-800 sm:h-52" />
    </section>
  );
}

/* ---------- Services ---------- */

const serviceIcons: LucideIcon[] = [Globe, Search, Compass, Handshake, UserRound, Plane];

export async function Services() {
  const t = await getTranslations("services");
  const items = t.raw("items") as Item[];

  return (
    <section id="services" className="scroll-mt-28 py-20 lg:py-28">
      <div className={container}>
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <RichTitle k="services.title" className="mt-3 text-4xl font-semibold text-navy-900 sm:text-5xl" />
          <p className="mt-5 text-lg leading-8 text-muted">{t("text")}</p>
        </div>
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((s, i) => {
            const Icon = serviceIcons[i];
            return (
              <li
                key={s.title}
                className="group flex flex-col rounded-3xl border border-line bg-white p-7 transition-all hover:-translate-y-1 hover:border-rose-200 hover:shadow-xl"
              >
                <span className="flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 transition-colors group-hover:bg-rose-500 group-hover:text-white">
                  <Icon aria-hidden className="size-6" />
                </span>
                <h3 className="mt-6 font-display text-xl font-semibold text-navy-900">{s.title}</h3>
                <p className="mt-2 grow text-sm leading-6 text-muted">{s.text}</p>
                <Link href="/about" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600">
                  {t("more")}
                  <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Étapes ---------- */

export async function Steps() {
  const t = await getTranslations("steps");
  const items = t.raw("items") as Item[];

  return (
    <section id="process" className="scroll-mt-28 bg-rose-50 py-20 lg:py-28">
      <div className={`${container} grid items-center gap-14 lg:grid-cols-[1fr_1.25fr]`}>
        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem]">
            <Image src="/photos/steps-candidate.jpg" alt="" fill sizes="(min-width: 1024px) 500px, 100vw" className="object-cover" />
          </div>
          <div className="absolute -end-4 bottom-10 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-xl sm:-end-8">
            <span className="flex size-11 items-center justify-center rounded-full bg-rose-500 text-white">
              <Briefcase aria-hidden className="size-5" />
            </span>
            <div>
              <p className="font-semibold text-navy-900">{t("card")}</p>
              <p className="text-xs text-muted">{t("cardLabel")}</p>
            </div>
          </div>
        </div>
        <div>
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <RichTitle k="steps.title" className="mt-3 text-4xl leading-tight font-semibold text-navy-900 sm:text-[2.75rem]" />
          <p className="mt-5 text-lg leading-8 text-muted">{t("text")}</p>
          <ol className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {items.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-rose-500 bg-white font-display text-lg font-semibold text-rose-600">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-navy-900">{s.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------- Employeurs ---------- */

export async function EmployersBlock() {
  const t = await getTranslations("employers");
  const tabs = t.raw("tabs") as { label: string; text: string; points: string[] }[];

  return (
    <section className="bg-sand-100 py-20 lg:py-28">
      <div className={`${container} grid items-center gap-14 lg:grid-cols-[1.2fr_1fr]`}>
        <div>
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <RichTitle k="employers.title" className="mt-3 text-4xl leading-tight font-semibold text-navy-900 sm:text-[2.75rem]" />
          <EmployerTabs tabs={tabs} />
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/employers#request"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-rose-600"
            >
              {t("ctaRequest")}
              <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
            </Link>
            <Link
              href="/employers#portal"
              className="inline-flex items-center justify-center rounded-full border-2 border-navy-900 px-6 py-3 font-semibold text-navy-900 transition-colors hover:bg-navy-900 hover:text-white"
            >
              {t("ctaPortal")}
            </Link>
          </div>
        </div>
        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] lg:aspect-[4/5]">
            <Image src="/photos/employers-call.jpg" alt="" fill sizes="(min-width: 1024px) 480px, 100vw" className="object-cover" />
          </div>
          <div className="absolute -start-4 top-10 flex items-center gap-3 rounded-2xl bg-navy-900 p-4 text-white shadow-xl sm:-start-8">
            <span className="flex size-10 items-center justify-center rounded-full bg-gold-500 text-navy-950">
              <Users aria-hidden className="size-5" />
            </span>
            <div>
              <p className="font-semibold">{t("badge")}</p>
              <p className="text-xs text-white/70">{t("badgeLabel")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Témoignages : aucun faux témoignage en production ---------- */

export async function Testimonials() {
  if (process.env.NODE_ENV !== "development") return null;
  const t = await getTranslations("testimonials");

  return (
    <section className="py-20 lg:py-28">
      <div className={container}>
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <RichTitle k="testimonials.title" className="mt-3 text-4xl font-semibold text-navy-900 sm:text-5xl" />
        </div>
        <div className="mx-auto mt-10 flex max-w-3xl flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-gold-500 bg-gold-100/50 p-10 text-center">
          <Quote aria-hidden className="size-10 text-gold-500" />
          <p className="text-lg text-navy-900">{t("placeholder")}</p>
          <p className="text-xs font-semibold tracking-wider text-gold-700 uppercase">{t("devOnly")}</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

export async function Faq() {
  const t = await getTranslations("faq");
  const items = t.raw("items") as { q: string; a: string }[];

  return (
    <section id="faq" className="scroll-mt-28 py-20 lg:py-28">
      <div className={`${container} grid gap-12 lg:grid-cols-[1fr_1.6fr]`}>
        <div>
          <RichTitle k="faq.title" className="text-4xl font-semibold text-navy-900 sm:text-5xl" />
          <p className="mt-5 text-lg leading-8 text-muted">{t("text")}</p>
          <a
            href={site.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#25d366] px-6 py-3 font-semibold text-white transition-opacity hover:opacity-90"
          >
            <MessageCircle aria-hidden className="size-5" />
            {t("whatsapp")}
          </a>
        </div>
        <div className="space-y-3">
          {items.map((item, i) => (
            <details
              key={item.q}
              open={i === 0}
              className="group rounded-2xl border border-line bg-white transition-colors open:border-navy-900 open:bg-navy-900"
            >
              <summary className="flex cursor-pointer items-center justify-between gap-4 p-5 font-semibold text-navy-900 group-open:text-white">
                {item.q}
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600 transition-transform group-open:rotate-180 group-open:bg-white/15 group-open:text-white">
                  <ChevronDown aria-hidden className="size-4" />
                </span>
              </summary>
              <p className="px-5 pb-5 leading-7 text-white/80">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Appel à l'action ---------- */

export async function FinalCta() {
  const t = await getTranslations("cta");

  return (
    <section className="px-4 sm:px-6">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-navy-900 px-6 pt-16 text-center text-white sm:px-12">
        <div aria-hidden className="absolute -top-20 -start-20 size-64 rounded-full bg-rose-500/20" />
        <div aria-hidden className="absolute -end-16 top-10 size-48 rounded-full bg-gold-500/15" />
        <RichTitle k="cta.title" gold className="relative mx-auto max-w-3xl text-3xl leading-tight font-semibold sm:text-5xl sm:leading-tight" />
        <div className="relative mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/employers#request"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-500 px-7 py-3.5 font-semibold whitespace-nowrap text-white transition-colors hover:bg-rose-600"
          >
            {t("request")}
            <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
          </Link>
          <Link
            href="/jobs"
            className="inline-flex items-center justify-center rounded-full bg-white px-7 py-3.5 font-semibold whitespace-nowrap text-navy-900 transition-colors hover:bg-gold-100"
          >
            {t("findJob")}
          </Link>
        </div>
        <Skyline className="relative mt-12 h-28 w-full text-navy-800 sm:h-36" />
      </div>
    </section>
  );
}

/* ---------- Bureau ---------- */

export async function Office() {
  const t = await getTranslations();
  const { lat, lng } = site.map;
  const d = 0.008;
  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d},${lat - d / 2},${lng + d},${lat + d / 2}&layer=mapnik&marker=${lat},${lng}`;

  const cards = [
    { icon: MapPin, label: t("office.address"), value: t("footer.address") },
    { icon: Clock, label: t("office.hours"), value: t("footer.hours") },
    { icon: Phone, label: t("office.phone"), value: site.phone, href: site.phoneHref, ltr: true },
    { icon: Mail, label: t("office.email"), value: site.email, href: `mailto:${site.email}`, ltr: true },
  ];

  return (
    <section className="py-20 lg:py-28">
      <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1.2fr]`}>
        <div>
          <Eyebrow>{t("office.eyebrow")}</Eyebrow>
          <RichTitle k="office.title" className="mt-3 text-4xl font-semibold text-navy-900 sm:text-5xl" />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {cards.map(({ icon: Icon, label, value, href, ltr }) => (
              <li key={label} className="rounded-2xl bg-sand-100 p-5">
                <Icon aria-hidden className="size-5 text-rose-500" />
                <p className="mt-3 text-xs font-semibold tracking-wider text-muted uppercase">{label}</p>
                {href ? (
                  <a href={href} dir={ltr ? "ltr" : undefined} className="mt-1 block font-semibold break-words text-navy-900 hover:text-rose-600">
                    {value}
                  </a>
                ) : (
                  <p className="mt-1 text-sm font-semibold text-navy-900">{value}</p>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={site.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25d366] px-6 py-3 font-semibold text-white hover:opacity-90"
            >
              <MessageCircle aria-hidden className="size-5" />
              {t("office.whatsapp")}
            </a>
            <a
              href={site.directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-navy-900 px-6 py-3 font-semibold text-navy-900 hover:bg-navy-900 hover:text-white"
            >
              <MapPin aria-hidden className="size-5" />
              {t("office.directions")}
            </a>
          </div>
        </div>
        <div className="min-h-[380px] overflow-hidden rounded-[2rem] ring-1 ring-line">
          <iframe
            title={t("office.mapTitle")}
            src={mapSrc}
            loading="lazy"
            className="h-full min-h-[380px] w-full border-0"
          />
        </div>
      </div>
    </section>
  );
}
