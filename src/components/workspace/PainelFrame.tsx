// Moldura do painel da empresa aprovada (modelo RM Prime): usada pelo painel real e pela demonstração pública,
// para que as duas telas nunca divirjam em menu, cores ou espaçamento.
import { useState, type ReactNode } from "react";
import { BarChart3, Building2, FileText, Home, Megaphone, Menu, Newspaper, Percent, Rocket, ShieldCheck, Target, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PAINEL_FONTS = "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap";

/** Módulos do painel, na ordem aprovada. `sub` é o trecho do endereço dentro do painel. */
export const PAINEL_MENU = [
  { rotulo: "Dashboard", sub: "", icone: Home },
  { rotulo: "CRM", sub: "/leads", icone: Users },
  { rotulo: "Imóveis", sub: "/imoveis", icone: Building2 },
  { rotulo: "Blog", sub: "/blog", icone: Newspaper },
  { rotulo: "Campanhas", sub: "/campanhas", icone: Target },
  { rotulo: "Landing pages", sub: "/landing-pages", icone: Rocket },
  { rotulo: "Conteúdo do site", sub: "/site", icone: FileText },
  { rotulo: "Simulação SFH", sub: "/taxas", icone: Percent },
  { rotulo: "Marketing", sub: "/marketing", icone: Megaphone },
  { rotulo: "Follow CRs", sub: "/follow-crs", icone: BarChart3 },
  { rotulo: "Usuários", sub: "/memberships", icone: ShieldCheck },
] as const;
export type PainelMenuItem = (typeof PAINEL_MENU)[number];

export function painelNavItemClass(ativo: boolean) {
  return cn(
    "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
    ativo ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
  );
}

export function PainelMarca({ logo, nome }: { logo: string | null | undefined; nome: string }) {
  return (
    <span className="inline-flex w-full items-center justify-center rounded-md bg-card px-4 py-4">
      {logo ? (
        <img src={logo} alt={`Logomarca da ${nome}`} className="h-24 w-auto max-w-full object-contain" />
      ) : (
        <span className="font-heading text-sm font-semibold uppercase text-primary">{nome}</span>
      )}
    </span>
  );
}

export function PainelFrame({ shell, marca, renderItem, rodape, rodapeMobile, faixa, titulo, subtitulo, acoes, children }: {
  shell: string;
  marca: ReactNode;
  /** Renderiza um item do menu; `fechar` fecha o menu no celular. */
  renderItem: (item: PainelMenuItem, fechar: () => void) => ReactNode;
  rodape: ReactNode;
  rodapeMobile: ReactNode;
  faixa?: ReactNode;
  titulo: string;
  subtitulo?: string | null;
  acoes?: ReactNode;
  children: ReactNode;
}) {
  const [aberto, setAberto] = useState(false);
  const fechar = () => setAberto(false);
  const nav = (
    <nav className="flex flex-col gap-1 p-4" aria-label="Navegação do painel">
      {PAINEL_MENU.map((item) => renderItem(item, fechar))}
    </nav>
  );

  return (
    <div className="rm-painel flex h-dvh overflow-hidden bg-background text-foreground" data-workspace-shell={shell}>
      <link rel="stylesheet" href={PAINEL_FONTS} precedence="default" />
      <aside className="hidden w-64 shrink-0 flex-col overflow-y-auto border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="border-b border-sidebar-border p-4">{marca}</div>
        {nav}
        <div className="mt-auto border-t border-sidebar-border p-4">{rodape}</div>
      </aside>

      {aberto ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="absolute inset-0 bg-foreground/40" onClick={fechar} />
          <aside className="relative flex w-64 flex-col overflow-y-auto bg-sidebar">
            <div className="flex items-center justify-between border-b border-sidebar-border p-4">
              {marca}
              <Button variant="ghost" size="icon" onClick={fechar} aria-label="Fechar menu" className="text-sidebar-foreground"><X className="h-5 w-5" /></Button>
            </div>
            {nav}
            <div className="mt-auto border-t border-sidebar-border p-4">{rodapeMobile}</div>
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        {faixa}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-card px-4 py-5 md:px-8">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="icon" className="lg:hidden" onClick={() => setAberto(true)} aria-label="Abrir menu"><Menu className="h-5 w-5" /></Button>
            <div>
              <h1 className="font-heading text-xl font-semibold">{titulo}</h1>
              {subtitulo ? <p className="text-sm text-muted-foreground">{subtitulo}</p> : null}
            </div>
          </div>
          {acoes ? <div className="flex items-center gap-2">{acoes}</div> : null}
        </header>
        <main id="workspace-main" className="flex-1 px-4 py-8 md:px-8">{children}</main>
      </div>
    </div>
  );
}
