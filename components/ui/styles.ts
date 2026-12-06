/** Classes partagées des composants du design system (docs/DESIGN_SYSTEM.md, section 6). */

/** Anneau de focus clavier commun à tous les éléments cliquables (halo bleu clair 3px). */
export const anneauFocus =
  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-secondaire";

export type VarianteBouton = "principal" | "secondaire" | "accent" | "danger";

/** Appui : réduction à 97 % en 160ms (DESIGN_SYSTEM.md, section 9), coupée si l'utilisateur réduit les animations. */
const appuiBouton =
  "transition-[color,background-color,border-color,scale] duration-[160ms] ease-out motion-safe:enabled:active:scale-[0.97]";

const baseBouton =
  `inline-flex items-center justify-center gap-2 rounded-ds border-2 px-6 py-2 text-[15px] font-medium cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${appuiBouton} ${anneauFocus}`;

const variantes: Record<VarianteBouton, string> = {
  principal:
    "border-transparent bg-primaire text-white hover:bg-secondaire hover:text-primaire",
  secondaire: "border-primaire bg-white text-primaire hover:bg-secondaire",
  accent: "border-transparent bg-accent text-primaire font-bold hover:bg-secondaire",
  danger: "border-erreur bg-white text-erreur hover:bg-erreur-fond",
};

export function classesBouton(variante: VarianteBouton = "principal", extra = ""): string {
  return `${baseBouton} ${variantes[variante]} ${extra}`.trim();
}

export const classesChamp =
  "w-full rounded-ds border border-bordure bg-white px-4 py-2 text-[15px] text-texte focus:border-primaire focus:outline-none focus:ring-[3px] focus:ring-secondaire aria-invalid:border-erreur";

export const classesLabel = "mb-2 block text-sm font-medium";

export const classesPanneau = "rounded-ds border border-bordure bg-carte p-6";

/** Onglet de sélection (année, mois) : plein quand actif, contour sinon. */
export function classesOnglet(actif: boolean): string {
  return `rounded-ds border-2 border-primaire px-4 py-1 text-sm font-medium transition-colors ${anneauFocus} ${
    actif ? "bg-primaire text-white" : "bg-white text-primaire hover:bg-secondaire"
  }`;
}

/** Petite action dans une ligne (Modifier, Supprimer, Désactiver…). */
export const classesActionLigne = `inline-flex items-center gap-2 rounded-ds px-2 py-1 text-sm font-medium text-primaire transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${anneauFocus}`;
