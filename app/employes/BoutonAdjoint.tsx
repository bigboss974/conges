"use client";

import { ShieldCheck, ShieldOff } from "lucide-react";
import { useActionState } from "react";
import { ErreurChamp } from "@/components/ui/Message";
import { classesActionLigne } from "@/components/ui/styles";
import { changerAdjoint, type EtatAdjoint } from "./actions";

const etatInitial: EtatAdjoint = { ok: false, message: null };

/** Nommer un employé adjoint remplaçant, ou lui retirer ces droits. Visible du seul chef titulaire. */
export function BoutonAdjoint({ id, nom, estAdjoint }: { id: string; nom: string; estAdjoint: boolean }) {
  const [etat, action, enCours] = useActionState(changerAdjoint, etatInitial);

  return (
    <div className="flex flex-col items-end">
      <form
        action={action}
        onSubmit={(e) => {
          const question = estAdjoint
            ? `Retirer les droits d'adjoint de ${nom} ? Cette personne redevient employé.`
            : `Nommer ${nom} adjoint ? Cette personne aura les mêmes droits que vous (planning, validation, employés). S'il y a déjà un adjoint, il redevient employé.`;
          if (!window.confirm(question)) e.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="nommer" value={String(!estAdjoint)} />
        <button type="submit" disabled={enCours} className={`${classesActionLigne} hover:bg-secondaire`}>
          {estAdjoint ? <ShieldOff size={16} aria-hidden /> : <ShieldCheck size={16} aria-hidden />}
          {estAdjoint ? "Retirer les droits" : "Nommer adjoint"}
        </button>
      </form>
      {etat.message && !etat.ok && (
        <div role="alert">
          <ErreurChamp>{etat.message}</ErreurChamp>
        </div>
      )}
    </div>
  );
}
