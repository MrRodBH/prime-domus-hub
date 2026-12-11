// Adhesion contract: one pure renderer used by the page preview and by the server
// that stores the accepted text, so both always show the same words (client-safe).
import { formatMonthlyPrice, type PublicPlan } from "@/lib/public-plans";
import { formatCep, formatCnpj, formatCpf, formatPhone } from "./documents";
import { planFeaturesWithoutAddress, siteAddressClause } from "@/lib/plan-site-address";
import type { AdhesionInput } from "./schema";

/** Bump on every wording change: accepted records keep the version they agreed to. */
export const CONTRACT_VERSION = "2026-12-11.1";

/** Owner-supplied identity and commitments of the contracted party. */
export const CONTRACTOR = {
  name: "RealOne Sistemas",
  document: null as string | null,
  product: "Real One",
  forum: "Belo Horizonte/MG",
  availability: "99%",
};

export type ContractParty = Omit<AdhesionInput, "accepted" | "planCode" | "contractVersion">;
export type ContractClause = { title: string; paragraphs: string[] };
export type Contract = { title: string; version: string; parties: string[]; clauses: ContractClause[] };

const blank = (value: string) => value.trim() || "____________";

function describeClient(party: ContractParty): string {
  const address = `${blank(party.street)}, ${blank(party.number)}${
    party.complement.trim() ? `, ${party.complement.trim()}` : ""
  }, ${blank(party.district)}, ${blank(party.city)}/${party.state}, CEP ${blank(formatCep(party.cep))}`;
  const contact = `e-mail ${blank(party.email)}, WhatsApp ${blank(formatPhone(party.whatsapp))}`;
  const creci = `CRECI nº ${blank(party.creci)} — ${party.creciUf}`;
  if (party.personType === "pf") {
    return `CONTRATANTE: ${blank(party.legalName)}, pessoa física, CPF ${blank(
      formatCpf(party.document),
    )}, ${creci}, com endereço em ${address}, ${contact}.`;
  }
  const trade = party.tradeName.trim() ? ` (nome fantasia ${party.tradeName.trim()})` : "";
  return `CONTRATANTE: ${blank(party.legalName)}${trade}, pessoa jurídica, CNPJ ${blank(
    formatCnpj(party.document),
  )}, ${creci}, com sede em ${address}, ${contact}, neste ato representada por ${blank(
    party.responsibleName,
  )}, CPF ${blank(formatCpf(party.responsibleCpf))}.`;
}

function describePlan(plan: PublicPlan): string {
  const limits = [
    plan.userLimit ? `até ${plan.userLimit} usuários` : null,
    plan.propertyLimit ? `até ${plan.propertyLimit} imóveis cadastrados` : null,
    plan.photoLimit ? `até ${plan.photoLimit} fotos por imóvel` : null,
    plan.videoPolicy,
  ].filter((item): item is string => Boolean(item));
  return limits.length > 0 ? limits.join("; ") : "limites informados na página de planos";
}

export function renderContract(party: ContractParty, plan: PublicPlan): Contract {
  const { name, document, product, forum, availability } = CONTRACTOR;
  const price = plan.monthlyPriceCents
    ? `${formatMonthlyPrice(plan.monthlyPriceCents)} por mês`
    : "o valor mensal informado na página de planos";
  const included = planFeaturesWithoutAddress(plan);
  const features = included.length > 0 ? included.join(", ") : "os recursos da plataforma";
  return {
    title: `Termo de Adesão e Contrato de Licença de Uso da Plataforma ${product}`,
    version: CONTRACT_VERSION,
    parties: [
      `CONTRATADA: ${name}${document ? `, CNPJ ${document}` : ""}, responsável pela plataforma ${product}.`,
      describeClient(party),
    ],
    clauses: [
      {
        title: "1. Objeto",
        paragraphs: [
          `1.1. A CONTRATADA concede à CONTRATANTE licença de uso da plataforma ${product}, oferecida como serviço pela internet, não exclusiva e intransferível, durante a vigência deste contrato.`,
          `1.2. Plano contratado: ${plan.name}, com ${describePlan(plan)}.`,
          `1.3. Recursos incluídos: ${features}.`,
          siteAddressClause(plan),
        ],
      },
      {
        title: "2. Preço e pagamento",
        paragraphs: [
          `2.1. A CONTRATANTE pagará ${price}, de forma antecipada e recorrente, pelo meio de pagamento escolhido na contratação.`,
          "2.2. O valor poderá ser reajustado a cada 12 meses pela variação do IPCA, com aviso prévio de 30 dias.",
          "2.3. O atraso superior a 10 dias autoriza a suspensão do acesso até a regularização; o atraso superior a 30 dias autoriza a rescisão do contrato.",
        ],
      },
      {
        title: "3. Obrigações da CONTRATADA",
        paragraphs: [
          "3.1. Disponibilizar os recursos e limites do plano contratado.",
          `3.2. Manter a plataforma disponível em ${availability} do tempo de cada mês, excluídas as manutenções programadas avisadas com antecedência, os casos fortuitos ou de força maior e as falhas de serviços de terceiros fora do seu controle.`,
          "3.3. Prestar suporte pelos canais de atendimento indicados na plataforma.",
          "3.4. Manter cópias de segurança e medidas técnicas e administrativas de proteção das informações.",
          "3.5. Guardar sigilo sobre os dados e as informações comerciais da CONTRATANTE.",
        ],
      },
      {
        title: "4. Obrigações da CONTRATANTE",
        paragraphs: [
          "4.1. Pagar as mensalidades nos vencimentos.",
          "4.2. Manter regular a inscrição no CRECI informada neste termo e comunicar qualquer alteração.",
          "4.3. Responder pela veracidade dos dados cadastrais e pelo conteúdo que publicar, inclusive imóveis, imagens, textos e campanhas, e pelos direitos de uso desse conteúdo.",
          "4.4. Usar a plataforma apenas para fins lícitos, dentro dos limites do plano e sem ceder, sublicenciar ou revender o acesso.",
          "4.5. Guardar as credenciais de acesso de seus usuários e responder pelos atos praticados com elas.",
          "4.6. Guardar sigilo sobre as informações técnicas e comerciais da CONTRATADA a que tiver acesso.",
        ],
      },
      {
        title: "5. Proteção de dados pessoais (LGPD)",
        paragraphs: [
          "5.1. Quanto aos dados de clientes, leads e equipe inseridos na plataforma, a CONTRATANTE é a controladora e a CONTRATADA atua como operadora, tratando-os apenas para executar este contrato, nos termos da Lei nº 13.709/2018.",
          "5.2. A CONTRATADA comunicará à CONTRATANTE, em prazo razoável, qualquer incidente de segurança que possa trazer risco ou dano relevante aos titulares.",
          "5.3. Cabe à CONTRATANTE possuir base legal para os dados que inserir e atender às solicitações dos titulares, com o apoio da CONTRATADA quando necessário.",
        ],
      },
      {
        title: "6. Confidencialidade",
        paragraphs: [
          "6.1. As partes manterão sigilo sobre as informações confidenciais uma da outra durante a vigência do contrato e por 5 anos após o seu término.",
        ],
      },
      {
        title: "7. Propriedade intelectual",
        paragraphs: [
          `7.1. A plataforma ${product}, seu código, marca e identidade pertencem à CONTRATADA. Os dados e conteúdos inseridos pela CONTRATANTE pertencem à CONTRATANTE.`,
        ],
      },
      {
        title: "8. Vigência e cancelamento",
        paragraphs: [
          "8.1. O contrato vigora por prazo indeterminado a partir do aceite, com renovação mensal automática e sem fidelidade.",
          "8.2. A CONTRATANTE pode cancelar a qualquer momento; o acesso permanece até o fim do período já pago, sem devolução proporcional.",
          "8.3. Encerrado o contrato, a CONTRATANTE poderá solicitar a exportação de seus dados em até 30 dias, após os quais poderão ser eliminados, ressalvadas as obrigações legais de guarda.",
        ],
      },
      {
        title: "9. Limitação de responsabilidade",
        paragraphs: [
          "9.1. A CONTRATADA não responde por negócios imobiliários, lucros cessantes ou danos indiretos da CONTRATANTE. Sua responsabilidade total fica limitada ao valor pago pela CONTRATANTE nos 12 meses anteriores ao fato.",
        ],
      },
      {
        title: "10. Aceite eletrônico",
        paragraphs: [
          "10.1. O aceite deste termo é feito de forma eletrônica, com registro de data, hora, endereço IP e versão do texto, e tem a mesma validade de um contrato assinado.",
        ],
      },
      {
        title: "11. Foro",
        paragraphs: [
          `11.1. Fica eleito o foro da comarca de ${forum} para resolver as questões deste contrato.`,
        ],
      },
    ],
  };
}

/** Plain text that is stored and hashed as the accepted wording. */
export function contractToText(contract: Contract): string {
  return [
    contract.title,
    `Versão ${contract.version}`,
    "",
    ...contract.parties,
    "",
    ...contract.clauses.flatMap((clause) => [clause.title, ...clause.paragraphs, ""]),
  ]
    .join("\n")
    .trim();
}
