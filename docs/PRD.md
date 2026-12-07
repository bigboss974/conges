# PRD — Congés

## 1. Vue d'ensemble
- **Nom** : Congés
- **Slogan** : Le prévisionnel des congés du service, en un coup d'œil.
- **Description** : Une application web où chaque employé saisit ses congés prévus sur la période de référence (du 1er mai au 30 avril). Le chef de service voit l'ensemble sur un calendrier, ajuste les périodes, repère les chevauchements et valide le prévisionnel.

## 2. Problème
Aujourd'hui, les demandes de congés se font sur papier.
Le chef de service n'a pas de vue d'ensemble rapide de qui est absent et quand.
Repérer les périodes où trop de personnes sont absentes demande un travail manuel.

## 3. Objectif principal
Remplacer le papier par un **prévisionnel des congés** partagé et lisible, que le chef de service peut ajuster selon ses contraintes.
L'app sert à planifier. La validation officielle des congés est gérée ailleurs.

## 4. Utilisateurs cibles
- **Employés** (environ 20) : veulent indiquer simplement leurs congés prévus sur la période de référence.
- **Chef de service** (1) : veut voir tout le service d'un coup, repérer les conflits et déplacer des périodes pour assurer la continuité du service.

## 5. Fonctionnalités clés
1. **Trois rôles** : employé, chef de service et adjoint remplaçant (mêmes droits que le chef). Chacun se connecte et voit ce qui le concerne.
2. **Saisie d'une période** par l'employé : date de début, date de fin et type de congé.
3. **Trois types de congé** : CA (Congé annuel), CT (Congé trimestriel), RECUP (Récupération). Les durées se comptent en **jours ouvrables** (du lundi au samedi, dimanche exclu).
4. **Mes congés** : l'employé voit ses périodes prévues sur la période de référence. Il peut les modifier ou les supprimer tant que le prévisionnel n'est pas validé.
5. **Calendrier du service** : le chef voit les périodes de tous les employés, mois par mois, de mai à avril.
6. **Modifier ou déplacer une période** : le chef ajuste une période (dates ou type), par exemple par glisser-déposer.
7. **Tableau de bord** : chevauchements signalés et nombre d'employés absents par période (jour, semaine, mois). Un jour est en alerte quand le nombre d'absents atteint un seuil réglable par le chef (4 par défaut). Les dimanches ne comptent pas.
8. **Validation du prévisionnel** : le chef valide le prévisionnel de la période de référence en une fois. Il est alors verrouillé pour les employés (plus de saisie, modification ni suppression). Le chef peut toujours déplacer des périodes, et peut rouvrir le prévisionnel si besoin.
9. **Période de référence** : les congés se planifient du 1er mai au 30 avril de l'année suivante. Une période de congé reste dans une seule période de référence. Chaque période de référence a son propre prévisionnel.
10. **Périodes ouvertes** : le chef choisit, depuis le tableau de bord, les périodes de référence ouvertes aux employés (plusieurs possibles). Un employé ne voit et ne saisit que les périodes ouvertes. Le chef voit toutes les périodes, ouvertes ou fermées.
11. **Page d'aide** : à la connexion, l'utilisateur arrive sur une page qui explique le fonctionnement de l'application (bienvenue, période de référence, saisie, validation ; rubriques du chef en plus pour lui). Elle reste accessible par le bouton « Aide » du menu.
12. **Adjoint remplaçant** : depuis la page Employés, le chef nomme un employé actif adjoint, avec les mêmes droits que lui, puis lui retire ces droits à son retour. Un seul adjoint à la fois. Seul le chef titulaire nomme ou retire l'adjoint, et son compte ne peut pas être désactivé.

## 6. Ce qu'on ne fait pas (pour l'instant)
- Pas de validation ou de refus demande par demande : seul le prévisionnel complet est validé (la validation officielle des congés reste gérée ailleurs).
- Pas de validation employé par employé : la validation est globale.
- Pas de statut de demande côté employé.
- Pas de calcul du solde de congés (jours acquis ou restants).
- Pas de lien avec la paie ni avec un logiciel RH.
- Pas de notifications par e-mail (seuls les e-mails d'invitation et de connexion existent).
- Pas de gestion des jours fériés.
- Un seul service et un seul chef de service (avec au plus un adjoint remplaçant).
- Pas d'application mobile : une app web pour ordinateur.

## 7. Critères de succès
- Un employé saisit une période en moins d'une minute.
- Le chef voit en un coup d'œil qui est absent sur n'importe quelle semaine de la période de référence.
- Les chevauchements sont signalés automatiquement, sans recherche manuelle.
- Le chef déplace une période en quelques secondes.
- Le papier n'est plus utilisé pour le prévisionnel.
