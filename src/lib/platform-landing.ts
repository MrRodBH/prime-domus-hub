// Public Real One presentation page. Features mirror the "Recursos incluídos"
// offered in every commercial plan; no prices, metrics or customer claims here.

export const PLATFORM_LANDING_PATH = "/plataforma";
export const PLATFORM_PUBLIC_ORIGIN = "https://realone.com.br";

export type PlatformFeature = { name: string; summary: string };

export const PLATFORM_FEATURES: readonly PlatformFeature[] = [
  { name: "Website", summary: "Site da imobiliária com catálogo de imóveis, pronto para divulgar." },
  { name: "Domínio próprio", summary: "O site no endereço da sua marca, com certificado de segurança." },
  { name: "CMS", summary: "Textos, páginas e blog editados pela sua equipe, sem depender de terceiros." },
  { name: "Cadastro de imóveis", summary: "Fichas completas, fotos ordenadas, destaques e vídeo por link." },
  { name: "Portais imobiliários", summary: "Imóveis organizados para publicação nos portais do mercado." },
  { name: "CRM", summary: "Funil em Kanban para acompanhar cada negociação até o fechamento." },
  { name: "Gestão de leads", summary: "Contatos do site e das campanhas reunidos e distribuídos à equipe." },
  { name: "Landing pages", summary: "Páginas de captação para lançamentos e ofertas específicas." },
  { name: "Campanhas e integrações de anúncios", summary: "Campanhas e criativos com medição por Meta Pixel e Google." },
  { name: "Insights e KPIs com IA", summary: "Indicadores e recomendações de decisão gerados por inteligência artificial." },
  { name: "Agenda e atividades", summary: "Visitas, retornos e tarefas da equipe em um só lugar." },
];
