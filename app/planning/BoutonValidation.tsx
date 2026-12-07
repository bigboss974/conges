"use client";

import { Lock, LockOpen } from "lucide-react";
import { useActionState } from "react";
import { ErreurChamp } from "@/components/ui/Message";
import { classesBouton } from "@/components/ui/styles";
import { libelleReference } from "@/lib/regles/reference";
import type { EtatAction, StatutPrevisionnel } from "@/types";
import { changerStatutPrevisionnel } from "./actions";

const etatInitial: EtatAction = { ok: false, message: null };

/** Bouton accent « Valider le prévisionnel », ou « Rouvrir » une fois validé. */
export function BoutonValidation({ annee, statut }: { annee: number; statut: StatutPrevisionnel }) {
  const [etat, action, enCours] = useActionState(changerStatutPrevisionnel, etatInitial);
  const valider = statut === "ouvert";

  return (
    <form
      action={action}
      className="flex items-center gap-4"
      onSubmit={(e) => {
        const question = valider
          ? `Valider le prévisionnel ${libelleReference(annee)} ? Les employés ne pourront plus saisir, modifier ni supprimer leurs périodes. Vous pourrez toujours déplacer des périodes ou le rouvrir.`
          : `Rouvrir le prévisionnel ${libelleReference(annee)} ? Les employés pourront de nouveau modifier leurs périodes.`;
        if (!window.confirm(question)) e.preventDefault();
      }}
    >
      {etat.message && !etat.ok && (
        <div role="alert" className="-mt-2">
          <ErreurChamp>{etat.message}</ErreurChamp>
        </div>
      )}
      <input type="hidden" name="annee" value={annee} />
      <input type="hidden" name="statut" value={valider ? "valide" : "ouvert"} />
      <button type="submit" disabled={enCours} className={classesBouton(valider ? "accent" : "secondaire")}>
        {valider ? <Lock size={16} aria-hidden /> : <LockOpen size={16} aria-hidden />}
        {valider ? "Valider le prévisionnel" : "Rouvrir le prévisionnel"}
      </button>
    </form>
  );
}
