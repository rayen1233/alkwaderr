-- Affiche de chaque offre : une image publique, gérée par l'équipe depuis l'admin.

alter table public.jobs add column if not exists poster_path text;

-- Bucket public (les affiches sont faites pour être vues), 5 Mo, images seulement.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('job-posters', 'job-posters', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Dépôt, remplacement et suppression : équipe uniquement. La lecture est publique.
create policy "affiches : dépôt équipe" on storage.objects
  for insert to authenticated with check (bucket_id = 'job-posters' and public.is_staff());
create policy "affiches : modification équipe" on storage.objects
  for update to authenticated using (bucket_id = 'job-posters' and public.is_staff());
create policy "affiches : suppression équipe" on storage.objects
  for delete to authenticated using (bucket_id = 'job-posters' and public.is_staff());
-- Nécessaire à l'équipe pour lister et supprimer (l'affichage public passe par l'URL publique).
create policy "affiches : lecture équipe" on storage.objects
  for select to authenticated using (bucket_id = 'job-posters' and public.is_staff());
