import type { StatutPrevisionnel } from "@/types";

/** Pilule indiquant si le prévisionnel est ouvert aux employés ou validé. */
export function BadgeStatut({ statut }: { statut: StatutPrevisionnel }) {
  const ouvert = statut === "ouvert";
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-secondaire px-4 py-1 text-sm font-medium text-primaire">
      <span className={`h-2 w-2 rounded-full ${ouvert ? "bg-succes" : "bg-primaire"}`} />
      {ouvert ? "Prévisionnel ouvert" : "Prévisionnel validé"}
    </span>
  );
}
