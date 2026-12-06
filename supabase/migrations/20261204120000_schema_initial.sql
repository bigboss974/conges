-- Schéma initial : profils, prévisionnels, périodes + règles d'accès (RLS).
-- Voir docs/ARCHITECTURE.md (section Données) et SECURITY.md.

create extension if not exists btree_gist with schema extensions;

-- Schéma non exposé par l'API : fonctions utilitaires des règles d'accès.
create schema if not exists private;
grant usage on schema private to authenticated;

-- ─── Tables ──────────────────────────────────────────────────────────────────

create table public.profils (
  id uuid primary key references auth.users (id) on delete cascade,
  nom text not null default '',
  prenom text not null default '',
  role text not null default 'employe' check (role in ('employe', 'chef')),
  actif boolean not null default true,
  cree_le timestamptz not null default now()
);

create table public.previsionnels (
  annee integer primary key check (annee between 2000 and 2100),
  statut text not null default 'ouvert' check (statut in ('ouvert', 'valide')),
  seuil_alerte integer not null default 4 check (seuil_alerte >= 1),
  valide_le timestamptz
);

create table public.periodes (
  id uuid primary key default gen_random_uuid(),
  employe_id uuid not null references public.profils (id) on delete cascade,
  date_debut date not null,
  date_fin date not null,
  type text not null check (type in ('CA', 'CT', 'RECUP')),
  annee integer generated always as (extract(year from date_debut)::integer) stored,
  cree_le timestamptz not null default now(),
  modifie_le timestamptz not null default now(),
  constraint periodes_fin_apres_debut check (date_fin >= date_debut),
  constraint periodes_meme_annee check (extract(year from date_fin) = extract(year from date_debut)),
  -- Un employé ne peut pas avoir deux périodes qui se recouvrent.
  constraint periodes_sans_recouvrement exclude using gist (
    employe_id with =,
    daterange(date_debut, date_fin, '[]') with &&
  )
);

create index periodes_employe_annee_idx on public.periodes (employe_id, annee);
create index periodes_annee_idx on public.periodes (annee);

-- Mise à jour automatique de modifie_le.
create function private.maj_modifie_le() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.modifie_le := now();
  return new;
end;
$$;

create trigger periodes_modifie_le before update on public.periodes
for each row execute function private.maj_modifie_le();

-- Création automatique du profil quand un compte est créé (invitation par le chef).
create function private.creer_profil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profils (id, nom, prenom)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nom', ''),
    coalesce(new.raw_user_meta_data ->> 'prenom', '')
  );
  return new;
end;
$$;

create trigger auth_users_creer_profil after insert on auth.users
for each row execute function private.creer_profil();

-- ─── Fonctions utilitaires des règles d'accès ────────────────────────────────

create function private.est_chef() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profils
    where id = (select auth.uid()) and role = 'chef' and actif
  );
$$;

create function private.est_actif() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profils
    where id = (select auth.uid()) and actif
  );
$$;

-- Un prévisionnel sans ligne enregistrée est considéré comme ouvert.
create function private.previsionnel_ouvert(p_annee integer) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select statut = 'ouvert' from public.previsionnels where annee = p_annee),
    true
  );
$$;

grant execute on function private.est_chef() to authenticated;
grant execute on function private.est_actif() to authenticated;
grant execute on function private.previsionnel_ouvert(integer) to authenticated;

-- ─── RLS : profils ───────────────────────────────────────────────────────────

alter table public.profils enable row level security;

create policy "profils : lire le sien ou tous pour le chef"
on public.profils for select to authenticated
using (id = (select auth.uid()) or (select private.est_chef()));

create policy "profils : seul le chef modifie"
on public.profils for update to authenticated
using ((select private.est_chef()))
with check ((select private.est_chef()));

-- ─── RLS : prévisionnels ─────────────────────────────────────────────────────

alter table public.previsionnels enable row level security;

create policy "previsionnels : lecture pour tous les connectés"
on public.previsionnels for select to authenticated
using (true);

create policy "previsionnels : création par le chef"
on public.previsionnels for insert to authenticated
with check ((select private.est_chef()));

create policy "previsionnels : modification par le chef"
on public.previsionnels for update to authenticated
using ((select private.est_chef()))
with check ((select private.est_chef()));

create policy "previsionnels : suppression par le chef"
on public.previsionnels for delete to authenticated
using ((select private.est_chef()));

-- ─── RLS : périodes ──────────────────────────────────────────────────────────

alter table public.periodes enable row level security;

create policy "periodes : lire les siennes ou toutes pour le chef"
on public.periodes for select to authenticated
using (employe_id = (select auth.uid()) or (select private.est_chef()));

create policy "periodes : créer la sienne si ouvert, ou chef"
on public.periodes for insert to authenticated
with check (
  (select private.est_chef())
  or (
    employe_id = (select auth.uid())
    and (select private.est_actif())
    and private.previsionnel_ouvert(extract(year from date_debut)::integer)
  )
);

create policy "periodes : modifier la sienne si ouvert, ou chef"
on public.periodes for update to authenticated
using (
  (select private.est_chef())
  or (
    employe_id = (select auth.uid())
    and (select private.est_actif())
    and private.previsionnel_ouvert(annee)
  )
)
with check (
  (select private.est_chef())
  or (
    employe_id = (select auth.uid())
    and (select private.est_actif())
    and private.previsionnel_ouvert(extract(year from date_debut)::integer)
  )
);

create policy "periodes : supprimer la sienne si ouvert, ou chef"
on public.periodes for delete to authenticated
using (
  (select private.est_chef())
  or (
    employe_id = (select auth.uid())
    and (select private.est_actif())
    and private.previsionnel_ouvert(annee)
  )
);

-- Les employés ne peuvent changer que les dates et le type de leurs périodes.
revoke update on public.periodes from authenticated;
grant update (date_debut, date_fin, type) on public.periodes to authenticated;
