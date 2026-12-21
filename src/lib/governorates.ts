// Les 24 gouvernorats de Tunisie (identifiant stocké en base + libellés).
export const governorates = [
  { id: "tunis", fr: "Tunis", en: "Tunis", ar: "تونس" },
  { id: "ariana", fr: "Ariana", en: "Ariana", ar: "أريانة" },
  { id: "ben-arous", fr: "Ben Arous", en: "Ben Arous", ar: "بن عروس" },
  { id: "manouba", fr: "Manouba", en: "Manouba", ar: "منوبة" },
  { id: "nabeul", fr: "Nabeul", en: "Nabeul", ar: "نابل" },
  { id: "zaghouan", fr: "Zaghouan", en: "Zaghouan", ar: "زغوان" },
  { id: "bizerte", fr: "Bizerte", en: "Bizerte", ar: "بنزرت" },
  { id: "beja", fr: "Béja", en: "Beja", ar: "باجة" },
  { id: "jendouba", fr: "Jendouba", en: "Jendouba", ar: "جندوبة" },
  { id: "kef", fr: "Le Kef", en: "Kef", ar: "الكاف" },
  { id: "siliana", fr: "Siliana", en: "Siliana", ar: "سليانة" },
  { id: "sousse", fr: "Sousse", en: "Sousse", ar: "سوسة" },
  { id: "monastir", fr: "Monastir", en: "Monastir", ar: "المنستير" },
  { id: "mahdia", fr: "Mahdia", en: "Mahdia", ar: "المهدية" },
  { id: "sfax", fr: "Sfax", en: "Sfax", ar: "صفاقس" },
  { id: "kairouan", fr: "Kairouan", en: "Kairouan", ar: "القيروان" },
  { id: "kasserine", fr: "Kasserine", en: "Kasserine", ar: "القصرين" },
  { id: "sidi-bouzid", fr: "Sidi Bouzid", en: "Sidi Bouzid", ar: "سيدي بوزيد" },
  { id: "gabes", fr: "Gabès", en: "Gabes", ar: "قابس" },
  { id: "medenine", fr: "Médenine", en: "Medenine", ar: "مدنين" },
  { id: "tataouine", fr: "Tataouine", en: "Tataouine", ar: "تطاوين" },
  { id: "gafsa", fr: "Gafsa", en: "Gafsa", ar: "قفصة" },
  { id: "tozeur", fr: "Tozeur", en: "Tozeur", ar: "توزر" },
  { id: "kebili", fr: "Kébili", en: "Kebili", ar: "قبلي" },
] as const;

export const governorateIds: string[] = [...governorates.map((g) => g.id), "abroad"];

export const experienceKeys = ["0-1", "1-3", "3-5", "5-10", "10+"] as const;
export const qualificationKeys = ["none", "training", "bac", "bts", "licence", "master", "doctorate"] as const;
