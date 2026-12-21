-- Demandes de candidats envoyées par les employeurs depuis la page Employeurs
-- (sans compte), stockées avec les messages de contact.

alter type public.message_kind add value if not exists 'employer_request';

alter table public.contact_messages
  add column if not exists company text,
  add column if not exists country text,
  -- Même durée de conservation que les candidatures
  add column if not exists delete_after date not null default ((current_date + interval '24 months')::date);

-- Longueurs maximales (le serveur vérifie déjà, la base garantit)
alter table public.contact_messages
  add constraint contact_messages_lengths check (
    char_length(full_name) <= 120
    and char_length(email) <= 200
    and char_length(coalesce(phone, '')) <= 30
    and char_length(coalesce(company, '')) <= 160
    and char_length(coalesce(country, '')) <= 80
    and char_length(message) <= 4000
  );
