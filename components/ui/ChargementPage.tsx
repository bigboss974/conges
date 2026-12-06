/** Squelette d'une page pendant le chargement : garde la mise en page pour éviter les sauts. */
export function ChargementPage({ libelle, avecColonne = true }: { libelle: string; avecColonne?: boolean }) {
  const bloc = "rounded-ds bg-bordure motion-safe:animate-pulse";
  return (
    <>
      <div className="h-16 bg-primaire" />
      <main className="mx-auto w-full max-w-[1280px] p-8" aria-busy="true">
        <p className="sr-only" role="status">
          {libelle}
        </p>
        <div aria-hidden>
          <div className={`mb-6 h-10 w-80 ${bloc}`} />
          <div className={`grid gap-4 ${avecColonne ? "grid-cols-[2fr_1fr]" : ""}`}>
            <div className="rounded-ds border border-bordure bg-carte p-6">
              <div className={`mb-6 h-6 w-48 ${bloc}`} />
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className={`mb-4 h-8 ${bloc}`} />
              ))}
            </div>
            {avecColonne && (
              <div className="self-start rounded-ds border border-bordure bg-carte p-6">
                <div className={`mb-6 h-6 w-32 ${bloc}`} />
                <div className={`mb-4 h-10 ${bloc}`} />
                <div className={`h-10 ${bloc}`} />
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
