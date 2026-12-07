-- Période de référence des congés : du 1er mai au 30 avril de l'année suivante.
-- Une période de référence est identifiée par l'année où elle commence :
-- « 2026-2027 » (1er mai 2026 – 30 avril 2027) a pour annee 2026.
-- La colonne `annee` de periodes et de previsionnels garde son nom mais change de sens.
-- Même règle côté app : lib/regles/reference.ts.

-- ─── Année de référence d'une date ───────────────────────────────────────────

create function private.annee_reference(d date) returns integer
language sql immutable set search_path = '' as $$
  select extract(year from d)::integer - case when extract(month from d) < 5 then 1 else 0 end;
$$;

grant execute on function private.annee_reference(date) to authenticated;

-- ─── Règles d'accès qui dépendent de la colonne annee ────────────────────────
-- Elles sont supprimées le temps de recréer la colonne, puis recréées à l'identique,
-- avec l'année de référence à la place de l'année civile.

drop policy "periodes : créer la sienne si ouvert, ou chef" on public.periodes;
drop policy "periodes : modifier la sienne si ouvert, ou chef" on public.periodes;
drop policy "periodes : supprimer la sienne si ouvert, ou chef" on public.periodes;

-- ─── Colonne annee et contrainte « une seule période de référence » ──────────

alter table public.periodes drop constraint periodes_meme_annee;
drop index public.periodes_employe_annee_idx;
drop index public.periodes_annee_idx;
alter table public.periodes drop column annee;

alter table public.periodes
  add column annee integer generated always as (private.annee_reference(date_debut)) stored;

-- Une période reste entre le 1er mai et le 30 avril suivant.
alter table public.periodes
  add constraint periodes_meme_reference
  check (private.annee_reference(date_fin) = private.annee_reference(date_debut));

create index periodes_employe_annee_idx on public.periodes (employe_id, annee);
create index periodes_annee_idx on public.periodes (annee);

-- ─── RLS : périodes (recréées) ───────────────────────────────────────────────

create policy "periodes : créer la sienne si ouvert, ou chef"
on public.periodes for insert to authenticated
with check (
  (select private.est_chef())
  or (
    employe_id = (select auth.uid())
    and (select private.est_actif())
    and private.previsionnel_ouvert(private.annee_reference(date_debut))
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
    and private.previsionnel_ouvert(private.annee_reference(date_debut))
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
