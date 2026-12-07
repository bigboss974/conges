-- Périodes ouvertes : le chef de service choisit les périodes de référence ouvertes aux employés.
-- Une période fermée (ou sans ligne dans previsionnels) n'est ni visible ni saisissable par les employés.
-- Voir lib/regles/reference.ts et docs/ARCHITECTURE.md.

alter table public.previsionnels
  add column ouverte boolean not null default false;

-- Reprise du fonctionnement précédent : seule la période 2027-2028 est ouverte.
insert into public.previsionnels (annee, ouverte)
values (2027, true)
on conflict (annee) do update set ouverte = true;

-- Un employé ne peut saisir, modifier ou supprimer que dans une période ouverte et non validée.
-- Sans ligne enregistrée, la période est fermée.
-- (Utilisée par les règles d'accès de periodes ; le chef n'est pas concerné.)
create or replace function private.previsionnel_ouvert(p_annee integer) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.previsionnels
    where annee = p_annee and ouverte and statut = 'ouvert'
  );
$$;
