// Primeiros passos da empresa no painel: regra única usada pelo sininho, pela faixa de boas-vindas e por Configurações.
export type EstadoPasso = "pendente" | "andamento" | "concluido";
export type PassoId = "dominio" | "equipe" | "site";
export type DestinoPasso = "/domains" | "/memberships" | "/site" | "/imoveis/novo";

export interface PrimeirosPassosEntrada { dominio: EstadoPasso; equipe: EstadoPasso; site: EstadoPasso; imoveis: number }
export interface Passo { id: PassoId; ordem: number; titulo: string; descricao: string; acao: string; destino: DestinoPasso; estado: EstadoPasso }
export interface AvisoPainel { id: string; titulo: string; descricao: string; destino: DestinoPasso }

/** Ordem definida pelo owner: 1) domínio, 2) usuários e permissões, 3) site. */
const DEFINICAO: readonly Omit<Passo, "estado">[] = [
  { id: "dominio", ordem: 1, titulo: "Configurar o domínio", descricao: "Informe o endereço do seu site (ex.: suaimobiliaria.com.br) e siga os registros indicados para conectá-lo.", acao: "Configurar domínio", destino: "/domains" },
  { id: "equipe", ordem: 2, titulo: "Configurar usuários e permissões", descricao: "Cadastre os corretores e demais pessoas da equipe e defina o que cada um pode acessar.", acao: "Cadastrar equipe", destino: "/memberships" },
  { id: "site", ordem: 3, titulo: "Personalizar o site", descricao: "Escolha um modelo, as cores e os dados da imobiliária no Construtor de site e publique.", acao: "Abrir o construtor", destino: "/site" },
];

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
