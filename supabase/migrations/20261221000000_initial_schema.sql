-- Schéma initial du site Alkwader Recruitment
-- À appliquer sur le projet Supabase (SQL Editor, ou `supabase db push`).
-- Principe : les visiteurs ne lisent que les offres publiées. Candidatures et messages
-- anonymes sont enregistrés par le serveur (clé secrète) après validation, jamais en direct.

-- ─────────────────────────────────────────────────────────────
-- Types
-- ─────────────────────────────────────────────────────────────
create type public.app_role as enum ('admin', 'recruiter', 'employer');
create type public.job_status as enum ('draft', 'published', 'archived');
create type public.job_category as enum (
  'teaching', 'health', 'fitness', 'beauty', 'hospitality', 'engineering', 'accounting', 'technical', 'other'
);
create type public.application_status as enum ('received', 'reviewing', 'shortlisted', 'forwarded', 'closed');
create type public.company_status as enum ('pending', 'approved', 'rejected', 'suspended');
create type public.request_status as enum ('received', 'in_progress', 'cvs_sent', 'closed');
create type public.message_kind as enum ('contact', 'consultation');

-- ─────────────────────────────────────────────────────────────
-- Utilitaires
-- ─────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─────────────────────────────────────────────────────────────
-- Profils (un par compte : équipe ou entreprise)
-- ─────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.app_role not null default 'employer',
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Toute inscription crée un profil « employer ». Les comptes de l'équipe
-- sont passés en admin/recruiter manuellement par un admin.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Fonctions de rôle (security definer pour éviter la récursion RLS)
create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select role in ('admin', 'recruiter') from public.profiles where id = (select auth.uid())),
    false
  );
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select role = 'admin' from public.profiles where id = (select auth.uid())),
    false
  );
$$;

-- ─────────────────────────────────────────────────────────────
-- Offres d'emploi (contenu en 3 langues : {"ar": "...", "fr": "...", "en": "..."})
-- ─────────────────────────────────────────────────────────────
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  status public.job_status not null default 'draft',
  category public.job_category not null,
  title jsonb not null,
  description jsonb not null default '{}',
  requirements jsonb not null default '{}',
  benefits jsonb not null default '{}',
  required_documents jsonb not null default '{}',
  country_code char(2) not null,          -- SA, AE, QA, KW, BH, OM, LY, DE, FR, CA…
  city text,
  positions integer check (positions > 0),
  experience_min_years integer check (experience_min_years >= 0),
  contract_type text,                     -- temps plein, etc.
  salary_text jsonb not null default '{}',-- libre, car souvent « selon expérience »
  employer_name text,
  show_employer boolean not null default false,
  deadline date,
  featured boolean not null default false,
  published_at timestamptz,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index jobs_public_idx on public.jobs (status, published_at desc);
create trigger jobs_updated_at before update on public.jobs
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────
-- Candidatures (sans compte candidat)
-- ─────────────────────────────────────────────────────────────
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.jobs (id) on delete set null, -- null = candidature spontanée
  full_name text not null,
  email text not null,
  phone text not null,
  governorate text,
  profession text not null,
  experience_years text not null,
  qualifications text not null,
  skills text,
  cv_path text not null,                  -- chemin dans le bucket privé « cvs »
  extra_paths text[] not null default '{}',
  status public.application_status not null default 'received',
  internal_notes text,
  locale text not null default 'ar',
  consent_at timestamptz not null,        -- consentement explicite, horodaté
  delete_after date not null default ((current_date + interval '24 months')::date), -- durée à confirmer
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index applications_job_idx on public.applications (job_id, status);
create index applications_status_idx on public.applications (status, created_at desc);
create trigger applications_updated_at before update on public.applications
  for each row execute function public.set_updated_at();

-- Journal : qui a changé un statut, consulté ou téléchargé un CV
create table public.application_events (
  id bigint generated always as identity primary key,
  application_id uuid not null references public.applications (id) on delete cascade,
  actor_id uuid references auth.users (id),
  action text not null check (action in ('status_change', 'cv_view', 'cv_download', 'note', 'forwarded')),
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index application_events_app_idx on public.application_events (application_id, created_at desc);

-- ─────────────────────────────────────────────────────────────
-- Entreprises (espace employeur) et leurs demandes
-- ─────────────────────────────────────────────────────────────
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  name text not null,
  country_code char(2) not null,
  city text,
  sector text,
  website text,
  hr_contact_name text not null,
  email text not null,
  phone text not null,
  status public.company_status not null default 'pending',
  reviewed_by uuid references auth.users (id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger companies_updated_at before update on public.companies
  for each row execute function public.set_updated_at();

-- Une entreprise ne peut pas valider son propre compte
create or replace function public.protect_company_status()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then
    new.status := old.status;
    new.reviewed_by := old.reviewed_by;
    new.reviewed_at := old.reviewed_at;
    new.owner_id := old.owner_id;
  end if;
  return new;
end;
$$;

create trigger companies_protect_status before update on public.companies
  for each row execute function public.protect_company_status();

create or replace function public.is_approved_company_owner(company uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.companies c
    where c.id = company and c.owner_id = (select auth.uid()) and c.status = 'approved'
  );
$$;

create table public.company_requests (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  job_title text not null,
  description text not null,
  skills text,
  experience text,
  positions integer not null check (positions > 0),
  location text,
  salary text,
  conditions text,
  deadline date,
  attachment_path text,                   -- bucket privé « company-files »
  status public.request_status not null default 'received',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index company_requests_company_idx on public.company_requests (company_id, created_at desc);
create trigger company_requests_updated_at before update on public.company_requests
  for each row execute function public.set_updated_at();

-- L'entreprise ne peut pas changer le statut de ses demandes
create or replace function public.protect_request_fields()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then
    if tg_op = 'INSERT' then
      new.status := 'received';
    else
      new.status := old.status;
      new.company_id := old.company_id;
    end if;
  end if;
  return new;
end;
$$;

create trigger company_requests_protect before insert or update on public.company_requests
  for each row execute function public.protect_request_fields();

-- Notes internes de l'équipe sur une demande : table séparée, jamais visible par l'entreprise
create table public.company_request_notes (
  id bigint generated always as identity primary key,
  request_id uuid not null references public.company_requests (id) on delete cascade,
  author_id uuid references auth.users (id),
  note text not null,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- Messages de contact et demandes de consultation
-- ─────────────────────────────────────────────────────────────
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  kind public.message_kind not null default 'contact',
  full_name text not null,
  email text not null,
  phone text,
  message text not null,
  locale text not null default 'ar',
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- Règles d'accès (RLS)
-- ─────────────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.application_events enable row level security;
alter table public.companies enable row level security;
alter table public.company_requests enable row level security;
alter table public.company_request_notes enable row level security;
alter table public.contact_messages enable row level security;

-- Profils
create policy "profil : lecture du sien" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or public.is_staff());
create policy "profil : modification par un admin" on public.profiles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Offres : publiques si publiées, gestion par l'équipe
create policy "offres : lecture publique" on public.jobs
  for select to anon, authenticated using (status = 'published' or public.is_staff());
create policy "offres : gestion équipe" on public.jobs
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Candidatures et journal : équipe uniquement (insertion par le serveur)
create policy "candidatures : équipe" on public.applications
  for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "journal : lecture équipe" on public.application_events
  for select to authenticated using (public.is_staff());
create policy "journal : ajout équipe" on public.application_events
  for insert to authenticated with check (public.is_staff() and actor_id = (select auth.uid()));

-- Entreprises
create policy "entreprise : lecture" on public.companies
  for select to authenticated using (owner_id = (select auth.uid()) or public.is_staff());
create policy "entreprise : création de la sienne" on public.companies
  for insert to authenticated with check (owner_id = (select auth.uid()) and status = 'pending');
create policy "entreprise : modification" on public.companies
  for update to authenticated
  using (owner_id = (select auth.uid()) or public.is_staff())
  with check (owner_id = (select auth.uid()) or public.is_staff());

-- Demandes de recrutement : l'entreprise validée gère les siennes
create policy "demandes : lecture" on public.company_requests
  for select to authenticated
  using (public.is_staff() or exists (
    select 1 from public.companies c where c.id = company_id and c.owner_id = (select auth.uid())
  ));
create policy "demandes : création par entreprise validée" on public.company_requests
  for insert to authenticated with check (public.is_approved_company_owner(company_id) or public.is_staff());
create policy "demandes : modification" on public.company_requests
  for update to authenticated
  using (public.is_staff() or (public.is_approved_company_owner(company_id) and status = 'received'))
  with check (public.is_staff() or public.is_approved_company_owner(company_id));

-- Messages : équipe uniquement (insertion par le serveur)
create policy "messages : équipe" on public.contact_messages
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Notes internes : équipe uniquement
create policy "notes demandes : équipe" on public.company_request_notes
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- ─────────────────────────────────────────────────────────────
-- Stockage des fichiers (privé)
-- ─────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('cvs', 'cvs', false, 5242880, array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg', 'image/png'
  ]),
  ('company-files', 'company-files', false, 5242880, array['application/pdf'])
on conflict (id) do nothing;

-- CV : lecture par l'équipe uniquement ; le dépôt passe par le serveur.
create policy "cvs : lecture équipe" on storage.objects
  for select to authenticated using (bucket_id = 'cvs' and public.is_staff());
create policy "cvs : suppression équipe" on storage.objects
  for delete to authenticated using (bucket_id = 'cvs' and public.is_staff());

-- Pièces jointes entreprises : dossier = id de l'entreprise
create policy "company-files : lecture" on storage.objects
  for select to authenticated using (
    bucket_id = 'company-files' and (
      public.is_staff() or exists (
        select 1 from public.companies c
        where c.id::text = (storage.foldername(name))[1] and c.owner_id = (select auth.uid())
      )
    )
  );
create policy "company-files : dépôt par entreprise validée" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'company-files'
    and public.is_approved_company_owner(((storage.foldername(name))[1])::uuid)
  );
