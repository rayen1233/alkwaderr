# Site Alkwader Recruitment

Site de l'agence tunisienne de recrutement international Alkwader (كوادر للتوظيف) : site public en arabe, français et anglais, candidatures en ligne, espace entreprises et administration.

- Cahier des charges : [`docs/CAHIER-DES-CHARGES.md`](docs/CAHIER-DES-CHARGES.md)
- Contenus repris de l'ancien site : [`docs/CONTENU-ANCIEN-SITE.md`](docs/CONTENU-ANCIEN-SITE.md)

## Technique

| Brique | Outil |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components) + TypeScript |
| Style | Tailwind CSS 4 — couleurs du logo dans `src/app/globals.css` |
| Langues | next-intl — textes dans `messages/ar.json`, `fr.json`, `en.json` |
| Base de données, comptes, fichiers | Supabase — schéma dans `supabase/migrations/` |

## Démarrer

```bash
npm install
cp .env.example .env.local   # puis renseigner les clés Supabase
npm run dev                  # http://localhost:3000
```

`/` redirige vers `/ar`, `/fr` ou `/en` selon la langue du navigateur (arabe par défaut).

## Organisation

```
messages/                 Textes du site en 3 langues
src/app/[locale]/         Pages (une seule version, traduite par langue)
src/components/           En-tête, pied de page, sélecteur de langue…
src/i18n/                 Configuration des langues
src/lib/site.ts           Coordonnées et liens officiels
src/lib/supabase/         Connexion à Supabase (serveur, navigateur, admin)
src/proxy.ts              Redirection selon la langue
supabase/migrations/      Tables, règles d'accès et stockage des CV
```

## Mettre en place Supabase

1. Créer un projet sur supabase.com (région Europe, la plus proche de la Tunisie).
2. Exécuter `supabase/migrations/20261221000000_initial_schema.sql` dans l'éditeur SQL.
3. Copier l'URL et les clés dans `.env.local`.
4. Créer le premier compte de l'équipe, puis lui donner le rôle admin :
   `update public.profiles set role = 'admin' where id = '<id du compte>';`

## Règles importantes

- Les CV sont dans un stockage **privé** ; seule l'équipe y accède, via des liens temporaires.
- La clé `SUPABASE_SECRET_KEY` reste côté serveur (`src/lib/supabase/admin.ts`).
- Aucun chiffre ni témoignage inventé : uniquement des données réelles fournies par l'agence.
