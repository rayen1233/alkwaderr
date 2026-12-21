-- Clients de l'agence affichés à l'accueil (« Ils nous font confiance »).
-- Uniquement les entreprises qui ont accepté d'apparaître sur le site.

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  logo_path text,                          -- bucket public « client-logos »
  website text check (website is null or website ~ '^https?://'),
  country_code char(2),
  sort_order integer not null default 0,
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index clients_public_idx on public.clients (visible, sort_order);
create trigger clients_updated_at before update on public.clients
  for each row execute function public.set_updated_at();

alter table public.clients enable row level security;
create policy "clients : lecture publique" on public.clients
  for select to anon, authenticated using (visible or public.is_staff());
create policy "clients : gestion équipe" on public.clients
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('client-logos', 'client-logos', true, 2097152, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

create policy "logos : lecture équipe" on storage.objects
  for select to authenticated using (bucket_id = 'client-logos' and public.is_staff());
create policy "logos : dépôt équipe" on storage.objects
  for insert to authenticated with check (bucket_id = 'client-logos' and public.is_staff());
create policy "logos : suppression équipe" on storage.objects
  for delete to authenticated using (bucket_id = 'client-logos' and public.is_staff());
