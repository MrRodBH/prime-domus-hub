import { Link } from "@tanstack/react-router";
import { ArrowRight, Link2 } from "lucide-react";
import { PlatformBrand, PlatformSignature } from "@/components/brand/PlatformBrand";
import { Button } from "@/components/ui/button";

/** Friendly entry for a valid ready address that no company has reserved yet. */
export function EnderecoProntoDisponivel() {
  return (
    <div data-platform-brand="real-one" className="flex min-h-screen flex-col bg-background font-sans">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/plataforma" aria-label="Real One — conhecer a plataforma">
            <PlatformBrand />
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <div className="w-full max-w-2xl text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <Link2 aria-hidden="true" className="size-6" />
          </span>
          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Endereço Real One
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight text-balance md:text-5xl">
            Este endereço ainda não está em uso
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            O site da imobiliária que você tentou acessar não foi encontrado. Confira se o endereço foi digitado corretamente.
          </p>

          <div className="mx-auto mt-12 max-w-xl rounded-xl border border-border bg-card p-6 text-left md:p-8">
            <h2 className="text-xl font-semibold">Você é corretor ou tem uma imobiliária?</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Tenha um site profissional no ar em minutos, com um endereço pronto e todas as ferramentas para gerenciar a sua operação.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="sm:flex-1">
                <Link to="/demonstracao">
                  Ver demonstração <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="sm:flex-1">
                <Link to="/planos">Conhecer planos e recursos</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-6 py-8 text-center text-sm text-muted-foreground">
        <PlatformSignature />
      </footer>
    </div>
  );
}
