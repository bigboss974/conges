-- Adjoint remplaçant : un employé nommé par le chef, avec les mêmes droits que le chef.
-- Un seul adjoint à la fois. Seul le chef titulaire (role = 'chef') nomme ou retire l'adjoint.
-- Voir docs/PRD.md, docs/ARCHITECTURE.md et SECURITY.md.

-- ─── Nouveau rôle ────────────────────────────────────────────────────────────

alter table public.profils drop constraint profils_role_check;
alter table public.profils
  add constraint profils_role_check check (role in ('employe', 'chef', 'adjoint'));

-- Un seul adjoint à la fois.
create unique index profils_un_seul_adjoint on public.profils (role) where role = 'adjoint';

-- ─── Droits ──────────────────────────────────────────────────────────────────

-- Droits de chef : le chef titulaire et l'adjoint, tant que leur compte est actif.
-- (Utilisée par toutes les règles d'accès : periodes, previsionnels, profils.)
create or replace function private.est_chef() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profils
    where id = (select auth.uid()) and role in ('chef', 'adjoint') and actif
  );
$$;

-- Chef titulaire seulement : lui seul nomme ou retire l'adjoint.
create function private.est_chef_titulaire() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profils
    where id = (select auth.uid()) and role = 'chef' and actif
  );
$$;

-- Personne ne désactive son propre compte, ni le compte du chef titulaire
-- (l'adjoint ne peut pas enfermer le chef dehors).
create or replace function private.proteger_propre_profil() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.id = (select auth.uid()) and new.actif = false then
    raise exception 'Vous ne pouvez pas désactiver votre propre compte.'
      using errcode = 'P0001';
  end if;
  if old.role = 'chef' and new.actif = false then
    raise exception 'Le compte du chef de service ne peut pas être désactivé.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

-- ─── Nommer et retirer l'adjoint (appelées par l'app, réservées au chef titulaire) ──
-- Le rôle n'est jamais modifiable directement (voir 20261204150000_gestion_employes.sql) :
-- ces deux fonctions sont le seul chemin, et vérifient elles-mêmes le chef titulaire.

create function public.nommer_adjoint(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.est_chef_titulaire() then
    raise exception 'Action réservée au chef de service.' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profils where id = p_id and role = 'employe' and actif) then
    raise exception 'Seul un employé actif peut être nommé adjoint.' using errcode = 'P0001';
  end if;
  -- Un seul adjoint : le précédent redevient employé.
  update public.profils set role = 'employe' where role = 'adjoint';
  update public.profils set role = 'adjoint' where id = p_id;
end;
$$;

create function public.retirer_adjoint() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.est_chef_titulaire() then
    raise exception 'Action réservée au chef de service.' using errcode = '42501';
  end if;
  update public.profils set role = 'employe' where role = 'adjoint';
end;
$$;

revoke execute on function public.nommer_adjoint(uuid) from public, anon;
revoke execute on function public.retirer_adjoint() from public, anon;
grant execute on function public.nommer_adjoint(uuid) to authenticated;
grant execute on function public.retirer_adjoint() to authenticated;
grant execute on function private.est_chef_titulaire() to authenticated;
