"use client";

import { useActionState } from "react";
import { ErreurChamp, Message } from "@/components/ui/Message";
import { anneauFocus, classesBouton } from "@/components/ui/styles";
import { libelleReference, libelleReferenceLong } from "@/lib/regles/reference";
import { enregistrerPeriodesOuvertes, type EtatPeriodesOuvertes } from "./actions";

const etatInitial: EtatPeriodesOuvertes = { ok: false, message: null };

/** Le chef coche les périodes de référence ouvertes aux employés (saisie et consultation). */
export function FormulairePeriodesOuvertes({ candidates, ouvertes }: { candidates: number[]; ouvertes: number[] }) {
  const [etat, action, enCours] = useActionState(enregistrerPeriodesOuvertes, etatInitial);
  const enErreur = !etat.ok && Boolean(etat.message);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <fieldset aria-describedby={enErreur ? "periodes-err" : "periodes-aide"}>
        <legend className="sr-only">Périodes ouvertes aux employés</legend>
        <ul className="flex flex-col">
          {candidates.map((a) => (
            <li key={a} className="border-b border-bordure last:border-b-0">
              <input type="hidden" name="candidate" value={a} />
              <label className="flex cursor-pointer items-center gap-4 rounded-ds px-2 py-2 hover:bg-fond">
                <input
                  type="checkbox"
                  name="ouverte"
                  value={a}
                  defaultChecked={ouvertes.includes(a)}
                  className={`size-4 cursor-pointer accent-primaire ${anneauFocus}`}
                />
                <span>
                  <span className="block font-medium">{libelleReference(a)}</span>
                  <span className="block text-sm text-texte-doux">{libelleReferenceLong(a)}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      {enErreur ? (
        <ErreurChamp id="periodes-err">{etat.message}</ErreurChamp>
      ) : (
        <p id="periodes-aide" className="text-[13px] text-texte-doux">
          Les employés ne voient et ne saisissent que les périodes cochées.
        </p>
      )}
      {etat.ok && etat.message && <Message apparition variante="succes">{etat.message}</Message>}
      <button type="submit" disabled={enCours} className={classesBouton("principal")}>
        {enCours ? "Enregistrement…" : "Enregistrer les périodes"}
      </button>
    </form>
  );
}
