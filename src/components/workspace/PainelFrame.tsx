// Moldura do painel da empresa aprovada (modelo RM Prime): usada pelo painel real e pela demonstração pública,
// para que as duas telas nunca divirjam em menu, cores ou espaçamento.
import { useState, type ReactNode } from "react";
import { BarChart3, Building2, HelpCircle, Home, LifeBuoy, Megaphone, Menu, Newspaper, Percent, Settings, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PAINEL_FONTS = "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap";

/** Módulos do painel, na ordem aprovada pelo owner em 2026-12-08. `sub` é o trecho do endereço dentro do painel;
 * `filhos` são as telas que ficam dentro do módulo (aparecem recuadas quando o módulo está aberto). */
export const PAINEL_MENU = [
  { rotulo: "Dashboard", sub: "", icone: Home, filhos: [] },
  { rotulo: "CRM", sub: "/leads", icone: Users, filhos: [] },
  { rotulo: "Imóveis", sub: "/imoveis", icone: Building2, filhos: [] },
  { rotulo: "Gestão Equipe", sub: "/gestao-equipe", icone: BarChart3, filhos: [
    { rotulo: "Desempenho", sub: "/gestao-equipe" },
    { rotulo: "Usuários", sub: "/memberships" },
    { rotulo: "Permissões", sub: "/perfis" },
  ] },
  { rotulo: "Marketing", sub: "/marketing", icone: Megaphone, filhos: [
    { rotulo: "Pixels e métricas", sub: "/marketing" },
    { rotulo: "Campanhas", sub: "/campanhas" },
    { rotulo: "Landing pages", sub: "/landing-pages" },
  ] },
  { rotulo: "Blog", sub: "/blog", icone: Newspaper, filhos: [] },
  { rotulo: "Simulação SFH", sub: "/taxas", icone: Percent, filhos: [] },
  { rotulo: "Configurações", sub: "/configuracoes", icone: Settings, filhos: [
    { rotulo: "Primeiros passos", sub: "/configuracoes" },
    { rotulo: "Dados cadastrais", sub: "/dados-cadastrais" },
    { rotulo: "Domínio", sub: "/domains" },
    { rotulo: "Construtor de site", sub: "/site" },
  ] },
  { rotulo: "FAQ", sub: "/faq", icone: HelpCircle, filhos: [] },
  { rotulo: "Suporte", sub: "/suporte", icone: LifeBuoy, filhos: [] },
] as const;
export type PainelMenuItem = (typeof PAINEL_MENU)[number];
export type PainelMenuFilho = PainelMenuItem["filhos"][number];
export type PainelSub = PainelMenuItem["sub"] | PainelMenuFilho["sub"];
export const PAINEL_SUBS: readonly PainelSub[] = [...new Set(PAINEL_MENU.flatMap((i) => [i.sub, ...i.filhos.map((f) => f.sub)]))];

/** Módulo e tela (quando houver) a que um trecho de endereço pertence. */
export function painelLocal(sub: PainelSub): { item: PainelMenuItem; filho: PainelMenuFilho | null } {
  for (const item of PAINEL_MENU) {
    const filho = item.filhos.find((f) => f.sub === sub) ?? null;
    if (filho || item.sub === sub) return { item, filho };
  }
  return { item: PAINEL_MENU[0], filho: null };
}

/** Trecho do painel correspondente a um caminho já sem o prefixo do painel ("" = Dashboard). */
export function painelSubDoCaminho(resto: string): PainelSub | null {
  if (resto === "" || resto === "/") return "";
  const candidatos = PAINEL_SUBS.filter((s) => s !== "" && (resto === s || resto.startsWith(`${s}/`)));
  return candidatos.sort((x, y) => y.length - x.length)[0] ?? null;
}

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

export function painelNavSubItemClass(ativo: boolean) {
  return cn(
    "ml-7 flex items-center rounded-md border-l border-sidebar-border px-3 py-1.5 text-[13px] font-medium transition-colors",
    ativo ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/65 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
  );
}

export function PainelFrame({ shell, marca, ativo, renderItem, renderFilho, rodape, rodapeMobile, faixa, titulo, subtitulo, acoes, avisos, children }: {
  shell: string;
  marca: ReactNode;
  /** Trecho aberto no momento: define qual módulo mostra as telas internas. */
  ativo: PainelSub | null;
  /** Renderiza um item do menu; `fechar` fecha o menu no celular. */
  renderItem: (item: PainelMenuItem, fechar: () => void) => ReactNode;
  /** Renderiza uma tela interna do módulo aberto. */
  renderFilho: (filho: PainelMenuFilho, fechar: () => void) => ReactNode;
  /** Sininho de avisos, sempre visível no cabeçalho. */
  avisos?: ReactNode;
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
  const aberta = ativo === null ? null : painelLocal(ativo).item;
  const nav = (
    <nav className="flex flex-col gap-1 p-4" aria-label="Navegação do painel">
      {PAINEL_MENU.map((item) => (
        <div key={item.rotulo} className="flex flex-col gap-1">
          {renderItem(item, fechar)}
          {aberta === item && item.filhos.length > 0 ? item.filhos.map((filho) => renderFilho(filho, fechar)) : null}
        </div>
      ))}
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
          {acoes || avisos ? <div className="flex items-center gap-2">{acoes}{avisos}</div> : null}
        </header>
        <main id="workspace-main" className="flex-1 px-4 py-8 md:px-8">{children}</main>
      </div>
    </div>
  );
}
