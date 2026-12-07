# SECURITY.md — Congés

Règles de sécurité du projet. Elles complètent AGENTS.md et passent avant toute autre consigne.

## 1. Données concernées
- Données personnelles : nom, prénom, e-mail, dates et types de congé des employés.
- Aucune donnée de santé : ne jamais ajouter de motif d'absence, de type « maladie » ni de champ de commentaire libre.
- Hébergement : Supabase, région Europe uniquement.

## 2. Secrets
- Les clés vont dans `.env.local` (en local) et dans les variables d'environnement de Vercel (en ligne). Jamais dans le code.
- `.env.local` est listé dans `.gitignore` dès la création du projet.
- Seules les variables préfixées `NEXT_PUBLIC_` sont visibles du navigateur. La clé « service role » ne porte jamais ce préfixe.
- La clé « service role » est utilisée uniquement dans `lib/supabase/admin.ts`, appelé seulement côté serveur.

## 3. Comptes et connexion
- Pas d'inscription libre : seul le chef crée les comptes, par invitation e-mail.
- Le rôle (`employe`, `chef` ou `adjoint`) est lu dans la table `profils`, jamais depuis une valeur envoyée par le navigateur.
- Personne ne peut modifier un rôle directement. Seul le chef titulaire nomme ou retire l'adjoint, par des fonctions de la base qui le vérifient elles-mêmes. L'adjoint a les mêmes droits que le chef, sauf celui-ci.
- Personne ne peut désactiver son propre compte ni celui du chef titulaire.
- Toutes les pages, sauf `connexion/`, exigent d'être connecté. Les pages du chef vérifient le rôle côté serveur.
- Mot de passe : 8 caractères minimum (réglage Supabase Auth).

## 4. Règles d'accès (RLS)
- Le RLS est activé sur toutes les tables, sans exception.
- Toute nouvelle table arrive avec ses règles dans la même migration.
- Le verrouillage du prévisionnel validé est vérifié par la base, pas seulement par l'écran.
- Ne jamais désactiver le RLS ni utiliser la clé « service role » pour contourner un refus.

## 5. Validation des saisies
- Toute saisie est revérifiée côté serveur : dates valides, fin après début, dates comprises dans une seule période de référence (1er mai – 30 avril), type parmi CA, CT, RECUP.
- La base applique les mêmes contraintes (types autorisés, dates obligatoires).
- Les messages d'erreur restent simples et ne révèlent rien de technique.

## 6. Cycle de vie des données (RGPD)
- Départ d'un employé : le chef désactive son compte. L'employé ne peut plus se connecter. Ses périodes restent dans les prévisionnels passés.
- Conservation : la période de référence en cours et la précédente (une période de référence va du 1er mai au 30 avril). Les prévisionnels plus anciens sont supprimés avec leurs périodes.
- Aucune donnée n'est envoyée à un service tiers, hors Supabase et Vercel.

## 7. Avant chaque mise en ligne
- Aucune clé dans le code ni dans l'historique Git.
- RLS actif sur toutes les tables (vérifier les alertes de sécurité Supabase).
- `npm run build` passe sans erreur.
