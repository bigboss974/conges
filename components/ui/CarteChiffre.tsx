/** Carte chiffre du design system : libellé gris, chiffre 32px gras. Variante alerte en rouge. */
export function CarteChiffre({
  libelle,
  valeur,
  detail,
  alerte = false,
}: {
  libelle: string;
  valeur: React.ReactNode;
  detail?: React.ReactNode;
  alerte?: boolean;
}) {
  return (
    <div
      className={`rounded-ds border p-6 ${alerte ? "border-erreur bg-erreur-fond" : "border-bordure bg-carte"}`}
    >
      <p className="text-sm font-medium text-texte-doux">{libelle}</p>
      {/* Le chiffre rouge est en 32px gras : contraste suffisant pour un grand texte. */}
      <p className={`mt-2 text-[32px] leading-none font-bold ${alerte ? "text-erreur" : ""}`}>{valeur}</p>
      {detail && <p className="mt-2 text-sm text-texte-doux">{detail}</p>}
    </div>
  );
}
