import type { LucideIcon } from "lucide-react";

/** Liste vide : icône dans un rond bleu clair, phrase principale, aide facultative. */
export function EtatVide({
  icone: Icone,
  titre,
  children,
}: {
  icone: LucideIcon;
  titre: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 py-12 text-center">
      <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-secondaire text-primaire">
        <Icone size={20} aria-hidden />
      </span>
      <p className="font-medium">{titre}</p>
      {children && <div className="max-w-sm text-sm text-texte-doux">{children}</div>}
    </div>
  );
}
