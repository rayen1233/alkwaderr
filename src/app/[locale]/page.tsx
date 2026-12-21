import { getTranslations } from "next-intl/server";
import { ClientsSection } from "@/components/home/clients";
import { Hero, SectorRibbon } from "@/components/home/hero";
import { JobsTicker } from "@/components/home/jobs-ticker";
import {
  AboutBlock,
  Destinations,
  EmployersBlock,
  Faq,
  FieldsSection,
  FinalCta,
  HumanTouch,
  JobsSection,
  Office,
  Services,
  Steps,
  Testimonials,
} from "@/components/home/sections";
import { site } from "@/lib/site";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  const t = await getTranslations();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EmploymentAgency",
    name: t("meta.siteName"),
    alternateName: ["Alkwader Recruitment", "كوادر للتوظيف"],
    url: `https://${site.domain}/${locale}`,
    logo: `https://${site.domain}/brand/logo-alkawader.png`,
    telephone: site.phone,
    email: site.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Rue 8 Janvier 1952, Immeuble 5, Bureau 4",
      addressLocality: "Grombalia",
      postalCode: "8030",
      addressCountry: "TN",
    },
    geo: { "@type": "GeoCoordinates", latitude: site.map.lat, longitude: site.map.lng },
    openingHours: ["Mo-Fr 08:00-17:00", "Sa 08:00-13:00"],
    sameAs: Object.values(site.social),
  };

  const faq = t.raw("faq.items") as { q: string; a: string }[];
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, faqLd]).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <JobsTicker />
      <SectorRibbon />
      <HumanTouch />
      <AboutBlock />
      <ClientsSection />
      <JobsSection />
      <FieldsSection />
      <Destinations />
      <Services />
      <Steps />
      <EmployersBlock />
      <Testimonials />
      <Faq />
      <FinalCta />
      <Office />
    </>
  );
}
