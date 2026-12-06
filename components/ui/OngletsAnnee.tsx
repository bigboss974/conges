import Link from "next/link";
import { classesOnglet } from "./styles";

/** Choix de l'année affichée (année en cours et suivante). */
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
    <nav className="flex gap-2" aria-label="Choix de l'année">
      {annees.map((a) => (
        <Link key={a} href={lien(a)} aria-current={a === active ? "page" : undefined} className={classesOnglet(a === active)}>
          {a}
        </Link>
      ))}
    </nav>
  );
}
