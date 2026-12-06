import { Suspense } from "react";
import { classesPanneau } from "@/components/ui/styles";
import { FormulaireConnexion } from "./FormulaireConnexion";

export default function PageConnexion({ searchParams }: PageProps<"/connexion">) {
  return (
    <main className="flex flex-1 items-center justify-center p-8">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="text-3xl font-bold">
            Congés<span className="text-accent">.</span>
          </div>
          <p className="mt-2 text-texte-doux">Le prévisionnel des congés du service.</p>
        </div>
        <section className={classesPanneau}>
          <h1 className="mb-6 text-xl font-bold">Connexion</h1>
          <Suspense fallback={<FormulaireConnexion />}>
            <FormulaireAvecAvertissement searchParams={searchParams} />
          </Suspense>
        </section>
        <p className="mt-4 text-center text-sm text-texte-doux">
          Pas de compte ? Demandez une invitation à votre chef de service.
        </p>
      </div>
    </main>
  );
}

async function FormulaireAvecAvertissement({
  searchParams,
}: {
  searchParams: PageProps<"/connexion">["searchParams"];
}) {
  const { raison } = await searchParams;
  const avertissements: Record<string, string> = {
    inactif: "Votre compte est désactivé. Contactez votre chef de service.",
    lien: "Ce lien est invalide ou a expiré. Demandez une nouvelle invitation à votre chef de service.",
  };
  const avertissement = typeof raison === "string" ? avertissements[raison] : undefined;
  return <FormulaireConnexion avertissement={avertissement} />;
}
