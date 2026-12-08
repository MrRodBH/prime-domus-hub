// Chamados de suporte do painel: assuntos e limites, usados pelo formulário e pelo servidor.
export const ASSUNTOS_SUPORTE = [
  { valor: "duvida", rotulo: "Dúvida de uso" },
  { valor: "dominio", rotulo: "Domínio" },
  { valor: "site", rotulo: "Site e construtor" },
  { valor: "crm", rotulo: "CRM e leads" },
  { valor: "imoveis", rotulo: "Imóveis" },
  { valor: "marketing", rotulo: "Marketing" },
  { valor: "acesso", rotulo: "Usuários e acesso" },
  { valor: "cobranca", rotulo: "Plano e cobrança" },
  { valor: "problema", rotulo: "Algo não está funcionando" },
] as const;
export type AssuntoSuporte = (typeof ASSUNTOS_SUPORTE)[number]["valor"];
export const ASSUNTO_SUPORTE_VALORES = ASSUNTOS_SUPORTE.map((a) => a.valor) as [AssuntoSuporte, ...AssuntoSuporte[]];
export const MENSAGEM_SUPORTE_MIN = 10;
export const MENSAGEM_SUPORTE_MAX = 3000;
