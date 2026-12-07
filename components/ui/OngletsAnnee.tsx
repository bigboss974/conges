import Link from "next/link";
import { libelleReference } from "@/lib/regles/reference";
import { classesOnglet } from "./styles";

/** Choix de la période de référence affichée (en cours et suivante), ex. « 2026-2027 ». */
export function OngletsAnnee({
  annees,
  active,
  lien,
}: {
  annees: number[];
  active: number;
  lien: (annee: number) => string;
}) {
  return (
    <nav className="flex gap-2" aria-label="Choix de la période de référence">
      {annees.map((a) => (
        <Link key={a} href={lien(a)} aria-current={a === active ? "page" : undefined} className={classesOnglet(a === active)}>
          {libelleReference(a)}
        </Link>
      ))}
    </nav>
  );
}
