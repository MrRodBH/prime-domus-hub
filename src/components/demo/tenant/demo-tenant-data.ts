// Dados fictícios da empresa demonstrativa (Imobiliária Horizonte). Nenhum registro vem de cliente real.
import type { FunnelLead } from "@/lib/commercial-funnel";
import type { ClienteEquipe } from "@/lib/gestao-equipe";
import foto1 from "@/assets/demo/imovel-1.jpg.asset.json";
import foto2 from "@/assets/demo/imovel-2.jpg.asset.json";
import foto3 from "@/assets/demo/imovel-3.jpg.asset.json";
import foto4 from "@/assets/demo/imovel-4.jpg.asset.json";
import foto5 from "@/assets/demo/imovel-5.jpg.asset.json";
import foto6 from "@/assets/demo/imovel-6.jpg.asset.json";

export const DEMO_USUARIO = { nome: "Marina Costa", papel: "Administrador" } as const;

export const DEMO_EQUIPE = [
  { nome: "Marina Costa", email: "marina@imobiliariahorizonte.com.br", papel: "Administrador", situacao: "Ativo" },
  { nome: "Rafael Nunes", email: "rafael@imobiliariahorizonte.com.br", papel: "Gerente", situacao: "Ativo" },
  { nome: "Camila Prado", email: "camila@imobiliariahorizonte.com.br", papel: "Corretor", situacao: "Ativo" },
  { nome: "Bruno Teixeira", email: "bruno@imobiliariahorizonte.com.br", papel: "Corretor", situacao: "Ativo" },
  { nome: "Larissa Mota", email: "larissa@imobiliariahorizonte.com.br", papel: "Corretor", situacao: "Convite enviado" },
] as const;

export const DEMO_IMOVEIS = [
  { id: "i1", titulo: "Apartamento 3 quartos no Jardim das Acácias", preco: 890_000, status: "Disponível", destaque: true, foto: foto1.url },
  { id: "i2", titulo: "Casa com jardim no Alto da Serra", preco: 1_450_000, status: "Disponível", destaque: true, foto: foto2.url },
  { id: "i3", titulo: "Cobertura duplex com piscina no Mirante", preco: 3_200_000, status: "Disponível", destaque: true, foto: foto3.url },
  { id: "i4", titulo: "Studio mobiliado no Centro", preco: 385_000, status: "Disponível", destaque: false, foto: foto4.url },
  { id: "i5", titulo: "Casa em condomínio no Vale Verde", preco: 2_100_000, status: "Vendido", destaque: false, foto: foto5.url },
  { id: "i6", titulo: "Sala comercial no Empresarial Horizonte", preco: 520_000, status: "Disponível", destaque: false, foto: foto6.url },
] as const;
export type DemoImovel = (typeof DEMO_IMOVEIS)[number];

const NOMES = ["Ana Beatriz Lima", "Carlos Henrique Souza", "Fernanda Rocha", "Gustavo Almeida", "Helena Martins", "Igor Ferreira", "Juliana Castro", "Leonardo Dias", "Mariana Ribeiro", "Nelson Araújo", "Olívia Campos", "Paulo Vieira", "Renata Barros", "Sérgio Pinto", "Tatiane Moreira", "Vinícius Cardoso", "Yasmin Freitas", "André Gomes", "Bianca Lopes", "Diego Santana", "Elaine Correia", "Fábio Teles", "Gabriela Nogueira", "Hugo Batista", "Isabela Duarte", "João Pedro Reis", "Karina Melo", "Lucas Azevedo", "Michele Farias", "Otávio Cunha", "Priscila Antunes", "Rodrigo Paiva", "Simone Guedes", "Thiago Brandão", "Vanessa Leal", "William Sales", "Aline Tavares", "Caio Monteiro", "Débora Queiroz", "Eduardo Viana", "Flávia Bastos", "Marcelo Rangel"] as const;
const STATUS = ["novo", "novo", "conversando", "conversando", "conversando", "visita", "visita", "proposta", "ganho", "perdido", "conversando", "novo", "visita", "proposta", "ganho", "descartado"] as const;
const ORIGENS = ["meta", "meta", "google", "site", "portal", "meta", "indicacao", "google", "instagram", "site", "landing_page"] as const;
const CORRETORES = ["Camila Prado", "Bruno Teixeira", "Rafael Nunes", "Camila Prado", "Larissa Mota", "Bruno Teixeira"] as const;
const ACOES = ["Retornar ligação", "Enviar opções por WhatsApp", "Confirmar visita", "Enviar proposta revisada", "Agendar visita"] as const;

export const DEMO_ROTULO_ORIGEM: Record<string, string> = { meta: "Meta Ads", google: "Google", site: "Site", portal: "Portal imobiliário", indicacao: "Indicação", instagram: "Instagram", landing_page: "Landing page" };
export const DEMO_ETAPA: Record<string, string> = { novo: "Novo", conversando: "Conversando", visita: "Visita", proposta: "Proposta", ganho: "Negócio Fechado", perdido: "Perdido", descartado: "Descartado" };

export type DemoLead = FunnelLead & { telefone: string; etapa: string; origemRotulo: string; imovel: string; proximaAcao: string | null };

/** Leads fictícios distribuídos nos últimos seis meses a partir de `agora` (nunca calculado no carregamento do módulo). */
export function buildDemoLeads(agora: Date): DemoLead[] {
  const dia = 86_400_000;
  return NOMES.map((nome, i) => {
    const status = STATUS[i % STATUS.length] ?? "novo";
    const origem = ORIGENS[i % ORIGENS.length] ?? "site";
    const corretor = status === "novo" && i % 4 === 0 ? null : CORRETORES[i % CORRETORES.length] ?? null;
    const criado = 1 + Math.round(170 * Math.pow(((i * 11) % NOMES.length) / NOMES.length, 1.9));
    const parado = Math.min(criado, (i * 5) % 12);
    const aberto = ["conversando", "visita", "proposta"].includes(status);
    return {
      id: `demo-lead-${i + 1}`,
      nome,
      status,
      assigned_to: corretor ? `demo-${corretor}` : null,
      corretor_nome: corretor,
      origem: DEMO_ROTULO_ORIGEM[origem] ?? origem,
      created_at: new Date(agora.getTime() - criado * dia).toISOString(),
      updated_at: new Date(agora.getTime() - parado * dia).toISOString(),
      telefone: `(31) 9${String(8000 + ((i * 173) % 1999)).padStart(4, "0")}-${String(1000 + ((i * 911) % 8999)).padStart(4, "0")}`,
      etapa: DEMO_ETAPA[status] ?? status,
      origemRotulo: DEMO_ROTULO_ORIGEM[origem] ?? origem,
      imovel: DEMO_IMOVEIS[i % DEMO_IMOVEIS.length]?.titulo ?? "",
      proximaAcao: aberto ? `${ACOES[i % ACOES.length]} em ${1 + (i % 5)} dia(s)` : null,
    };
  });
}

export const DEMO_POSTS = [
  { titulo: "5 pontos para avaliar antes de comprar seu primeiro imóvel", data: "02/12/2026", publicado: true },
  { titulo: "Financiamento SAC ou Price: qual combina com você?", data: "24/11/2026", publicado: true },
  { titulo: "Como preparar seu imóvel para as fotos do anúncio", data: "11/11/2026", publicado: true },
  { titulo: "Tendências de decoração para apartamentos compactos", data: "29/10/2026", publicado: false },
] as const;

export const DEMO_CAMPANHAS = [
  { imovel: 0, itens: [{ codigo: "C-001", destino: "Instagram", formato: "Feed quadrado", finalidade: "Anúncio pago", aprovada: true }, { codigo: "C-002", destino: "Facebook", formato: "Stories", finalidade: "Post orgânico", aprovada: false }] },
  { imovel: 1, itens: [{ codigo: "C-003", destino: "Instagram", formato: "Reels", finalidade: "Anúncio pago", aprovada: true }] },
  { imovel: 2, itens: [] },
] as const;

export const DEMO_LANDING_PAGES = [
  { endereco: "/lp/apartamento-jardim-das-acacias", imovel: 0, publicada: true },
  { endereco: "/lp/casa-alto-da-serra", imovel: 1, publicada: true },
  { endereco: "/lp/cobertura-mirante", imovel: 2, publicada: false },
] as const;

export const DEMO_SITE = [
  { titulo: "Identidade e marca", texto: "Logomarca, cores e nome exibidos no site.", situacao: "Publicado" },
  { titulo: "Página inicial", texto: "Destaques, chamada principal e imóveis em evidência.", situacao: "Publicado" },
  { titulo: "Sobre a imobiliária", texto: "História, equipe e diferenciais.", situacao: "Rascunho" },
  { titulo: "Contato e WhatsApp", texto: "Telefones, endereço e botão flutuante de WhatsApp.", situacao: "Publicado" },
  { titulo: "Domínio próprio", texto: "imobiliariahorizonte.com.br conectado ao site.", situacao: "Ativo" },
] as const;

export const DEMO_TAXAS = [
  { banco: "Caixa Econômica Federal", modalidade: "SFH", sistema: "SAC", taxa: 10.49 },
  { banco: "Banco do Brasil", modalidade: "SFH", sistema: "SAC", taxa: 11.29 },
  { banco: "Itaú", modalidade: "SFH", sistema: "Price", taxa: 11.6 },
  { banco: "Bradesco", modalidade: "SFH", sistema: "SAC", taxa: 11.49 },
  { banco: "Santander", modalidade: "SFI", sistema: "Price", taxa: 12.19 },
] as const;

export const DEMO_MCMV = [
  { faixa: "Faixa 1", renda: "até R$ 2.850", teto: "R$ 190.000", taxa: "4,00% a 5,00%", prazo: "420 meses" },
  { faixa: "Faixa 2", renda: "até R$ 4.700", teto: "R$ 264.000", taxa: "4,75% a 7,00%", prazo: "420 meses" },
  { faixa: "Faixa 3", renda: "até R$ 8.600", teto: "R$ 350.000", taxa: "7,66% a 8,16%", prazo: "420 meses" },
] as const;

export const DEMO_PIXELS = [
  { titulo: "Meta Pixel (Facebook/Instagram)", ajuda: "Somente os números do ID do pixel.", codigo: "100000000000001", ativo: true },
  { titulo: "Google Tag Manager", ajuda: "ID do contêiner, começando com GTM-.", codigo: "", ativo: false },
  { titulo: "Google Analytics 4", ajuda: "ID de medição, começando com G-.", codigo: "G-DEMO000001", ativo: true },
] as const;

/** Carteira fictícia para a Gestão Equipe, derivada dos leads da demonstração. */
export function buildDemoEquipe(agora: Date): ClienteEquipe[] {
  const dia = 86_400_000;
  const atras = (dias: number) => new Date(agora.getTime() - dias * dia).toISOString();
  return buildDemoLeads(agora).map((lead, i) => {
    const imovel = DEMO_IMOVEIS[i % DEMO_IMOVEIS.length] ?? DEMO_IMOVEIS[0];
    const semContato = lead.status === "novo";
    const ultimo = [2, 5, 9, 12, 21, 34][i % 6] ?? 9;
    const visitou = ["visita", "proposta", "ganho"].includes(lead.status);
    return {
      id: lead.id, nome: lead.nome, telefone: lead.telefone, corretor: lead.corretor_nome ?? null,
      etapa: (DEMO_ETAPA[lead.status] ?? "Novo") as ClienteEquipe["etapa"], criadoEm: lead.created_at,
      atendimentos: semContato ? [] : [atras(ultimo), atras(ultimo + 6)],
      visitas: visitou ? [atras(ultimo + 1), ...(i % 3 === 0 ? [atras(ultimo + 15)] : [])] : [],
      imovel: { titulo: imovel.titulo, slug: imovel.id }, valor: imovel.preco, proximaAcao: lead.proximaAcao ? atras(-(1 + (i % 5))) : null,
      temperatura: semContato ? null : (["quente", "morno", "frio", "quente", "morno"] as const)[i % 5] ?? null,
    };
  });
}
