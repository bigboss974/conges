# Architecture — Congés

## 1. Vue d'ensemble

```
  Navigateur (employé ou chef)
          │
          ▼
  App Next.js ── hébergée sur Vercel
          │  lit et écrit les données, vérifie qui est connecté
          ▼
  Supabase (région Europe)
    ├─ Auth : comptes, mots de passe, e-mails d'invitation
    └─ Base de données : employés, périodes, prévisionnels
```

Il n'y a pas d'autre service externe : pas de paiement, pas de logiciel RH, pas de notifications.

## 2. Stack technique
| Outil | Rôle |
|---|---|
| Next.js (App Router) + TypeScript | Pages de l'app et logique côté serveur |
| Tailwind CSS | Applique les couleurs et espacements de `docs/DESIGN_SYSTEM.md` |
| Supabase Auth | Connexion par e-mail et mot de passe, invitation des employés |
| Supabase Postgres | Stockage des données, avec règles d'accès (RLS) |
| dnd-kit | Glisser-déposer des périodes sur le calendrier |
| Lucide | Icônes |
| Vercel | Hébergement et mise en ligne automatique |

## 3. Structure des dossiers
```
app/
  aide/               # page d'accueil après connexion : explications, bouton « Aide » du menu
  auth/confirmer/     # lien reçu par e-mail (invitation) : ouvre la session
  connexion/          # page de connexion et choix du mot de passe (mot-de-passe/)
  mes-conges/         # employé : ses périodes de la période de référence
  planning/           # chef : calendrier du service par mois, glisser-déposer, validation du prévisionnel
  tableau-de-bord/    # chef : chevauchements, nombre d'absents, seuil, périodes ouvertes
  employes/           # chef : créer, inviter et désactiver les comptes
components/
  ui/                 # boutons, champs, badges, cartes (design system)
  calendrier/         # grille du planning et barres de congé
lib/
  supabase/           # connexion à Supabase (navigateur, serveur, admin), lecture des périodes ouvertes
  regles/             # calculs métier : absents par jour, chevauchements, verrouillage, période de référence
types/                # types partagés (Periode, Profil, Previsionnel)
supabase/migrations/  # création et évolution des tables, en SQL
```

## 4. Données
- **profils** : id (= compte Supabase), nom, prénom, rôle (`employe`, `chef` ou `adjoint` : un seul adjoint à la fois), actif (oui ou non : un compte désactivé ne peut plus se connecter), e-mail, date d'invitation et dernière connexion (recopiés automatiquement depuis les comptes Supabase).
- **periodes** : id, employé, date de début, date de fin, type (`CA`, `CT` ou `RECUP`), année de référence (calculée par la base à partir de la date de début).
- **previsionnels** : année de référence, statut (`ouvert` ou `valide`), seuil d'alerte (4 par défaut, modifiable par le chef), ouverte (oui ou non : période visible et saisissable par les employés, choisie par le chef).

**Période de référence :** du 1er mai au 30 avril de l'année suivante. Elle est identifiée par l'année où elle commence : « 2026-2027 » a pour `annee` 2026. Règle côté app dans `lib/regles/reference.ts`, côté base dans `private.annee_reference()`. Une période de congé ne peut pas dépasser le 30 avril (contrainte `periodes_meme_reference`).

**Règles d'accès**, appliquées par la base elle-même (RLS) :
- Un employé ne voit et ne modifie que ses propres périodes, et seulement si la période de référence est ouverte par le chef et que son prévisionnel est `ouvert` (non validé). Sans ligne dans `previsionnels`, une période est fermée.
- Le chef voit et modifie toutes les périodes, à tout moment.
- « Chef » désigne ici le chef titulaire et l'adjoint, qui ont les mêmes droits (`private.est_chef()`). Seul le chef titulaire nomme ou retire l'adjoint (fonctions `nommer_adjoint` et `retirer_adjoint`), et son compte ne peut pas être désactivé.
- Seul le chef peut valider ou rouvrir un prévisionnel, ouvrir ou fermer une période de référence, changer le seuil, créer ou désactiver des comptes.
- Seul le chef peut supprimer un prévisionnel (et ses périodes), après confirmation, et uniquement s'il est antérieur à la période de référence précédente (voir `SECURITY.md`).

## 5. Parcours des données
**Saisie d'une période :**
1. L'employé remplit le formulaire (dates et type) dans « Mes congés ».
2. L'app envoie la période à Supabase.
3. La base vérifie que c'est bien sa période et que le prévisionnel est ouvert. Sinon, elle refuse.
4. La période apparaît dans sa liste et dans le planning du chef.

**Invitation d'un employé :**
1. Le chef saisit prénom, nom et e-mail dans « Employés ».
2. Le serveur demande à Supabase d'envoyer l'invitation (clé secrète, `lib/supabase/admin.ts`), en indiquant l'adresse du site d'où elle part (local, preview ou production).
3. L'employé clique sur le lien reçu : il ramène sur ce même site, où `auth/confirmer` ouvre sa session.
4. Il choisit son mot de passe, puis arrive sur « Mes congés ».

**Déplacement par le chef :**
1. Le chef fait glisser une barre sur le planning.
2. L'app calcule les nouvelles dates et les envoie à Supabase.
3. Les compteurs d'absents et les chevauchements sont recalculés et affichés.

**Chevauchements :** ils sont calculés dans `lib/regles/` à partir des périodes, et jamais stockés. Un jour est en alerte quand le nombre d'absents atteint le seuil. Le décompte se fait en jours ouvrables : seuls les dimanches ne sont pas comptés.

## 6. Points d'attention
- Réglages Supabase nécessaires aux invitations : chaque adresse du site (local, previews Vercel, production) doit figurer dans Authentication > URL Configuration > Redirect URLs, et le modèle d'e-mail « Invite user » doit commencer son lien par `{{ .RedirectTo }}/auth/confirmer`. Une adresse absente de la liste renvoie vers la « Site URL ».
- La clé secrète Supabase (« service role ») sert uniquement à inviter des comptes, côté serveur. Elle ne doit jamais être envoyée au navigateur.
- Toutes les règles d'accès sont dans la base (RLS), pas seulement dans les écrans.
- Une période de référence = un prévisionnel : le passage à la période suivante ne demande pas de changer la structure, seulement de l'ouvrir dans le tableau de bord.
- Jours fériés : non gérés pour l'instant (voir PRD). S'ils arrivent, ils s'ajoutent dans `lib/regles/`.
- Plusieurs services : il faudra une table `services`, non prévue aujourd'hui (voir PRD).

## 7. Mettre en route un nouveau projet Supabase
Les migrations créent la base, mais pas les réglages ci-dessous : à refaire à la main à chaque nouveau projet.
1. **Base** : appliquer les fichiers de `supabase/migrations/` dans l'ordre.
2. **Clés en local** : dans `.env.local`, mettre `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` et `SUPABASE_SERVICE_ROLE_KEY` (Supabase > Settings > API Keys).
3. **Clés sur Vercel** : mêmes trois variables (Settings > Environment Variables), pour Production et Preview, la clé secrète en type « Sensitive ». Redéployer ensuite : les variables `NEXT_PUBLIC_` sont intégrées au moment du build.
4. **Adresses du site** : dans Authentication > URL Configuration, mettre l'adresse de production comme « Site URL » et ajouter chaque adresse du site (local, previews, production) dans « Redirect URLs ».
5. **Modèles d'e-mail** : dans Authentication > Emails > Templates, le lien de « Invite user » doit être `{{ .RedirectTo }}/auth/confirmer?token_hash={{ .TokenHash }}&type=invite` (et `…&type=recovery` pour « Reset Password »). Sinon, le lien renvoie sur la page de connexion sans permettre de choisir un mot de passe.
6. **Premier chef** : pas d'inscription libre. Créer le compte dans Authentication > Users > Add user (cocher « Auto Confirm User »), puis passer son profil en `role = 'chef'` dans la table `profils`.
7. **Envoi d'e-mails** : le service intégré de Supabase n'envoie que quelques e-mails par heure. Pour inviter beaucoup de monde, brancher un SMTP (Authentication > Emails > SMTP Settings).
