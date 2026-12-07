"use client";

import { useActionState } from "react";
import { ErreurChamp, Message } from "@/components/ui/Message";
import { classesBouton, classesChamp, classesLabel } from "@/components/ui/styles";
import { libelleReference } from "@/lib/regles/reference";
import { SEUIL_MAX, SEUIL_MIN } from "@/lib/regles/tableau";
import { modifierSeuil, type EtatSeuil } from "./actions";

const etatInitial: EtatSeuil = { ok: false, message: null };

export function FormulaireSeuil({ annee, seuil }: { annee: number; seuil: number }) {
  const [etat, action, enCours] = useActionState(modifierSeuil, etatInitial);
  const enErreur = !etat.ok && Boolean(etat.message);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="annee" value={annee} />
      <div>
        <label htmlFor="seuil" className={classesLabel}>
          Alerte à partir de
        </label>
        <div className="flex items-center gap-2">
          <input
            id="seuil"
            name="seuil"
            type="number"
            inputMode="numeric"
            min={SEUIL_MIN}
            max={SEUIL_MAX}
            step={1}
            required
            defaultValue={etat.valeur ?? seuil}
            aria-invalid={enErreur}
            aria-describedby={enErreur ? "seuil-err" : "seuil-aide"}
            className={`${classesChamp} w-24`}
          />
          <span>absents le même jour</span>
        </div>
        {enErreur ? (
          <ErreurChamp id="seuil-err">{etat.message}</ErreurChamp>
        ) : (
          <p id="seuil-aide" className="mt-2 text-[13px] text-texte-doux">
            S&apos;applique au tableau de bord et au planning {libelleReference(annee)}. Les dimanches ne comptent pas.
          </p>
        )}
      </div>
      {etat.ok && etat.message && <Message apparition variante="succes">{etat.message}</Message>}
      <button type="submit" disabled={enCours} className={classesBouton("principal")}>
        {enCours ? "Enregistrement…" : "Enregistrer le seuil"}
      </button>
    </form>
  );
}
