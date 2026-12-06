# Design system — Congés

Inspiré de l'identité visuelle de l'entreprise (groupe-sos.org) : couleurs et police reprises, sans logo officiel.

## 1. Identité
- **Mots-clés** : sobre, lisible, professionnel.
- **Ton** : direct et bienveillant. Phrases courtes, vouvoiement, pas de jargon RH.

## 2. Palette
| Rôle | Nom | Code |
|---|---|---|
| Principale (en-tête, titres, texte, bouton principal) | Bleu marine | `#041e42` |
| Principale foncée (survol) | Bleu nuit | `#011839` |
| Secondaire (fonds doux, focus, survol) | Bleu clair | `#c7e5f6` |
| Accent (une seule action mise en avant par écran) | Orange | `#fbad51` |
| Fond de page | Gris bleuté | `#f4f8fb` |
| Fond des cartes et panneaux | Blanc | `#ffffff` |
| Bordures | Gris clair | `#dbe3ec` |
| Texte secondaire | Gris ardoise | `#5b6b80` |
| Erreur, chevauchement, seuil dépassé | Rouge | `#ef3e33` (fond léger `#fde8e6`) |
| Succès (prévisionnel ouvert, enregistré) | Vert | `#087564` |

**Rouge et lisibilité** : sur blanc, le rouge n'atteint que 3,9:1 de contraste (minimum requis : 4,5:1). Il sert donc aux bordures, aux icônes, aux fonds légers et aux grands chiffres (24px gras et plus), jamais à un petit texte ni comme fond derrière un petit texte (blanc sur rouge : 3,9:1, bleu marine sur rouge : 4,3:1). Le texte d'une erreur reste bleu marine.

**Contrastes vérifiés** (texte blanc gras 12px sur les couleurs de type) : CA 5,6:1 · CT 5,1:1 · RECUP 5,2:1. Toute nouvelle couleur de type doit atteindre 4,5:1 avec du texte blanc.

**Types de congé** (calendrier, badges, légende) :
| Type | Code |
|---|---|
| CA — Congé annuel | `#087564` (vert) |
| CT — Congé trimestriel | `#536f98` (bleu-gris) |
| RECUP — Récupération | `#7462a8` (violet) |

## 3. Typographie
- **Police unique** : Be Vietnam Pro, auto-hébergée via `next/font` (aucun appel à un service tiers), repli `sans-serif`.
- Poids : 400 (texte), 500 (libellés, menu), 700 (titres, chiffres clés).
- Tailles : H1 32px · H2 24px · H3 20px · H4 16px · texte 15px · petit texte 13-14px · calendrier 12px.

## 4. Espacements
Multiples de 8px uniquement : 8, 16, 24, 32, 48. Marge de page : 32px. Écart entre cartes : 16px. Intérieur des panneaux : 24px.

## 5. Arrondis
- 4px partout (boutons, champs, cartes, barres du calendrier).
- Exception : badge de statut et pastilles en forme de pilule (999px).

## 6. Composants
- **Bouton principal** : fond bleu marine, texte blanc. Survol : fond bleu clair, texte bleu marine.
- **Bouton secondaire** : fond blanc, bordure 2px et texte bleu marine. Survol : fond bleu clair.
- **Bouton accent** : fond orange, texte bleu marine gras. Réservé à l'action clé de l'écran (ex. « Valider le prévisionnel »).
- **Action de ligne** (Modifier, Supprimer, Désactiver…) : texte bleu marine 14px avec icône 16px, sans bordure. Survol : fond bleu clair. Action destructive : icône rouge, survol sur fond rouge léger.
- **Focus clavier** : tout élément cliquable affiche un halo bleu clair de 3px au focus clavier.
- **En-tête** : bandeau bleu marine de 64px, contenu aligné sur la largeur de la page (1280px). Lien actif ou survolé : fond blanc translucide (15 %).
- **Onglets** (année, mois, regroupement jour/semaine/mois) : bordure 2px bleu marine, 14px. Actif : fond bleu marine, texte blanc. Inactif : fond blanc, survol bleu clair.
- **Champ de saisie** : bordure grise 1px, padding 8px 16px. Focus : bordure bleu marine + halo bleu clair 3px. En erreur : bordure rouge.
- **Erreur de champ** : sous le champ, icône rouge 16px + texte bleu marine 14px, reliée au champ (`aria-describedby`).
- **Message** : cadre 1px, padding 8px 16px, icône 16px + texte bleu marine 14px.
  - Erreur : bordure rouge, fond rouge léger, icône rouge.
  - Succès : bordure verte, fond blanc, icône verte.
  - Information : bordure grise, fond bleu clair, icône bleu marine (ex. prévisionnel verrouillé).
- **Badge de type** : fond de la couleur du type, texte blanc gras 12px (CA, CT, RECUP).
- **Badge de statut** : pilule bleu clair avec pastille (vert = ouvert, bleu marine = validé).
- **Badge de compte** : même pilule. Pastille verte = actif, orange = invitation envoyée ; désactivé = pilule gris bleuté, texte gris.
- **Carte chiffre** : fond blanc, libellé gris 14px, chiffre 32px gras, détail gris 14px facultatif. Variante alerte : bordure et chiffre rouges, fond rouge léger.
- **État vide** : centré, icône 20px dans un rond bleu clair de 48px, phrase en 15px moyen, aide grise 14px qui dit quoi faire.
- **Chargement** : squelette de la page (blocs gris clair aux emplacements du contenu) pour éviter les sauts de mise en page. Animation de pulsation coupée si l'utilisateur réduit les animations.
- **Ligne de liste ou de tableau** : séparée par une bordure grise, fond gris bleuté au survol. Ligne en alerte : fond rouge léger + icône rouge.
- **Calendrier** : une ligne par employé, une colonne par jour. Dimanches sur fond gris bleuté (le samedi est un jour normal). Aujourd'hui : numéro du jour dans une pastille bleu marine. Jours au-dessus du seuil teintés de rouge léger. Ligne « Absents » en bas sur fond gris bleuté. Quand le seuil est atteint, la cellule passe en fond rouge léger avec un contour rouge de 2px et le chiffre en bleu marine gras (même style pour la pastille « seuil » de la légende).

## 7. Icônes
Une seule bibliothèque : **Lucide**. Taille 16 ou 20px, trait de la couleur du texte.

## 8. Écrans
App pour ordinateur uniquement (voir PRD).
- Largeur cible : 1280px et plus (contenu centré, max 1280px).
- Largeur minimale supportée : 1024px. En dessous, le calendrier défile horizontalement.

## 9. Mouvement
Principe : très peu d'animation. On anime seulement pour confirmer une action, montrer où va un élément ou éviter une apparition brutale. Jamais pour décorer.

**Courbes** (définies dans `app/globals.css`, classes Tailwind `ease-out` et `ease-in-out`) :
| Nom | Valeur | Usage |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Par défaut : apparitions, retours à la position, appui |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Élément déjà visible qui se déplace d'un point à un autre |

**Durées** :
| Cas | Durée |
|---|---|
| Appui sur un bouton (réduction à 97 %) | 160ms |
| Ombre d'une barre du calendrier qu'on attrape | 150ms |
| Apparition d'un message ou d'un formulaire (fondu + léger décalage de 4px ou réduction à 98 %) | 200ms |
| Barre du calendrier qui rejoint sa place après un déplacement | 200ms |
| Changement de statut du prévisionnel (badge) | 200 à 250ms |

**Règles** :
- Animer uniquement `opacity` et `transform` (et l'ombre de la barre qu'on attrape).
- Ne pas animer : la navigation (menu, onglets année et mois), les chiffres et cellules du calendrier, le changement de période dans le panneau de modification.
- Réduction des animations demandée par l'utilisateur : garder les fondus, supprimer les déplacements et changements de taille.
- Pas de librairie d'animation : CSS uniquement (transitions et `@starting-style`, variante Tailwind `starting:`).

## 10. Ne jamais
- Ne jamais utiliser une couleur hors de cette palette.
- Ne jamais utiliser le rouge pour autre chose qu'une alerte ou une erreur.
- Ne jamais écrire un petit texte en rouge : rouge pour le cadre, l'icône ou le fond, texte en bleu marine.
- Ne jamais retirer le halo de focus sans le remplacer.
- Ne jamais mettre plus d'un bouton orange par écran.
- Ne jamais ajouter une seconde police.
- Ne jamais utiliser le logo officiel de l'entreprise sans accord.
- Ne jamais distinguer un type de congé par la couleur seule : toujours afficher aussi son code (CA, CT, RECUP).
