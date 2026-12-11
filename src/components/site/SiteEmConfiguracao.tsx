/** Public waiting page shown while a company has not published its website yet. */
export function SiteEmConfiguracao({ name }: { name: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f5f2] px-6 py-16 text-[#1c1c1c]">
      <div className="w-full max-w-xl text-center">
        <span className="mx-auto mb-8 block h-px w-16 bg-[#1c1c1c]/30" />
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-[#1c1c1c]/60">Em breve</p>
        <h1 className="mt-5 text-4xl leading-tight font-light text-balance md:text-5xl">{name}</h1>
        <p className="mx-auto mt-6 max-w-md text-lg text-[#1c1c1c]/70">
          Nosso novo site está sendo preparado e estará disponível em breve.
        </p>
        <p className="mt-12 text-sm text-[#1c1c1c]/50">
          <a href="/auth" className="underline underline-offset-4 hover:text-[#1c1c1c]">Acesso da equipe</a>
        </p>
      </div>
    </main>
  );
}
