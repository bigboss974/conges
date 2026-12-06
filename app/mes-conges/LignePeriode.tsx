"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useActionState, useState } from "react";
import { BadgeType } from "@/components/ui/BadgeType";
import { ErreurChamp } from "@/components/ui/Message";
import { classesActionLigne } from "@/components/ui/styles";
import { compterJoursOuvrables, formaterDate } from "@/lib/regles/periodes";
import type { EtatAction, Periode } from "@/types";
import { supprimerPeriode } from "./actions";
import { FormulairePeriode } from "./FormulairePeriode";

const etatInitial: EtatAction = { ok: false, message: null };

export function LignePeriode({ periode, modifiable }: { periode: Periode; modifiable: boolean }) {
  const [enEdition, setEnEdition] = useState(false);
  const [etatSuppression, actionSupprimer, suppressionEnCours] = useActionState(
    supprimerPeriode,
    etatInitial,
  );
  const jours = compterJoursOuvrables(periode.date_debut, periode.date_fin);

  if (enEdition) {
    return (
      <li className="border-b border-bordure bg-fond px-4 py-4">
        {/* Apparition du formulaire : fondu + 98 % → 100 % en 200ms (DESIGN_SYSTEM.md, section 9). */}
        <div className="origin-top transition-[opacity,scale] duration-200 ease-out starting:opacity-0 motion-safe:starting:scale-[0.98]">
          <FormulairePeriode annee={periode.annee} periode={periode} onAnnuler={() => setEnEdition(false)} />
        </div>
      </li>
    );
  }

  return (
    <li className="-mx-2 rounded-ds border-b border-bordure px-2 py-4 transition-colors last:border-b-0 hover:bg-fond">
      <div className="flex items-center gap-4">
        <div className="w-20">
          <BadgeType type={periode.type} />
        </div>
        <div className="flex-1 font-medium">
          {formaterDate(periode.date_debut)} <span className="px-1 text-texte-doux" aria-hidden>→</span>
          <span className="sr-only">au</span> {formaterDate(periode.date_fin)}
        </div>
        <div className="w-32 text-right text-sm text-texte-doux">
          {jours} jour{jours > 1 ? "s" : ""} ouvrable{jours > 1 ? "s" : ""}
        </div>
        {modifiable && (
          <div className="flex gap-2">
            <button type="button" onClick={() => setEnEdition(true)} className={`${classesActionLigne} hover:bg-secondaire`}>
              <Pencil size={16} aria-hidden />
              Modifier
            </button>
            <form
              action={actionSupprimer}
              onSubmit={(e) => {
                if (!window.confirm("Supprimer cette période ?")) e.preventDefault();
              }}
            >
              <input type="hidden" name="id" value={periode.id} />
              <input type="hidden" name="annee" value={periode.annee} />
              <button
                type="submit"
                disabled={suppressionEnCours}
                className={`${classesActionLigne} hover:bg-erreur-fond`}
              >
                <Trash2 size={16} aria-hidden className="text-erreur" />
                Supprimer
              </button>
            </form>
          </div>
        )}
      </div>
      {etatSuppression.message && !etatSuppression.ok && (
        <div role="alert">
          <ErreurChamp>{etatSuppression.message}</ErreurChamp>
        </div>
      )}
    </li>
  );
}
