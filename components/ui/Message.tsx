import { CircleAlert, CircleCheck, Info, type LucideIcon } from "lucide-react";

type Variante = "erreur" | "succes" | "info";

const config: Record<Variante, { cadre: string; icone: LucideIcon; couleurIcone: string }> = {
  erreur: { cadre: "border-erreur bg-erreur-fond", icone: CircleAlert, couleurIcone: "text-erreur" },
  succes: { cadre: "border-succes bg-white", icone: CircleCheck, couleurIcone: "text-succes" },
  info: { cadre: "border-bordure bg-secondaire", icone: Info, couleurIcone: "text-primaire" },
};

/**
 * Message encadré (erreur, succès, information).
 * Le texte reste bleu marine pour être lisible : la couleur passe par le cadre et l'icône, jamais seule.
 */
export function Message({
  variante,
  icone,
  children,
  className = "",
}: {
  variante: Variante;
  icone?: LucideIcon;
  children: React.ReactNode;
  className?: string;
}) {
  const { cadre, icone: IconeParDefaut, couleurIcone } = config[variante];
  const Icone = icone ?? IconeParDefaut;
  return (
    <div
      role={variante === "erreur" ? "alert" : "status"}
      className={`flex items-start gap-2 rounded-ds border px-4 py-2 text-sm text-texte ${cadre} ${className}`}
    >
      <Icone size={16} aria-hidden className={`mt-0.5 shrink-0 ${couleurIcone}`} />
      <div>{children}</div>
    </div>
  );
}

/** Erreur sous un champ de formulaire, reliée au champ par son id (aria-describedby). */
export function ErreurChamp({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <p id={id} className="mt-2 flex items-start gap-2 text-sm text-texte">
      <CircleAlert size={16} aria-hidden className="mt-0.5 shrink-0 text-erreur" />
      {children}
    </p>
  );
}
