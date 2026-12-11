// Primeiros passos da empresa no painel: regra única usada pelo sininho, pela faixa de boas-vindas e por Configurações.
export type EstadoPasso = "pendente" | "andamento" | "concluido";
export type PassoId = "cadastro" | "dominio" | "equipe" | "site";
export type DestinoPasso = "/dados-cadastrais" | "/domains" | "/memberships" | "/site" | "/imoveis/novo";

export interface PrimeirosPassosEntrada { cadastro: EstadoPasso; dominio: EstadoPasso; equipe: EstadoPasso; site: EstadoPasso; imoveis: number }
export interface Passo { id: PassoId; ordem: number; titulo: string; descricao: string; acao: string; destino: DestinoPasso; estado: EstadoPasso }
export interface AvisoPainel { id: string; titulo: string; descricao: string; destino: DestinoPasso }

/** Ordem definida pelo owner: 1) dados cadastrais, 2) endereço do site (pronto; domínio próprio conforme o plano, pelo suporte), 3) usuários e permissões, 4) site. */
const DEFINICAO: readonly Omit<Passo, "estado">[] = [
  { id: "cadastro", ordem: 1, titulo: "Preencher os dados cadastrais", descricao: "Confira os dados da imobiliária ou do corretor: documento, CRECI, e-mail e WhatsApp de contato.", acao: "Preencher dados", destino: "/dados-cadastrais" },
  { id: "dominio", ordem: 2, titulo: "Definir o endereço do site", descricao: "Escolha o endereço pronto do seu site, criado na hora. Nos planos com domínio próprio, o suporte faz a conexão para você.", acao: "Definir endereço", destino: "/domains" },
  { id: "equipe", ordem: 3, titulo: "Configurar usuários e permissões", descricao: "Cadastre os corretores e demais pessoas da equipe e defina o que cada um pode acessar.", acao: "Cadastrar equipe", destino: "/memberships" },
  { id: "site", ordem: 4, titulo: "Personalizar o site", descricao: "Escolha um modelo, as cores e os dados da imobiliária no Construtor de site e publique.", acao: "Abrir o construtor", destino: "/site" },
];

/**
 * Passo "Personalizar o site": só conclui quando o próprio cliente publicou pelo Construtor de site.
 * A configuração técnica criada junto com a empresa (sem passar pelo construtor) não conta.
 */
export function estadoPassoSite(estadoPublicado: unknown, estadoRascunho: unknown): EstadoPasso {
  if (estadoPublicado === "draft_ready") return "concluido";
  if (estadoRascunho === "in_progress" || estadoRascunho === "draft_ready" || estadoPublicado === "in_progress") return "andamento";
  return "pendente";
}

export function resumirPrimeirosPassos(entrada: PrimeirosPassosEntrada) {
  const passos: Passo[] = DEFINICAO.map((p) => ({ ...p, estado: entrada[p.id] }));
  const faltando = passos.filter((p) => p.estado !== "concluido");
  const avisos: AvisoPainel[] = faltando.map((p) => ({
    id: p.id,
    titulo: `${p.ordem}. ${p.titulo}`,
    descricao: p.estado === "andamento" ? "Em andamento — conclua esta etapa." : "Ainda não configurado.",
    destino: p.destino,
  }));
  if (faltando.length === 0 && entrada.imoveis === 0) {
    avisos.push({ id: "primeiro-imovel", titulo: "Cadastre seu primeiro imóvel", descricao: "As configurações estão completas. Agora é só cadastrar o primeiro imóvel.", destino: "/imoveis/novo" });
  }
  return { passos, pendentes: faltando.length, proximo: faltando[0] ?? null, completo: faltando.length === 0, avisos };
}
