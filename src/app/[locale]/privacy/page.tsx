import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LegalPage } from "@/components/legal-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("footer.privacy"), description: t("privacyPage.intro") };
}

export default async function PrivacyPage() {
  const t = await getTranslations();
  return <LegalPage ns="privacyPage" related={{ href: "/terms", label: t("footer.terms") }} />;
}
