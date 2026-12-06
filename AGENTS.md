# AGENTS.md — Congés

## Objectif
Ce fichier dit comment travailler sur ce projet. Lis-le en entier avant toute modification.

## Avant de commencer
- Lis `docs/PRD.md` (quoi construire), `docs/DESIGN_SYSTEM.md` (le look) et `docs/ARCHITECTURE.md` (comment c'est fabriqué).
- Lis `SECURITY.md` avant tout travail sur les comptes, les données ou la base.
- Regarde les composants existants dans `components/` avant d'en créer un nouveau.
- Ne construis que ce qui est dans le PRD. Rien de la section « Ce qu'on ne fait pas ».

## Règles générales
- Respecte le design system : couleurs, police, espacements et composants. Aucune valeur inventée.
- Réutilise l'existant avant de créer.
- Garde le code simple. Une tâche à la fois.
- Range chaque fichier dans le dossier prévu par l'architecture. Ne crée pas de fichier inutile.
- Textes de l'interface en français, avec vouvoiement.

## Règles de code
- TypeScript partout, avec des noms clairs en français pour le métier (periode, previsionnel, seuil).
- Petits composants réutilisables.
- Gère toujours trois états : chargement, erreur et liste vide.
- Mets les calculs métier (absents, chevauchements, verrouillage) dans `lib/regles/`, pas dans les composants.
- Toute modification de la base passe par une migration dans `supabase/migrations/`.

## Sécurité
- Aucune clé secrète dans le code : utilise `.env.local`, qui n'est jamais partagé.
- La clé « service role » Supabase s'utilise uniquement côté serveur.
- Chaque table a des règles d'accès (RLS). Ne les désactive jamais pour contourner un problème.
- Valide chaque saisie : date de fin après la date de début, type CA, CT ou RECUP.

## Commandes utiles
- Installer : `npm install`
- Lancer en local : `npm run dev` (puis http://localhost:3000)
- Vérifier le code : `npm run lint`
- Construire : `npm run build` (à lancer avant de dire qu'une tâche est finie)

## En cas de doute
- Demande avant tout changement important : nouvelle table, nouvel outil, changement de structure.
- Si une demande contredit le PRD, signale-le au lieu de l'appliquer.
- Après une évolution, propose de mettre à jour le fichier de `docs/` concerné.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
