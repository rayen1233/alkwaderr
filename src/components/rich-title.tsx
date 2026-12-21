import { getTranslations } from "next-intl/server";

type Props = {
  k: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  /** Mots mis en valeur en doré (sur fond sombre) au lieu du rose */
  gold?: boolean;
};

/** Titre de la maquette : serif, avec les mots entre <em> en italique coloré. */
export async function RichTitle({ k, as: Tag = "h2", className = "", gold = false }: Props) {
  const t = await getTranslations();
  return (
    <Tag className={`font-display ${gold ? "title-em-gold" : "title-em"} ${className}`}>
      {t.rich(k, { em: (chunks) => <em>{chunks}</em> })}
    </Tag>
  );
}

export function Eyebrow({
  children,
  tone = "rose",
}: {
  children: React.ReactNode;
  tone?: "rose" | "gold" | "light";
}) {
  const color = { rose: "text-rose-600", gold: "text-gold-700", light: "text-gold-300" }[tone];
  return (
    <p className={`text-xs font-semibold tracking-[0.18em] uppercase ${color}`}>
      {children}
    </p>
  );
}
