// Coordonnées officielles (reprises de l'ancien site, à revalider avec l'agence).
const fullAddress = "Rue 8 Janvier 1952, Grombalia 8030, Tunisie";

export const site = {
  name: "Alkwader Recruitment",
  domain: "alkwader.com",
  phone: "+216 28 003 802",
  phoneHref: "tel:+21628003802",
  // Numéro WhatsApp supposé identique au téléphone : à confirmer.
  whatsappHref: "https://wa.me/21628003802",
  email: "contact@alkwader.com",
  directionsHref: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`,
  // Centre de Grombalia : à remplacer par la position exacte du bureau.
  map: { lat: 36.5989, lng: 10.5003 },
  social: {
    facebook: "https://www.facebook.com/AlkwaderRecruitment",
    instagram: "https://www.instagram.com/alkwader.recruitment/",
    linkedin:
      "https://www.linkedin.com/company/%D8%A7%D9%84%D9%83%D9%88%D8%A7%D8%AF%D8%B1-%D9%84%D9%84%D8%AA%D9%88%D8%B8%D9%8A%D9%81-%D8%A8%D8%A7%D9%84%D8%AE%D8%A7%D8%B1%D8%AC/",
    x: "https://x.com/AlkawaderP71631",
  },
} as const;

export const navItems = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "jobs", href: "/jobs" },
  { key: "services", href: "/#services" },
  { key: "process", href: "/#process" },
  { key: "employers", href: "/employers" },
  { key: "contact", href: "/contact" },
] as const;


/** Pays proposés dans la recherche d'offres (codes ISO, noms via Intl). */
// « ZZ » : postes sans pays fixe (navires de croisière, missions internationales).
export const searchCountries = ["SA", "AE", "QA", "KW", "OM", "BH", "LY", "CG", "DE", "FR", "CA", "ZZ"] as const;
