# Cahier des charges — Site web Al Kawader Recruitment

Version 1 — 21 décembre 2026
Statut : cadrage en cours (les points marqués **[À FOURNIR]** ou **[À CONFIRMER]** bloquent certaines étapes)

---

## 1. Contexte

**Alkwader Recruitment** (كوادر للتوظيف / الكوادر للتوظيف بالخارج) est une agence tunisienne de recrutement international agréée. Elle place des profils tunisiens qualifiés principalement en Arabie saoudite et dans le Golfe, mais aussi en Europe (Allemagne, France), au Canada et en Libye.

- Plus de 5 ans d'expérience, des centaines de clients.
- **Services gratuits pour les candidats** (loi tunisienne) : les frais sont payés par les employeurs.
- Siège : Rue 8 Janvier 1952, Immeuble 5, Bureau 4, Grombalia 8030, Tunisie.
- Téléphone +216 28 003 802 · contact@alkwader.com · lun–ven 8h–17h, sam 8h–13h.
- Ancien site : https://alkwader-iwd1.vercel.app/ — textes arabes récupérés dans `docs/CONTENU-ANCIEN-SITE.md`. Images, offres et version anglaise ne fonctionnent plus.

**Objectifs du site**
1. **Confiance** : prouver que l'agence est réelle, autorisée et expérimentée. Dans un secteur qui souffre d'arnaques, c'est la priorité n°1.
2. **Candidats** : consulter les offres et postuler en ligne avec un CV, sans créer de compte.
3. **Employeurs du Golfe** : découvrir l'agence, ouvrir un compte entreprise, déposer et suivre leurs demandes de recrutement.
4. **Équipe** : gérer les offres, les candidatures, la présélection et les demandes employeurs depuis un seul tableau de bord.
5. **Visibilité** : être trouvé sur Google (dont Google Jobs) et cité correctement par les moteurs IA.

---

## 2. Décisions prises

| Sujet | Décision |
|---|---|
| Emplacement du code | `C:\Users\rayen\dev\alkawader-site` (hors OneDrive), versionné avec Git/GitHub |
| Style visuel | Sobre et institutionnel : bleu marine + doré (couleurs du logo), rose du logo en touche discrète |
| Langues | Arabe (RTL), français et anglais **à égalité**. Détection automatique selon la langue du navigateur, sélecteur toujours visible. URL par langue : `/ar`, `/fr`, `/en` |
| Espace employeurs | **Suggestion B** : comptes entreprises avec tableau de bord et suivi des demandes |
| Comptes candidats | Non (candidature sans compte) |

---

## 3. Rôles

| Rôle | Accès |
|---|---|
| **Visiteur / candidat** | Site public, candidature sans compte |
| **Entreprise** | Inscription, puis compte **validé manuellement par Al Kawader** avant activation. Ne voit que ses propres demandes |
| **Équipe Al Kawader — admin** | Tout : contenus, offres, candidatures, entreprises, utilisateurs de l'équipe |
| **Équipe Al Kawader — recruteur** | Offres, candidatures et demandes entreprises (pas la gestion de l'équipe) **[À CONFIRMER]** |

---

## 4. Site public

### 4.1 Pages
- **Accueil** : proposition de valeur, chiffres réels, secteurs, pays desservis, dernières offres, étapes du recrutement, témoignages réels, double appel à l'action « Je cherche un emploi » / « Je recrute ».
- **Qui sommes-nous** : histoire (5+ ans), équipe, **numéro d'autorisation**, adresse, photos du bureau.
- **Offres d'emploi** : liste avec recherche et filtres (métier, secteur, pays, ville).
- **Fiche offre** : description, expérience, qualifications, salaire et avantages si communicables, documents requis, date limite, nombre de postes, bouton « Postuler », offres similaires, partage WhatsApp.
- **Postuler** (par offre) + **candidature spontanée** **[À CONFIRMER]**.
- **Services** et **processus de recrutement** (étapes).
- **Pour les employeurs** (« Je recrute ») : pourquoi les talents tunisiens, secteurs, processus, appel à créer un compte entreprise.
- **Conseils aux candidats** et **FAQ**.
- **Contact** : formulaire, WhatsApp, téléphone, horaires, carte.
- **Pages légales** : politique de confidentialité, conditions, cookies.

### 4.2 Formulaire de candidature
D'après les maquettes :
1. **Informations personnelles** : nom complet*, e-mail*, téléphone* (+216), gouvernorat de résidence*.
2. **Profil professionnel** : métier*, années d'expérience*, diplômes et certifications*, compétences.
3. **Documents** : CV* (PDF/Word, 5 Mo max), documents complémentaires optionnels (5 fichiers max).
4. **Consentement*** au traitement des données et au partage avec les employeurs concernés.

Après envoi : e-mail de confirmation au candidat, notification à l'équipe.
**[À CONFIRMER]** Liste exacte des champs et documents obligatoires.

### 4.3 Signaux de confiance (obligatoires)
- Numéro d'agrément du ministère, affiché en pied de page et sur « Qui sommes-nous ». L'ancien site affichait un logo de ministère : il faut le numéro, pas seulement le logo.
- Adresse physique, carte et photos réelles.
- Message bien visible : **« Nos services sont 100 % gratuits pour les candidats. Nous ne demandons jamais d'argent. »**
- Uniquement des chiffres et témoignages réels, avec l'accord écrit des personnes citées.
- Logos clients : uniquement des entreprises qui ont réellement recruté via l'agence (pas d'organismes publics comme la Saudi Commission for Health Specialties).

---

## 5. Espace entreprise (suggestion B)

- Inscription : société, pays, ville, secteur, site web, contact RH, e-mail, téléphone, mot de passe.
- **Validation par Al Kawader** avant l'accès complet.
- Profil modifiable.
- **Nouvelle demande** : intitulé du poste, description, compétences, expérience, nombre de postes, lieu, salaire, conditions, délai, pièce jointe PDF facultative.
- **Mes demandes** : liste, détail et statut — *reçue → en cours → CV transmis → clôturée*.
- Notifications e-mail lors des changements de statut.
- **Hors périmètre** : base de CV, recherche de candidats, messagerie interne. Les CV restent envoyés par e-mail par l'équipe.

---

## 6. Administration (équipe Al Kawader)

- **Tableau de bord** : offres actives, candidatures reçues par statut, nouvelles demandes entreprises, comptes à valider.
- **Offres** : créer, modifier, publier, archiver, dupliquer ; contenu en 3 langues.
- **Candidatures** : par offre, filtres (offre, pays, statut, date), fiche candidat, consultation et téléchargement du CV, notes internes, statut *reçu → à étudier → présélectionné → transmis → clôturé*.
- **Transmission** : sélection des candidats présélectionnés, export des CV pour envoi au recruteur.
- **Entreprises** : validation des comptes, liste, demandes par entreprise, mise à jour des statuts.
- **Contenus** : services, FAQ, actualités, horaires, coordonnées, témoignages.
- **Équipe** : comptes et rôles.
- **Journal d'activité** : qui a consulté ou téléchargé quel CV.

---

## 7. Données personnelles et sécurité

Les CV, diplômes et passeports sont des données sensibles. C'est la partie la plus critique du projet.

- Fichiers dans un stockage **privé**, jamais public ; liens de téléchargement **temporaires** pour l'équipe.
- Contrôle d'accès en base de données : une entreprise ne lit que ses propres données.
- Vérification du type et de la taille des fichiers.
- Anti-spam : champ piège, limite de fréquence, captcha invisible si nécessaire.
- Consentement explicite enregistré, avec horodatage.
- **Durée de conservation** des candidatures, puis suppression automatique **[À CONFIRMER]**, par exemple 24 mois.
- Droit de suppression sur demande du candidat.
- Formalités auprès de l'**INPDP** (Instance nationale de protection des données personnelles) à vérifier par l'agence **[À CONFIRMER]**.
- Pages privées exclues de l'indexation.
- Sauvegardes automatiques de la base.

---

## 8. Visibilité (SEO et GEO)

- Pages rapides, rendues côté serveur.
- Balises `hreflang` pour AR/FR/EN, URL lisibles, titres et descriptions par page et par langue.
- `sitemap.xml`, `robots.txt`, balises canoniques.
- Données structurées : `Organization`, `EmploymentAgency`, `JobPosting` (Google Jobs), `FAQPage`, `BreadcrumbList`.
- `llms.txt` et contenus factuels clairs (services, pays, métiers, coordonnées) pour les moteurs IA.
- Google Search Console et fiche Google Business Profile **[À FOURNIR : accès]**.
- Aucun classement n'est garanti.

---

## 9. Choix techniques (proposition)

| Brique | Choix | Raison |
|---|---|---|
| Framework | Next.js + TypeScript | SEO, rendu serveur, un seul projet pour le site, l'admin et l'espace entreprise |
| Style | Tailwind CSS (gestion RTL native) | Arabe et français/anglais avec le même code |
| Traductions | next-intl | URL par langue, détection automatique |
| Base de données, connexion, fichiers | Supabase (Postgres + Auth + Storage) | Contrôle d'accès en base de données, stockage privé des CV |
| E-mails | Resend (ou équivalent) | Confirmations et notifications |
| Hébergement | Vercel | Déploiement simple ; usage commercial = plan payant |

**Coûts récurrents estimés (à vérifier au moment de l'achat)**
- Nom de domaine : quelques dizaines de dinars par an.
- Vercel Pro : ~20 $/mois (le plan gratuit est réservé aux usages non commerciaux).
- Supabase : gratuit au départ, Pro ~25 $/mois recommandé en production (sauvegardes ; le plan gratuit peut mettre le projet en pause).
- E-mails : gratuit jusqu'à un certain volume.

Alternative moins chère : un petit serveur privé (VPS) à ~10 €/mois, mais plus de maintenance.

---

## 10. Hors périmètre (version 1)

Comptes candidats, base de CV accessible aux employeurs, messagerie interne, matching par IA, paiements en ligne, application mobile, migration de données existantes.

---

## 11. Étapes

1. **Cadrage** : ce document + éléments à fournir.
2. **Socle technique** : projet, langues, base de données, déploiement de test.
3. **Design** : système visuel (couleurs, typographie, composants), validé directement sur des pages réelles.
4. **Site public** : accueil, offres, fiches, pages institutionnelles.
5. **Candidature + administration** : formulaire, stockage des CV, gestion des candidatures.
6. **Espace entreprise** : comptes, validation, demandes, suivi.
7. **SEO/GEO, sécurité, tests** sur mobile et ordinateur, dans les 3 langues.
8. **Mise en ligne** : domaine, Search Console, formation de l'équipe.

---

## 12. Éléments à fournir par Al Kawader

✅ = récupéré de l'ancien site (à relire et valider)

**Identité et confiance**
- [ ] Logo en haute qualité (SVG ou PNG transparent) : le fichier `logo2.png` de l'ancien site est introuvable en ligne
- [x] Nom : Alkwader Recruitment / كوادر للتوظيف ✅
- [ ] Numéro d'agrément ministériel
- [ ] Domaine `alkwader.com` : qui y a accès (registrar, DNS) ? L'adresse e-mail fonctionne-t-elle déjà dessus ?
- [x] Téléphone, e-mail, horaires ✅ — [ ] numéro WhatsApp (le même ?)
- [x] Réseaux sociaux ✅
- [ ] Photos réelles : bureau, équipe, événements (les 5 photos WhatsApp du 25/06/2025 de l'ancien site ?)
- [x] **2 000+ candidats partis officiellement** ✅ (confirmé le 21/12/2026) — [ ] nombre exact d'entreprises clientes
- [ ] 3 à 6 témoignages réels (candidats et/ou employeurs) avec accord écrit
- [ ] Logos des entreprises clientes réelles, en bonne qualité

**Activité**
- [x] Secteurs ✅ (enseignement, santé, fitness, coiffure/esthétique, restauration/tourisme, ingénierie/comptabilité/technique)
- [x] Pays ✅ (Arabie saoudite, Émirats, Qatar, Koweït, Bahreïn, Oman, Libye, Allemagne, France, Canada)
- [x] Processus en 6 étapes, conditions, conseils ✅
- [x] Politique de frais : gratuit pour les candidats ✅
- [x] FAQ candidats ✅ — [ ] FAQ employeurs à écrire
- [ ] Offres actuelles à publier au lancement
- [ ] Code source de l'ancien site (GitHub/Vercel) : utile pour retrouver images et offres

**Fonctionnement**
- [ ] Champs et documents obligatoires pour postuler
- [ ] Candidatures spontanées : oui / non
- [ ] Nombre de personnes dans l'équipe qui utiliseront l'admin, et leurs rôles
- [ ] Durée de conservation des CV
- [ ] Textes en 3 langues : qui écrit et valide les traductions ?
