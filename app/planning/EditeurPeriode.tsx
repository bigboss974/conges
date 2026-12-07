"use client";

import { useActionState } from "react";
import { BadgeType } from "@/components/ui/BadgeType";
import { ErreurChamp, Message } from "@/components/ui/Message";
import { classesBouton, classesChamp, classesLabel } from "@/components/ui/styles";
import { bornesReference } from "@/lib/regles/reference";
import { LIBELLES_TYPE, TYPES_CONGE, type EtatAction, type Periode } from "@/types";
import { modifierPeriodeChef } from "./actions";

const etatInitial: EtatAction = { ok: false, message: null };

/** Panneau de modification d'une période par le chef (dates et type). */
export function EditeurPeriode({
  periode,
  nomEmploye,
  onFermer,
}: {
  periode: Periode;
  nomEmploye: string;
  onFermer: () => void;
}) {
  const [etat, action, enCours] = useActionState(modifierPeriodeChef, etatInitial);
  const valeurs = etat.valeurs ?? periode;
  const { debut: min, fin: max } = bornesReference(periode.annee);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="id" value={periode.id} />
      <input type="hidden" name="annee" value={periode.annee} />
      <div className="flex items-center gap-2 rounded-ds bg-fond px-4 py-2">
        <BadgeType type={periode.type} />
        <span className="font-medium">{nomEmploye}</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="chef-debut" className={classesLabel}>
            Du
          </label>
          <input
            id="chef-debut"
            name="date_debut"
            type="date"
            min={min}
            max={max}
            defaultValue={valeurs.date_debut}
            aria-invalid={Boolean(etat.erreurs?.date_debut)}
            aria-describedby={etat.erreurs?.date_debut || etat.erreurs?.date_fin ? "chef-dates-err" : undefined}
            className={classesChamp}
          />
        </div>
        <div>
          <label htmlFor="chef-fin" className={classesLabel}>
            Au
          </label>
          <input
            id="chef-fin"
            name="date_fin"
            type="date"
            min={min}
            max={max}
            defaultValue={valeurs.date_fin}
            aria-invalid={Boolean(etat.erreurs?.date_fin)}
            aria-describedby={etat.erreurs?.date_debut || etat.erreurs?.date_fin ? "chef-dates-err" : undefined}
            className={classesChamp}
          />
        </div>
      </div>
      {(etat.erreurs?.date_debut || etat.erreurs?.date_fin) && (
        <div className="-mt-4">
          <ErreurChamp id="chef-dates-err">{etat.erreurs?.date_debut ?? etat.erreurs?.date_fin}</ErreurChamp>
        </div>
      )}

      <div>
        <label htmlFor="chef-type" className={classesLabel}>
          Type
        </label>
        <select id="chef-type" name="type" defaultValue={valeurs.type} className={classesChamp}>
          {TYPES_CONGE.map((t) => (
            <option key={t} value={t}>
              {t} — {LIBELLES_TYPE[t]}
            </option>
          ))}
        </select>
      </div>

      {etat.message && <Message apparition variante={etat.ok ? "succes" : "erreur"}>{etat.message}</Message>}

      <div className="flex gap-2">
        <button type="submit" disabled={enCours} className={classesBouton("principal")}>
          {enCours ? "Enregistrement…" : "Enregistrer"}
        </button>
        <button type="button" onClick={onFermer} className={classesBouton("secondaire")}>
          Fermer
        </button>
      </div>
    </form>
  );
}
