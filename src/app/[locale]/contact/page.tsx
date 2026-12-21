import { Mail, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/contact-form";
import { Office } from "@/components/home/sections";
import { container, PageHero } from "@/components/page-hero";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("nav.contact"), description: t("pageContact.subtitle") };
}

export default async function ContactPage() {
  const t = await getTranslations("pageContact");

  const quick = [
    { icon: MessageCircle, title: "WhatsApp", text: t("whatsappText"), href: site.whatsappHref, value: site.phone, external: true, tone: "bg-[#25d366] text-white" },
    { icon: Phone, title: t("callTitle"), text: t("callText"), href: site.phoneHref, value: site.phone, tone: "bg-navy-900 text-white" },
    { icon: Mail, title: t("emailTitle"), text: t("emailText"), href: `mailto:${site.email}`, value: site.email, tone: "bg-rose-500 text-white" },
  ];

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} titleKey="pageContact.title" subtitle={t("subtitle")} />

      <section className="py-16 lg:py-24">
        <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1.5fr]`}>
          <div>
            <h2 className="font-display text-3xl font-semibold text-navy-900">{t("quickTitle")}</h2>
            <ul className="mt-6 space-y-4">
              {quick.map(({ icon: Icon, title, text, href, value, external, tone }) => (
                <li key={title}>
                  <a
                    href={href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    className="group flex items-start gap-4 rounded-3xl bg-sand-100 p-5 transition-colors hover:bg-sand-200"
                  >
                    <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${tone}`}>
                      <Icon aria-hidden className="size-6" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-navy-900">{title}</span>
                      <span className="block text-sm text-muted">{text}</span>
                      <span dir="ltr" className="mt-1 block font-semibold break-words text-rose-600 group-hover:underline">
                        {value}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-3xl font-semibold text-navy-900">{t("formTitle")}</h2>
            <div className="mt-6">
              <ContactForm whatsappHref={site.whatsappHref} />
            </div>
          </div>
        </div>
      </section>

      <div className="border-t border-line">
        <Office />
      </div>
    </>
  );
}
