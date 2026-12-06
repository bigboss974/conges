import type { EtatCompte } from "@/lib/regles/employes";

const config: Record<EtatCompte, { libelle: string; pastille: string; fond: string }> = {
  actif: { libelle: "Actif", pastille: "bg-succes", fond: "bg-secondaire text-primaire" },
  invitation: { libelle: "Invitation envoyée", pastille: "bg-accent", fond: "bg-secondaire text-primaire" },
  desactive: { libelle: "Désactivé", pastille: "bg-texte-doux", fond: "bg-fond text-texte-doux" },
};

/** Pilule d'état d'un compte employé (même forme que le badge de statut). */
export function BadgeCompte({ etat }: { etat: EtatCompte }) {
  const { libelle, pastille, fond } = config[etat];
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-4 py-1 text-sm font-medium ${fond}`}>
      <span className={`h-2 w-2 rounded-full ${pastille}`} />
      {libelle}
    </span>
  );
}
