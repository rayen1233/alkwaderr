"use client";

import { ArrowRight, Check } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { JobCard, type JobCardData, type JobCardLabels } from "@/components/jobs/job-card";
import { Link } from "@/i18n/navigation";

/* ---------- Aperçu des offres avec filtres par secteur ---------- */

export function JobsPreview({
  jobs,
  labels,
}: {
  jobs: JobCardData[];
  labels: JobCardLabels & { all: string };
}) {
  const sectors = Array.from(new Map(jobs.map((j) => [j.category, j.categoryLabel])));
  const [active, setActive] = useState<string | null>(null);
  const shown = active ? jobs.filter((j) => j.category === active) : jobs;

  const chip = (selected: boolean) =>
    `rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
      selected
        ? "border-navy-900 bg-navy-900 text-white"
        : "border-line bg-white text-navy-900 hover:border-rose-500 hover:text-rose-600"
    }`;

  return (
    <>
      {sectors.length > 1 && (
        <div className="mt-8 flex flex-wrap gap-2" role="group">
          <button type="button" aria-pressed={active === null} className={chip(active === null)} onClick={() => setActive(null)}>
            {labels.all}
          </button>
          {sectors.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={active === key} className={chip(active === key)} onClick={() => setActive(key)}>
              {label}
            </button>
          ))}
        </div>
      )}

      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((job) => {
          const i = jobs.indexOf(job);
          // Comme sur la maquette : quelques cartes mises en avant en couleur
          const tone = i === 0 ? "navy" : i === 3 ? "rose" : "white";
          return (
            <li key={job.slug}>
              <JobCard job={job} labels={labels} tone={tone} />
            </li>
          );
        })}
      </ul>
    </>
  );
}

/* ---------- Secteurs en panneaux dépliables ---------- */

type Field = { key: string; title: string; text: string };

export function FieldsAccordion({ fields, explore }: { fields: Field[]; explore: string }) {
  const [open, setOpen] = useState(0);

  return (
    <div className="mt-10 flex flex-col gap-3 lg:h-[460px] lg:flex-row">
      {fields.map((f, i) => {
        const isOpen = i === open;
        return (
          <div
            key={f.key}
            className={`relative overflow-hidden rounded-3xl transition-[flex-grow,height] duration-500 ease-out ${
              isOpen ? "h-80 lg:h-auto lg:grow-[3]" : "h-24 lg:h-auto lg:grow"
            } lg:basis-0`}
          >
            <Image
              src={`/photos/field-${f.key}.jpg`}
              alt=""
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <div
              className={`absolute inset-0 transition-colors ${
                isOpen ? "bg-gradient-to-t from-navy-950/90 via-navy-950/30 to-transparent" : "bg-navy-950/60"
              }`}
            />
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(i)}
              onMouseEnter={() => setOpen(i)}
              className={`absolute inset-0 flex flex-col justify-end text-start text-white ${isOpen ? "p-6" : "p-5 lg:p-4"}`}
            >
              <span className="text-xs font-semibold tracking-widest text-gold-300">0{i + 1}</span>
              <span className={`mt-1 font-display font-semibold ${isOpen ? "text-2xl" : "text-xl lg:text-base lg:leading-tight"}`}>{f.title}</span>
              {isOpen && (
                <span className="mt-2 max-w-md text-sm leading-6 text-white/85">{f.text}</span>
              )}
            </button>
            {isOpen && (
              <Link
                href={{ pathname: "/jobs", query: { category: f.key } }}
                className="absolute end-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-rose-50"
              >
                {explore}
                <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
              </Link>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Onglets employeurs ---------- */

type Tab = { label: string; text: string; points: string[] };

export function EmployerTabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(0);
  const tab = tabs[active];

  return (
    <div className="mt-8">
      <div role="tablist" className="flex flex-wrap gap-2 rounded-full bg-white/70 p-1.5 ring-1 ring-line">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            type="button"
            role="tab"
            id={`emp-tab-${i}`}
            aria-selected={i === active}
            aria-controls="emp-panel"
            onClick={() => setActive(i)}
            className={`grow rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              i === active ? "bg-navy-900 text-white" : "text-navy-900 hover:text-rose-600"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="emp-panel" aria-labelledby={`emp-tab-${active}`} className="mt-6">
        <p className="text-lg leading-8 text-muted">{tab.text}</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {tab.points.map((p) => (
            <li key={p} className="flex items-start gap-3 text-ink">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-rose-500 text-white">
                <Check aria-hidden className="size-3.5" />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
