-- Publication automatique des offres sur Facebook et Instagram.

-- Texte de la publication (vide = texte généré automatiquement) et image JPEG
-- préparée pour les réseaux (Instagram n'accepte que le JPEG, format 4:5 à 1,91:1).
alter table public.jobs
  add column if not exists social_caption text,
  add column if not exists social_image_path text;

-- Une ligne par offre et par réseau : évite les doublons et garde la trace des erreurs.
create table public.job_social_posts (
  id bigint generated always as identity primary key,
  job_id uuid not null references public.jobs (id) on delete cascade,
  network text not null check (network in ('facebook', 'instagram')),
  status text not null check (status in ('pending', 'published', 'failed', 'skipped')),
  external_id text,
  permalink text,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id, network)
);

create trigger job_social_posts_updated_at before update on public.job_social_posts
  for each row execute function public.set_updated_at();

alter table public.job_social_posts enable row level security;
create policy "publications : équipe" on public.job_social_posts
  for all to authenticated using (public.is_staff()) with check (public.is_staff());
