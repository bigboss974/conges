import { LIBELLES_TYPE, type TypeConge } from "@/types";

const couleurs: Record<TypeConge, string> = {
  CA: "bg-ca",
  CT: "bg-ct",
  RECUP: "bg-recup",
};

/** Badge d'un type de congé : toujours le code, jamais la couleur seule. */
export function BadgeType({ type, avecLibelle = false }: { type: TypeConge; avecLibelle?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`${couleurs[type]} rounded-ds px-2 text-xs leading-5 font-bold text-white`}
        title={LIBELLES_TYPE[type]}
      >
        {type}
      </span>
      {avecLibelle && <span className="text-sm text-texte-doux">{LIBELLES_TYPE[type]}</span>}
    </span>
  );
}
