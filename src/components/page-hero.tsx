import { Eyebrow, RichTitle } from "@/components/rich-title";

/** En-tête rose des pages intérieures, dans le style de l'accueil. */
export function PageHero({
  eyebrow,
  titleKey,
  subtitle,
  children,
  align = "center",
}: {
  eyebrow: string;
  /** Clé de traduction du titre (les mots entre <em> sont mis en valeur). */
  titleKey: string;
  subtitle?: string;
  children?: React.ReactNode;
  align?: "center" | "start";
}) {
  const center = align === "center";
  return (
    <section className="relative overflow-hidden bg-rose-50">
      <div aria-hidden className="absolute -top-24 start-[10%] size-72 rounded-full bg-rose-100" />
      <div aria-hidden className="absolute -end-20 top-10 size-80 rounded-full bg-gold-100" />
      <div className={`relative mx-auto max-w-7xl px-4 pt-14 pb-16 sm:px-6 lg:pt-20 lg:pb-20 ${center ? "text-center" : ""}`}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <RichTitle
          k={titleKey}
          as="h1"
          className={`mt-3 max-w-3xl text-4xl leading-tight font-semibold text-navy-900 sm:text-5xl ${center ? "mx-auto" : ""}`}
        />
        {subtitle && (
          <p className={`mt-5 max-w-2xl text-lg leading-8 text-muted ${center ? "mx-auto" : ""}`}>{subtitle}</p>
        )}
        {children && <div className={`mt-8 flex flex-col gap-3 sm:flex-row ${center ? "justify-center" : ""}`}>{children}</div>}
      </div>
    </section>
  );
}

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-rose-500 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-rose-600";
export const btnOutline =
  "inline-flex items-center justify-center gap-2 rounded-full border-2 border-navy-900 px-7 py-3 font-semibold text-navy-900 transition-colors hover:bg-navy-900 hover:text-white";
export const container = "mx-auto max-w-7xl px-4 sm:px-6";
