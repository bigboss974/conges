-- Gestion des employés par le chef : liste des comptes, activation / désactivation.
-- Voir docs/ARCHITECTURE.md et SECURITY.md (section Cycle de vie des données).

-- Le chef ne peut modifier que le nom, le prénom et l'état actif d'un profil (jamais le rôle).
revoke update on public.profils from authenticated;
grant update (nom, prenom, actif) on public.profils to authenticated;

-- Le chef ne peut pas désactiver son propre compte.
create function private.proteger_propre_profil() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.id = (select auth.uid()) and new.actif = false then
    raise exception 'Vous ne pouvez pas désactiver votre propre compte.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger profils_proteger_propre_profil before update on public.profils
for each row execute function private.proteger_propre_profil();

-- E-mail et suivi de connexion recopiés depuis auth.users, lisibles via le RLS de profils
-- (chacun voit le sien, le chef voit tout le service).
alter table public.profils
  add column email text not null default '',
  add column invite_le timestamptz,
  add column derniere_connexion timestamptz;

update public.profils p
set email = coalesce(u.email, ''), invite_le = u.invited_at, derniere_connexion = u.last_sign_in_at
from auth.users u
where u.id = p.id;

create or replace function private.creer_profil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profils (id, nom, prenom, email, invite_le)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nom', ''),
    coalesce(new.raw_user_meta_data ->> 'prenom', ''),
    coalesce(new.email, ''),
    new.invited_at
  );
  return new;
end;
$$;

create function private.synchroniser_profil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profils
  set email = coalesce(new.email, ''),
      invite_le = new.invited_at,
      derniere_connexion = new.last_sign_in_at
  where id = new.id;
  return new;
end;
$$;

create trigger auth_users_synchroniser_profil
after update of email, invited_at, last_sign_in_at on auth.users
for each row execute function private.synchroniser_profil();
