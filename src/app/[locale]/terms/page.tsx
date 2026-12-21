import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LegalPage } from "@/components/legal-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("footer.terms"), description: t("termsPage.intro") };
}

export default async function TermsPage() {
  const t = await getTranslations();
  return <LegalPage ns="termsPage" related={{ href: "/privacy", label: t("footer.privacy") }} />;
}
