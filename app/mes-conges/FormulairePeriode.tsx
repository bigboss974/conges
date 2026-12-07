"use client";

import { useActionState } from "react";
import { ErreurChamp, Message } from "@/components/ui/Message";
import { classesBouton, classesChamp, classesLabel } from "@/components/ui/styles";
import { bornesReference } from "@/lib/regles/reference";
import { LIBELLES_TYPE, TYPES_CONGE, type EtatAction, type Periode } from "@/types";
import { creerPeriode, modifierPeriode } from "./actions";

const etatInitial: EtatAction = { ok: false, message: null };

type Props = {
  annee: number;
  /** Période à modifier. Absente : création d'une nouvelle période. */
  periode?: Periode;
  onAnnuler?: () => void;
};

export function FormulairePeriode({ annee, periode, onAnnuler }: Props) {
  const [etat, action, enCours] = useActionState(periode ? modifierPeriode : creerPeriode, etatInitial);
  const valeurs = etat.valeurs ?? periode;
  const prefixe = periode ? `p-${periode.id}` : "nouvelle";
  // Seules les dates de la période de référence sont proposées (1er mai – 30 avril).
  const { debut: min, fin: max } = bornesReference(annee);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="annee" value={annee} />
      {periode && <input type="hidden" name="id" value={periode.id} />}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor={`${prefixe}-debut`} className={classesLabel}>
            Du
          </label>
          <input
            id={`${prefixe}-debut`}
            name="date_debut"
            type="date"
            min={min}
            max={max}
            required
            defaultValue={valeurs?.date_debut ?? ""}
            aria-invalid={Boolean(etat.erreurs?.date_debut)}
            aria-describedby={etat.erreurs?.date_debut ? `${prefixe}-debut-err` : undefined}
            className={classesChamp}
          />
        </div>
        <div>
          <label htmlFor={`${prefixe}-fin`} className={classesLabel}>
            Au
          </label>
          <input
            id={`${prefixe}-fin`}
            name="date_fin"
            type="date"
            min={min}
            max={max}
            required
            defaultValue={valeurs?.date_fin ?? ""}
            aria-invalid={Boolean(etat.erreurs?.date_fin)}
            aria-describedby={etat.erreurs?.date_fin ? `${prefixe}-fin-err` : undefined}
            className={classesChamp}
          />
        </div>
      </div>
      {(etat.erreurs?.date_debut || etat.erreurs?.date_fin) && (
        <div className="-mt-4">
          {etat.erreurs?.date_debut && <ErreurChamp id={`${prefixe}-debut-err`}>{etat.erreurs.date_debut}</ErreurChamp>}
          {etat.erreurs?.date_fin && <ErreurChamp id={`${prefixe}-fin-err`}>{etat.erreurs.date_fin}</ErreurChamp>}
        </div>
      )}

      <div>
        <label htmlFor={`${prefixe}-type`} className={classesLabel}>
          Type
        </label>
        <select
          id={`${prefixe}-type`}
          name="type"
          required
          defaultValue={valeurs?.type ?? "CA"}
          aria-invalid={Boolean(etat.erreurs?.type)}
          aria-describedby={etat.erreurs?.type ? `${prefixe}-type-err` : undefined}
          className={classesChamp}
        >
          {TYPES_CONGE.map((t) => (
            <option key={t} value={t}>
              {t} — {LIBELLES_TYPE[t]}
            </option>
          ))}
        </select>
        {etat.erreurs?.type && <ErreurChamp id={`${prefixe}-type-err`}>{etat.erreurs.type}</ErreurChamp>}
      </div>

      {etat.message && <Message apparition variante={etat.ok ? "succes" : "erreur"}>{etat.message}</Message>}

      <div className="flex gap-2">
        <button type="submit" disabled={enCours} className={classesBouton("principal")}>
          {enCours ? "Enregistrement…" : "Enregistrer"}
        </button>
        {onAnnuler && (
          <button type="button" onClick={onAnnuler} className={classesBouton("secondaire")}>
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}
