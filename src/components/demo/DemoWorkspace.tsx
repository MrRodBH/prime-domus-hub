import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  CalendarDays,
  Award,
  BellRing,
  BarChart3,
  Bot,
  Building2,
  CheckCircle2,
  Clock3,
  CircleDollarSign,
  ExternalLink,
  FileText,
  Globe2,
  GitCompareArrows,
  Home,
  Inbox,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  Menu,
  MessageCircle,
  MousePointerClick,
  Network,
  RefreshCcw,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Target,
  TriangleAlert,
  TrendingUp,
  UserRound,
  Users,
  WandSparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import property1 from "@/assets/property-1.jpg";
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";
import {
  CRITERIOS_DECISAO_PORTFOLIO_SINTETICOS,
  CONTEXTO_DEMONSTRACAO,
  CENARIOS_PREVISAO,
  PALETA_GRAFICOS,
  PERIODOS_RELATORIO_COMERCIAL,
  RESPONSAVEIS_RELATORIO_COMERCIAL,
  alternarEtapaPlaybookComercialSintetico,
  avancarEtapaRolloutSintetico,
  avancarEtapaAdocaoPoliticaSintetica,
  aplicarDecisaoComercialSintetica,
  calcularMonitoramentoResultadosRolloutSintetico,
  calcularMonitoramentoConformidadePoliticaSintetica,
  calcularRevisaoCicloVidaPoliticaSintetica,
  calcularComparacaoPropostaAjustePoliticaSintetica,
  calcularProntidaoAtivacaoSucessoraPoliticaSintetica,
  calcularGovernancaAtivacaoSucessoraSintetica,
  calcularHistoricoDecisoesRolloutsSinteticos,
  calcularCatalogoAprendizadosSinteticos,
  calcularTrilhaPoliticasAprendizadoSinteticas,
  calcularAprendizadoCruzadoRolloutsSinteticos,
  calcularProgressoRolloutSintetico,
  calcularProgressoPlaybookSintetico,
  calcularComparativoPlaybooksSinteticos,
  calcularPortfolioExperimentosSinteticos,
  calcularResumoExperimentosPlaybooksSinteticos,
  calcularResumoPortfolioExperimentosSinteticos,
  calcularResumoRolloutsSinteticos,
  calcularResumoAdocoesPoliticasSinteticas,
  calcularResumoRevisoesCicloVidaPoliticasSinteticas,
  calcularResumoPropostasAjustePoliticasSinteticas,
  calcularResumoValidacoesSucessorasPoliticasSinteticas,
  calcularResumoAtivacoesControladasSucessorasSinteticas,
  calcularMonitoramentoTransicaoSucessoraSintetica,
  calcularEncerramentoTransicaoSintetica,
  decidirEncerramentoTransicaoSintetica,
  calcularResumoMonitoramentoRolloutsSinteticos,
  calcularResumoPlaybooksComerciaisSinteticos,
  calcularResumoResultadosPlaybooksSinteticos,
  calcularResumoDecisoesComerciaisSinteticas,
  calcularInsightsComerciaisSinteticos,
  calcularPrevisaoSintetica,
  calcularRelatorioComercialSintetico,
  campanhasSinteticas,
  etapasDoFunil,
  evolucaoComercial,
  integracoesSinteticas,
  leadsSinteticos,
  origemDosLeads,
  criarChaveDecisaoComercial,
  criarExperimentoComparativoPlaybookSintetico,
  registrarResultadoPlaybookComercialSintetico,
  registrarResultadoVersaoExperimentoSintetico,
  registrarDecisaoOwnerPortfolioSintetica,
  registrarDecisaoPoliticaAprendizadoSintetica,
  registrarAderenciaEtapaAdocaoPoliticaSintetica,
  decidirAdocaoPoliticaSintetica,
  decidirCicloVidaPoliticaSintetica,
  registrarRevisaoEficaciaPoliticaSintetica,
  sincronizarPropostaAjustePoliticaSintetica,
  decidirPropostaAjustePoliticaSintetica,
  sincronizarValidacaoSucessoraPoliticaSintetica,
  registrarCicloValidacaoSucessoraPoliticaSintetica,
  decidirValidacaoSucessoraPoliticaSintetica,
  sincronizarAtivacaoControladaPoliticaSucessoraSintetica,
  registrarCheckpointAtivacaoSucessoraSintetica,
  decidirAtivacaoControladaPoliticaSucessoraSintetica,
  registrarResultadoEtapaRolloutSintetico,
  pausarRolloutSintetico,
  reaplicarAprendizadoEmNovoPlaybookSintetico,
  retomarRolloutSintetico,
  reverterRolloutSintetico,
  removerExperimentoPorPlaybookMelhoriaSintetico,
  removerPlaybookMelhoriaContinuaPorOrigem,
  removerResultadoPlaybookComercialSintetico,
  removerRolloutPorExperimentoSintetico,
  sincronizarPlaybookComDecisaoSintetica,
  sincronizarRolloutComDecisaoOwnerSintetica,
  sincronizarAdocaoComPoliticaPromovidaSintetica,
  simularReaplicacaoAprendizadoEntreRolloutsSinteticos,
  type AcaoDecisaoComercial,
  type CenarioPrevisao,
  type ComparacaoPlaybookSintetico,
  type DecisoesComerciaisSinteticas,
  type DecisaoOwnerPortfolioSintetica,
  type DecisaoOwnerPoliticaAprendizadoSintetica,
  type DecisaoOwnerAdocaoPoliticaSintetica,
  type DecisaoOwnerCicloVidaPoliticaSintetica,
  type DecisaoOwnerPropostaAjustePoliticaSintetica,
  type DecisaoOwnerValidacaoSucessoraSintetica,
  type DecisaoOwnerAtivacaoSucessoraSintetica,
  type EstadoDecisaoComercial,
  type ExperimentoPlaybookSintetico,
  type ExperimentosPlaybooksSinteticos,
  type FaixaResultadoExperimentoSintetico,
  type FaixaResultadoEtapaRolloutSintetico,
  type FaixaAderenciaPoliticaSintetica,
  type FaixaEficaciaPoliticaSintetica,
  type FaixaCicloValidacaoSucessoraSintetica,
  type FaixaCheckpointAtivacaoSucessoraSintetica,
  type FiltroResponsavelRelatorio,
  type FaixaResultadoPlaybookSintetico,
  type PeriodoRelatorioComercial,
  type ItemPortfolioExperimentoSintetico,
  type PlaybookComercialSintetico,
  type PlaybookMelhoriaContinuaSintetico,
  type PlaybooksComerciaisSinteticos,
  type PlaybooksMelhoriaContinuaSinteticos,
  type RecomendacaoResponsavelSintetica,
  type ResultadoPlaybookComercialSintetico,
  type ResultadosPlaybooksComerciaisSinteticos,
  type RolloutExperimentoSintetico,
  type RolloutsExperimentosSinteticos,
  type RegistroDecisaoComercial,
  type RelatorioComercialSintetico,
  type ResumoInsightsComerciaisSinteticos,
  type ResumoPrevisaoSintetica,
  type VersaoExperimentoPlaybookSintetico,
} from "./demo-data";
import {
  AcompanharLeadSinteticoDialog,
  CapturarLeadSinteticoDialog,
  GerenciarTarefasSinteticasDialog,
  NovaCampanhaSinteticaDialog,
  NovaPaginaSinteticaDialog,
  NovoContatoSinteticoDialog,
  NovoImovelSinteticoDialog,
  PropostaEFechamentoSinteticoDialog,
  type AcompanhamentoSinteticoCriado,
  type CampanhaSinteticaCriada,
  type CaptacaoSinteticaCriada,
  type ContatoSinteticoCriado,
  type ImovelSinteticoCriado,
  type PaginaSinteticaCriada,
  type PropostaSinteticaAtualizada,
  type TarefaSintetica,
  type TarefaSinteticaAtualizada,
} from "./SyntheticWorkflowDialogs";
type ModuloId =
  | "visao-geral"
  | "funil"
  | "imoveis"
  | "leads"
  | "agenda"
  | "campanhas"
  | "analises"
  | "ia"
  | "sites"
  | "integracoes";

type RecomendacaoComercialSintetica = RecomendacaoResponsavelSintetica;
type RegistrarResultadoPlaybook = (
  playbook: PlaybookComercialSintetico,
  recomendacao: RecomendacaoComercialSintetica,
  faixa: FaixaResultadoPlaybookSintetico,
) => void;
type ReaplicarAprendizadoPlaybook = (comparacao: ComparacaoPlaybookSintetico) => void;
type CriarExperimentoPlaybook = (playbook: PlaybookMelhoriaContinuaSintetico) => void;
type RegistrarResultadoExperimentoPlaybook = (
  experimento: ExperimentoPlaybookSintetico,
  versaoId: VersaoExperimentoPlaybookSintetico["id"],
  faixa: FaixaResultadoExperimentoSintetico,
) => void;
type RegistrarDecisaoPortfolio = (
  experimento: ExperimentoPlaybookSintetico,
  decisao: DecisaoOwnerPortfolioSintetica,
) => void;
type ControlarRollout = (rollout: RolloutExperimentoSintetico) => void;
type RegistrarResultadoEtapaRollout = (
  rollout: RolloutExperimentoSintetico,
  etapaId: RolloutExperimentoSintetico["etapas"][number]["id"],
  faixa: FaixaResultadoEtapaRolloutSintetico,
) => void;
type SimularReaplicacaoAprendizadoRollout = (
  origem: RolloutExperimentoSintetico,
  destino: RolloutExperimentoSintetico,
) => void;
type RegistrarDecisaoPoliticaAprendizado = (
  rollout: RolloutExperimentoSintetico,
  decisao: DecisaoOwnerPoliticaAprendizadoSintetica,
) => void;
type AcaoGovernancaPoliticaSintetica =
  | DecisaoOwnerAdocaoPoliticaSintetica
  | "Avançar etapa"
  | { tipo: "Registrar revisão"; faixa: FaixaEficaciaPoliticaSintetica }
  | { tipo: "Decidir ciclo de vida"; decisao: DecisaoOwnerCicloVidaPoliticaSintetica }
  | { tipo: "Preparar proposta de ajuste" }
  | { tipo: "Decidir proposta de ajuste"; decisao: DecisaoOwnerPropostaAjustePoliticaSintetica }
  | { tipo: "Iniciar validação sucessora" }
  | { tipo: "Registrar ciclo sucessor"; faixa: FaixaCicloValidacaoSucessoraSintetica }
  | { tipo: "Decidir validação sucessora"; decisao: DecisaoOwnerValidacaoSucessoraSintetica }
  | { tipo: "Iniciar ativação controlada" }
  | { tipo: "Registrar checkpoint de ativação"; faixa: FaixaCheckpointAtivacaoSucessoraSintetica }
  | { tipo: "Decidir ativação controlada"; decisao: DecisaoOwnerAtivacaoSucessoraSintetica }
  | { tipo: "Encerrar transição"; decisao: "Concluir" | "Revisar" };
type ControlarAdocaoPolitica = (
  rollout: RolloutExperimentoSintetico,
  acao: AcaoGovernancaPoliticaSintetica,
) => void;
type RegistrarAderenciaPolitica = (
  rollout: RolloutExperimentoSintetico,
  etapaId: NonNullable<RolloutExperimentoSintetico["adocaoPolitica"]>["etapas"][number]["id"],
  faixa: FaixaAderenciaPoliticaSintetica,
) => void;

type ItemNavegacao = {
  id: ModuloId;
  rotulo: string;
  descricao: string;
  icone: LucideIcon;
};

const itensNavegacao: ItemNavegacao[] = [
  {
    id: "visao-geral",
    rotulo: "Visão geral",
    descricao: "Indicadores da operação",
    icone: LayoutDashboard,
  },
  { id: "funil", rotulo: "Funil de vendas", descricao: "Oportunidades por etapa", icone: Inbox },
  { id: "imoveis", rotulo: "Imóveis", descricao: "Catálogo e disponibilidade", icone: Building2 },
  { id: "leads", rotulo: "Leads", descricao: "Contatos e atendimento", icone: Users },
  {
    id: "agenda",
    rotulo: "Agenda da equipe",
    descricao: "Visitas, tarefas e carga",
    icone: CalendarDays,
  },
  { id: "campanhas", rotulo: "Campanhas", descricao: "Aquisição e conversão", icone: Target },
  { id: "analises", rotulo: "Análises", descricao: "Resultados e tendências", icone: BarChart3 },
  {
    id: "ia",
    rotulo: "Inteligência artificial",
    descricao: "Assistente e recomendações",
    icone: Sparkles,
  },
  { id: "sites", rotulo: "Sites e páginas", descricao: "Conteúdo e publicação", icone: Globe2 },
  { id: "integracoes", rotulo: "Integrações", descricao: "Canais e portais", icone: Network },
];

const propriedades = [
  {
    titulo: "Cobertura contemporânea",
    bairro: "Lourdes · Belo Horizonte",
    valor: "R$ 4.850.000",
    detalhes: "312 m² · 4 suítes · 5 vagas",
    imagem: property1,
    estado: "Disponível",
    valorNumerico: 4_850_000,
    ordemRecente: 0,
  },
  {
    titulo: "Apartamento com vista definitiva",
    bairro: "Vila da Serra · Nova Lima",
    valor: "R$ 3.290.000",
    detalhes: "248 m² · 4 quartos · 4 vagas",
    imagem: property2,
    estado: "Em negociação",
    valorNumerico: 3_290_000,
    ordemRecente: 1,
  },
  {
    titulo: "Residência autoral",
    bairro: "Belvedere · Belo Horizonte",
    valor: "R$ 6.780.000",
    detalhes: "480 m² · 5 suítes · 6 vagas",
    imagem: property3,
    estado: "Exclusividade",
    valorNumerico: 6_780_000,
    ordemRecente: 2,
  },
];

const paginaCatalogoDemonstracao = {
  titulo: "Catálogo principal de imóveis",
  caminho: "/imoveis",
};

const estiloTooltip = {
  background: "#ffffff",
  border: "1px solid rgba(18, 63, 71, 0.12)",
  borderRadius: "14px",
  boxShadow: "0 18px 50px -24px rgba(18, 63, 71, 0.35)",
  color: "#123f47",
};

type EventoAgendaSintetica = {
  id: string;
  tipo: "Visita" | "Tarefa";
  titulo: string;
  contatoNome: string;
  responsavel: string;
  data: string;
  dataExibicao: string;
  horario: string;
  estado: "Pendente" | "Concluída";
  prioridade?: TarefaSintetica["prioridade"];
};

type CargaEquipeSintetica = {
  responsavel: string;
  compromissos: number;
  classificacao: "Livre" | "Carga equilibrada" | "Atenção à carga";
};

function criarEventosAgendaSintetica(leads: ContatoSinteticoCriado[]): EventoAgendaSintetica[] {
  return leads.flatMap((lead) => [
    ...(lead.visitaAgendada
      ? [
          {
            id: `visita-${lead.nome}-${lead.visitaAgendada.data}-${lead.visitaAgendada.horario}`,
            tipo: "Visita" as const,
            titulo: `Visita · ${lead.imovelSelecionado}`,
            contatoNome: lead.nome,
            responsavel: lead.responsavel,
            data: lead.visitaAgendada.data,
            dataExibicao: lead.visitaAgendada.dataExibicao,
            horario: lead.visitaAgendada.horario,
            estado: "Pendente" as const,
          },
        ]
      : []),
    ...(lead.tarefas ?? []).map((tarefa) => ({
      id: tarefa.id,
      tipo: "Tarefa" as const,
      titulo: tarefa.titulo,
      contatoNome: lead.nome,
      responsavel: tarefa.responsavel,
      data: tarefa.prazo,
      dataExibicao: tarefa.prazoExibicao,
      horario: tarefa.horario,
      estado: tarefa.estado,
      prioridade: tarefa.prioridade,
    })),
  ]);
}

function identificarConflitosAgenda(eventos: EventoAgendaSintetica[]) {
  const grupos = new Map<string, EventoAgendaSintetica[]>();
  eventos
    .filter((evento) => evento.estado === "Pendente")
    .forEach((evento) => {
      const chave = `${evento.responsavel}|${evento.data}|${evento.horario}`;
      grupos.set(chave, [...(grupos.get(chave) ?? []), evento]);
    });
  const gruposComConflito = [...grupos.values()].filter((grupo) => grupo.length > 1);
  return {
    total: gruposComConflito.length,
    ids: new Set(gruposComConflito.flatMap((grupo) => grupo.map((evento) => evento.id))),
  };
}

function calcularCargaEquipeSintetica(eventos: EventoAgendaSintetica[]): CargaEquipeSintetica[] {
  const porResponsavel = new Map<string, number>();
  eventos
    .filter((evento) => evento.estado === "Pendente")
    .forEach((evento) =>
      porResponsavel.set(evento.responsavel, (porResponsavel.get(evento.responsavel) ?? 0) + 1),
    );
  return [...porResponsavel.entries()]
    .map(([responsavel, compromissos]) => ({
      responsavel,
      compromissos,
      classificacao:
        compromissos >= 3
          ? ("Atenção à carga" as const)
          : compromissos > 0
            ? ("Carga equilibrada" as const)
            : ("Livre" as const),
    }))
    .sort((a, b) => b.compromissos - a.compromissos || a.responsavel.localeCompare(b.responsavel));
}

function somarDias(data: string, quantidade: number) {
  const valor = new Date(`${data}T12:00:00`);
  valor.setDate(valor.getDate() + quantidade);
  return valor.toISOString().slice(0, 10);
}

function inicioDaSemana(data: string) {
  const valor = new Date(`${data}T12:00:00`);
  const deslocamento = valor.getDay() === 0 ? -6 : 1 - valor.getDay();
  return somarDias(data, deslocamento);
}

function exibirDataAgenda(data: string, formato: "curto" | "completo" = "completo") {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: formato === "completo" ? "short" : undefined,
    day: "2-digit",
    month: formato === "completo" ? "long" : "2-digit",
  }).format(new Date(`${data}T12:00:00`));
}

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

const formatadorPercentual = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 0,
});

function formatarValorCompacto(valor: number) {
  if (valor >= 1_000_000) {
    return `R$ ${new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(valor / 1_000_000)} mi`;
  }
  return formatadorMoeda.format(valor);
}

function confirmarAcaoSintetica(titulo: string, detalhe: string) {
  toast.success(titulo, {
    description: `${detalhe} Nenhum dado real foi alterado.`,
  });
}

export function DemoWorkspace() {
  const [moduloAtivo, setModuloAtivo] = useState<ModuloId>("visao-geral");
  const [menuAberto, setMenuAberto] = useState(false);
  const [imoveisCriados, setImoveisCriados] = useState<ImovelSinteticoCriado[]>([]);
  const [leadsCriados, setLeadsCriados] = useState<ContatoSinteticoCriado[]>([]);
  const [campanhasCriadas, setCampanhasCriadas] = useState<CampanhaSinteticaCriada[]>([]);
  const [paginasCriadas, setPaginasCriadas] = useState<PaginaSinteticaCriada[]>([]);
  const [cenarioPrevisao, setCenarioPrevisao] = useState<CenarioPrevisao>("Realista");
  const [periodoRelatorio, setPeriodoRelatorio] =
    useState<PeriodoRelatorioComercial>("Últimos 30 dias");
  const [responsavelRelatorio, setResponsavelRelatorio] =
    useState<FiltroResponsavelRelatorio>("Toda a equipe");
  const [decisoesComerciais, setDecisoesComerciais] = useState<DecisoesComerciaisSinteticas>({});
  const [playbooksComerciais, setPlaybooksComerciais] = useState<PlaybooksComerciaisSinteticos>({});
  const [resultadosPlaybooks, setResultadosPlaybooks] =
    useState<ResultadosPlaybooksComerciaisSinteticos>({});
  const [playbooksMelhoriaContinua, setPlaybooksMelhoriaContinua] =
    useState<PlaybooksMelhoriaContinuaSinteticos>({});
  const [experimentosPlaybooks, setExperimentosPlaybooks] =
    useState<ExperimentosPlaybooksSinteticos>({});
  const [rolloutsExperimentos, setRolloutsExperimentos] = useState<RolloutsExperimentosSinteticos>(
    {},
  );
  const modulo = useMemo(
    () => itensNavegacao.find((item) => item.id === moduloAtivo) ?? itensNavegacao[0],
    [moduloAtivo],
  );

  useEffect(() => {
    function sincronizarModuloComEndereco() {
      const id = window.location.hash.slice(1);
      if (itensNavegacao.some((item) => item.id === id)) {
        setModuloAtivo(id as ModuloId);
      }
    }

    sincronizarModuloComEndereco();
    window.addEventListener("hashchange", sincronizarModuloComEndereco);
    return () => window.removeEventListener("hashchange", sincronizarModuloComEndereco);
  }, []);

  function selecionarModulo(id: ModuloId) {
    setModuloAtivo(id);
    setMenuAberto(false);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}#${id}`,
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const imoveisDisponiveis = [
    ...imoveisCriados.map(({ titulo, bairro }) => ({ titulo, bairro })),
    ...propriedades.map(({ titulo, bairro }) => ({ titulo, bairro })),
  ];
  const paginasDisponiveis = [
    ...paginasCriadas.map(({ titulo, caminho }) => ({ titulo, caminho })),
    paginaCatalogoDemonstracao,
  ];
  const captacoesSinteticas = leadsCriados.filter((lead) => lead.captadoPorCampanha).length;
  const qualificacoesSinteticas = leadsCriados.filter(
    (lead) => lead.qualificacao === "Qualificado",
  ).length;
  const visitasAgendadasSinteticas = leadsCriados.filter((lead) => lead.visitaAgendada).length;
  const avancosFunilSinteticos = leadsCriados.reduce(
    (total, lead) =>
      total + lead.historicoAtendimento.filter((item) => item.tipo === "Avanço de etapa").length,
    0,
  );
  const propostasSinteticas = leadsCriados.filter((lead) => lead.proposta).length;
  const propostasEmNegociacaoSinteticas = leadsCriados.filter(
    (lead) => lead.proposta?.estado === "Em negociação",
  ).length;
  const negociosGanhosSinteticos = leadsCriados.filter(
    (lead) => lead.proposta?.estado === "Ganha",
  ).length;
  const negociosPerdidosSinteticos = leadsCriados.filter(
    (lead) => lead.proposta?.estado === "Perdida",
  ).length;
  const valorNegociosGanhosSinteticos = leadsCriados.reduce(
    (total, lead) => total + (lead.proposta?.estado === "Ganha" ? lead.proposta.valorNumerico : 0),
    0,
  );
  const hoje = new Date().toISOString().slice(0, 10);
  const tarefasSinteticas = leadsCriados.flatMap((lead) =>
    (lead.tarefas ?? []).map((tarefa) => ({
      ...tarefa,
      contatoNome: lead.nome,
      etapaContato: lead.etapa,
    })),
  );
  const tarefasPendentesSinteticas = tarefasSinteticas.filter(
    (tarefa) => tarefa.estado === "Pendente",
  );
  const tarefasConcluidasSinteticas = tarefasSinteticas.filter(
    (tarefa) => tarefa.estado === "Concluída",
  ).length;
  const tarefasAltaPrioridadeSinteticas = tarefasPendentesSinteticas.filter(
    (tarefa) => tarefa.prioridade === "Alta",
  ).length;
  const tarefasVencendoHojeSinteticas = tarefasPendentesSinteticas.filter(
    (tarefa) => tarefa.prazo === hoje,
  ).length;
  const ordemPrioridade: Record<TarefaSintetica["prioridade"], number> = {
    Alta: 0,
    Média: 1,
    Baixa: 2,
  };
  const alertasTarefasSinteticas = [...tarefasPendentesSinteticas]
    .sort(
      (a, b) =>
        ordemPrioridade[a.prioridade] - ordemPrioridade[b.prioridade] ||
        a.prazo.localeCompare(b.prazo),
    )
    .slice(0, 4);
  const eventosAgendaSintetica = criarEventosAgendaSintetica(leadsCriados);
  const conflitosAgendaSintetica = identificarConflitosAgenda(eventosAgendaSintetica);
  const cargaEquipeSintetica = calcularCargaEquipeSintetica(eventosAgendaSintetica);
  const compromissosAgendaSinteticos = eventosAgendaSintetica.filter(
    (evento) => evento.estado === "Pendente",
  ).length;
  const valoresImoveis = Object.fromEntries([
    ...propriedades.map((imovel) => [imovel.titulo, imovel.valorNumerico] as const),
    ...imoveisCriados.map((imovel) => [imovel.titulo, imovel.valorNumerico] as const),
  ]);
  const resumoPrevisaoSintetica = calcularPrevisaoSintetica({
    cenario: cenarioPrevisao,
    contatos: leadsCriados,
    valoresImoveis,
  });
  const relatorioComercialSintetico = calcularRelatorioComercialSintetico({
    periodo: periodoRelatorio,
    responsavel: responsavelRelatorio,
    resumoPrevisao: resumoPrevisaoSintetica,
    contatos: leadsCriados,
  });
  const insightsComerciaisSinteticos = calcularInsightsComerciaisSinteticos({
    relatorio: relatorioComercialSintetico,
  });

  function registrarDecisaoComercial(
    recomendacao: RecomendacaoComercialSintetica,
    estado: AcaoDecisaoComercial,
  ) {
    setDecisoesComerciais((atuais) =>
      aplicarDecisaoComercialSintetica({
        decisoes: atuais,
        periodo: periodoRelatorio,
        recomendacao,
        estado,
      }),
    );
    setPlaybooksComerciais((atuais) =>
      sincronizarPlaybookComDecisaoSintetica({
        playbooks: atuais,
        periodo: periodoRelatorio,
        recomendacao,
        estado,
      }),
    );
    if (estado !== "Aceita") {
      const playbookId = criarChaveDecisaoComercial(periodoRelatorio, recomendacao.responsavel);
      setResultadosPlaybooks((atuais) =>
        removerResultadoPlaybookComercialSintetico(atuais, playbookId),
      );
      setPlaybooksMelhoriaContinua((atuais) =>
        removerPlaybookMelhoriaContinuaPorOrigem(atuais, playbookId),
      );
      setExperimentosPlaybooks((atuais) =>
        removerExperimentoPorPlaybookMelhoriaSintetico(atuais, `melhoria:${playbookId}`),
      );
      setRolloutsExperimentos((atuais) =>
        removerRolloutPorExperimentoSintetico(atuais, `experimento:melhoria:${playbookId}`),
      );
    }
    const tituloPorEstado: Record<AcaoDecisaoComercial, string> = {
      Aceita: "Recomendação aceita na simulação",
      Adiada: "Recomendação adiada na simulação",
      Dispensada: "Recomendação dispensada na simulação",
    };
    confirmarAcaoSintetica(
      tituloPorEstado[estado],
      `${recomendacao.proximaAcao} para ${recomendacao.responsavel} não gerou nenhuma ação real.`,
    );
  }

  function alternarEtapaPlaybook(playbook: PlaybookComercialSintetico, etapaId: string) {
    const estavaConcluida = playbook.etapasConcluidas.includes(etapaId);
    setPlaybooksComerciais((atuais) =>
      alternarEtapaPlaybookComercialSintetico({
        playbooks: atuais,
        playbookId: playbook.id,
        etapaId,
      }),
    );
    if (estavaConcluida) {
      setResultadosPlaybooks((atuais) =>
        removerResultadoPlaybookComercialSintetico(atuais, playbook.id),
      );
      setPlaybooksMelhoriaContinua((atuais) =>
        removerPlaybookMelhoriaContinuaPorOrigem(atuais, playbook.id),
      );
      setExperimentosPlaybooks((atuais) =>
        removerExperimentoPorPlaybookMelhoriaSintetico(atuais, `melhoria:${playbook.id}`),
      );
      setRolloutsExperimentos((atuais) =>
        removerRolloutPorExperimentoSintetico(atuais, `experimento:melhoria:${playbook.id}`),
      );
    }
    confirmarAcaoSintetica(
      estavaConcluida ? "Etapa reaberta na simulação" : "Etapa concluída na simulação",
      `O progresso do playbook de ${playbook.responsavel} foi atualizado apenas nesta sessão.`,
    );
  }

  function registrarResultadoPlaybook(
    playbook: PlaybookComercialSintetico,
    recomendacao: RecomendacaoComercialSintetica,
    faixa: FaixaResultadoPlaybookSintetico,
  ) {
    setPlaybooksMelhoriaContinua((atuais) =>
      removerPlaybookMelhoriaContinuaPorOrigem(atuais, playbook.id),
    );
    setExperimentosPlaybooks((atuais) =>
      removerExperimentoPorPlaybookMelhoriaSintetico(atuais, `melhoria:${playbook.id}`),
    );
    setRolloutsExperimentos((atuais) =>
      removerRolloutPorExperimentoSintetico(atuais, `experimento:melhoria:${playbook.id}`),
    );
    setResultadosPlaybooks((atuais) =>
      registrarResultadoPlaybookComercialSintetico({
        resultados: atuais,
        playbook,
        recomendacao,
        faixa,
      }),
    );
    confirmarAcaoSintetica(
      "Resultado do playbook registrado",
      `O cenário ${faixa.toLocaleLowerCase("pt-BR")} de ${playbook.responsavel} alimentou apenas os indicadores desta sessão.`,
    );
  }

  function reaplicarAprendizadoPlaybook(comparacao: ComparacaoPlaybookSintetico) {
    setPlaybooksMelhoriaContinua((atuais) =>
      reaplicarAprendizadoEmNovoPlaybookSintetico({
        playbooks: atuais,
        comparacao,
      }),
    );
    confirmarAcaoSintetica(
      "Aprendizado reaplicado em novo playbook",
      `Um novo ciclo fictício foi preparado para ${comparacao.responsavel} somente nesta sessão.`,
    );
  }

  function criarExperimentoPlaybook(playbook: PlaybookMelhoriaContinuaSintetico) {
    setExperimentosPlaybooks((atuais) =>
      criarExperimentoComparativoPlaybookSintetico({ experimentos: atuais, playbook }),
    );
    confirmarAcaoSintetica(
      "Experimento comparativo criado",
      `As versões A e B do playbook de ${playbook.responsavel} foram preparadas somente nesta sessão.`,
    );
  }

  function registrarResultadoExperimentoPlaybook(
    experimento: ExperimentoPlaybookSintetico,
    versaoId: VersaoExperimentoPlaybookSintetico["id"],
    faixa: FaixaResultadoExperimentoSintetico,
  ) {
    const experimentoAtualizado = registrarResultadoVersaoExperimentoSintetico({
      experimentos: { [experimento.id]: experimento },
      experimentoId: experimento.id,
      versaoId,
      faixa,
    })[experimento.id];
    setExperimentosPlaybooks((atuais) =>
      registrarResultadoVersaoExperimentoSintetico({
        experimentos: atuais,
        experimentoId: experimento.id,
        versaoId,
        faixa,
      }),
    );
    setRolloutsExperimentos((atuais) =>
      sincronizarRolloutComDecisaoOwnerSintetica({
        rollouts: atuais,
        experimento: experimentoAtualizado,
      }),
    );
    confirmarAcaoSintetica(
      "Resultado da versão simulado",
      `${faixa} foi registrado no experimento de ${experimento.responsavel} apenas em memória.`,
    );
  }

  function registrarDecisaoPortfolio(
    experimento: ExperimentoPlaybookSintetico,
    decisao: DecisaoOwnerPortfolioSintetica,
  ) {
    const experimentoAtualizado = registrarDecisaoOwnerPortfolioSintetica({
      experimentos: { [experimento.id]: experimento },
      experimentoId: experimento.id,
      decisao,
    })[experimento.id];
    setExperimentosPlaybooks((atuais) =>
      registrarDecisaoOwnerPortfolioSintetica({
        experimentos: atuais,
        experimentoId: experimento.id,
        decisao,
      }),
    );
    setRolloutsExperimentos((atuais) =>
      sincronizarRolloutComDecisaoOwnerSintetica({
        rollouts: atuais,
        experimento: experimentoAtualizado,
      }),
    );
    confirmarAcaoSintetica(
      `Decisão do owner: ${decisao.toLocaleLowerCase("pt-BR")}`,
      `O experimento de ${experimento.responsavel} foi classificado somente nesta sessão, sem executar a decisão.`,
    );
  }

  function avancarRollout(rollout: RolloutExperimentoSintetico) {
    setRolloutsExperimentos((atuais) =>
      avancarEtapaRolloutSintetico({ rollouts: atuais, rolloutId: rollout.id }),
    );
    confirmarAcaoSintetica(
      "Etapa do rollout concluída",
      `O progresso de ${rollout.responsavel} avançou apenas na simulação desta sessão.`,
    );
  }

  function pausarRollout(rollout: RolloutExperimentoSintetico) {
    setRolloutsExperimentos((atuais) =>
      pausarRolloutSintetico({ rollouts: atuais, rolloutId: rollout.id }),
    );
    confirmarAcaoSintetica(
      "Rollout pausado preventivamente",
      `A expansão fictícia de ${rollout.responsavel} foi pausada apenas nesta sessão.`,
    );
  }

  function retomarRollout(rollout: RolloutExperimentoSintetico) {
    setRolloutsExperimentos((atuais) =>
      retomarRolloutSintetico({ rollouts: atuais, rolloutId: rollout.id }),
    );
    confirmarAcaoSintetica(
      "Rollout retomado",
      `A expansão fictícia de ${rollout.responsavel} voltou ao acompanhamento desta sessão.`,
    );
  }

  function reverterRollout(rollout: RolloutExperimentoSintetico) {
    setRolloutsExperimentos((atuais) =>
      reverterRolloutSintetico({ rollouts: atuais, rolloutId: rollout.id }),
    );
    confirmarAcaoSintetica(
      "Rollout revertido preventivamente",
      `O histórico fictício de ${rollout.responsavel} foi preservado sem produzir ação real.`,
    );
  }

  function registrarResultadoEtapaRollout(
    rollout: RolloutExperimentoSintetico,
    etapaId: RolloutExperimentoSintetico["etapas"][number]["id"],
    faixa: FaixaResultadoEtapaRolloutSintetico,
  ) {
    setRolloutsExperimentos((atuais) =>
      registrarResultadoEtapaRolloutSintetico({
        rollouts: atuais,
        rolloutId: rollout.id,
        etapaId,
        faixa,
      }),
    );
    confirmarAcaoSintetica(
      "Resultado fictício monitorado",
      `${faixa} foi registrado na etapa do rollout de ${rollout.responsavel} somente nesta sessão.`,
    );
  }

  function simularReaplicacaoAprendizadoRollout(
    origem: RolloutExperimentoSintetico,
    destino: RolloutExperimentoSintetico,
  ) {
    setRolloutsExperimentos((atuais) =>
      simularReaplicacaoAprendizadoEntreRolloutsSinteticos({
        rollouts: atuais,
        origemRolloutId: origem.id,
        destinoRolloutId: destino.id,
      }),
    );
    confirmarAcaoSintetica(
      "Aprendizado fictício reaplicado",
      `O padrão seguro de ${origem.responsavel} foi simulado no rollout de ${destino.responsavel} somente nesta sessão.`,
    );
  }

  function registrarDecisaoPoliticaAprendizado(
    rollout: RolloutExperimentoSintetico,
    decisao: DecisaoOwnerPoliticaAprendizadoSintetica,
  ) {
    setRolloutsExperimentos((atuais) =>
      sincronizarAdocaoComPoliticaPromovidaSintetica(
        registrarDecisaoPoliticaAprendizadoSintetica({
          rollouts: atuais,
          rolloutId: rollout.id,
          decisao,
        }),
      ),
    );
    confirmarAcaoSintetica(
      `Política fictícia: ${decisao.toLocaleLowerCase("pt-BR")}`,
      `A decisão sobre o aprendizado de ${rollout.responsavel} foi registrada somente nesta sessão.`,
    );
  }

  function controlarAdocaoPolitica(
    rollout: RolloutExperimentoSintetico,
    acao: AcaoGovernancaPoliticaSintetica,
  ) {
    setRolloutsExperimentos((atuais) => {
      if (typeof acao === "object" && acao.tipo === "Registrar revisão") {
        return registrarRevisaoEficaciaPoliticaSintetica({
          rollouts: atuais,
          rolloutId: rollout.id,
          faixa: acao.faixa,
        });
      }
      if (typeof acao === "object" && acao.tipo === "Decidir ciclo de vida") {
        return decidirCicloVidaPoliticaSintetica({
          rollouts: atuais,
          rolloutId: rollout.id,
          decisao: acao.decisao,
        });
      }
      if (typeof acao === "object" && acao.tipo === "Preparar proposta de ajuste") {
        return sincronizarPropostaAjustePoliticaSintetica(atuais, rollout.id);
      }
      if (typeof acao === "object" && acao.tipo === "Decidir proposta de ajuste") {
        return decidirPropostaAjustePoliticaSintetica({
          rollouts: atuais,
          rolloutId: rollout.id,
          decisao: acao.decisao,
        });
      }
      if (typeof acao === "object" && acao.tipo === "Iniciar validação sucessora") {
        return sincronizarValidacaoSucessoraPoliticaSintetica(atuais, rollout.id);
      }
      if (typeof acao === "object" && acao.tipo === "Registrar ciclo sucessor") {
        return registrarCicloValidacaoSucessoraPoliticaSintetica({
          rollouts: atuais,
          rolloutId: rollout.id,
          faixa: acao.faixa,
        });
      }
      if (typeof acao === "object" && acao.tipo === "Decidir validação sucessora") {
        return decidirValidacaoSucessoraPoliticaSintetica({
          rollouts: atuais,
          rolloutId: rollout.id,
          decisao: acao.decisao,
        });
      }
      if (typeof acao === "object" && acao.tipo === "Iniciar ativação controlada") {
        return sincronizarAtivacaoControladaPoliticaSucessoraSintetica(atuais, rollout.id);
      }
      if (typeof acao === "object" && acao.tipo === "Registrar checkpoint de ativação") {
        return registrarCheckpointAtivacaoSucessoraSintetica({
          rollouts: atuais,
          rolloutId: rollout.id,
          faixa: acao.faixa,
        });
      }
      if (typeof acao === "object" && acao.tipo === "Decidir ativação controlada") {
        return decidirAtivacaoControladaPoliticaSucessoraSintetica({
          rollouts: atuais,
          rolloutId: rollout.id,
          decisao: acao.decisao,
        });
      }
      if (typeof acao === "object" && acao.tipo === "Encerrar transição") {
        return decidirEncerramentoTransicaoSintetica({ rollouts: atuais, rolloutId: rollout.id, decisao: acao.decisao });
      }
      return acao === "Avançar etapa"
        ? avancarEtapaAdocaoPoliticaSintetica({ rollouts: atuais, rolloutId: rollout.id })
        : decidirAdocaoPoliticaSintetica({
            rollouts: atuais,
            rolloutId: rollout.id,
            decisao: acao,
          });
    });
    const descricao =
      typeof acao === "object"
        ? acao.tipo === "Registrar revisão"
          ? acao.faixa
          : acao.tipo === "Preparar proposta de ajuste"
            ? "Proposta de ajuste preparada"
            : acao.tipo === "Iniciar validação sucessora"
              ? "Validação sucessora iniciada"
              : acao.tipo === "Registrar ciclo sucessor"
                ? acao.faixa
                : acao.tipo === "Iniciar ativação controlada"
                  ? "Ativação controlada iniciada"
                  : acao.tipo === "Registrar checkpoint de ativação"
                    ? acao.faixa
                    : acao.decisao
        : acao;
    confirmarAcaoSintetica(
      "Governança de política atualizada",
      `${descricao} foi registrado para ${rollout.responsavel} somente nesta sessão.`,
    );
  }

  function registrarAderenciaPolitica(
    rollout: RolloutExperimentoSintetico,
    etapaId: NonNullable<RolloutExperimentoSintetico["adocaoPolitica"]>["etapas"][number]["id"],
    faixa: FaixaAderenciaPoliticaSintetica,
  ) {
    setRolloutsExperimentos((atuais) =>
      registrarAderenciaEtapaAdocaoPoliticaSintetica({
        rollouts: atuais,
        rolloutId: rollout.id,
        etapaId,
        faixa,
      }),
    );
    confirmarAcaoSintetica(
      "Aderência fictícia registrada",
      `${faixa} foi registrado na adoção de ${rollout.responsavel} somente nesta sessão.`,
    );
  }

  function encaminharContatoAoFunil(contato: ContatoSinteticoCriado) {
    setLeadsCriados((atuais) =>
      atuais.map((item) =>
        item === contato ? { ...item, etapa: "Novos contatos", encaminhadoAoFunil: true } : item,
      ),
    );
    confirmarAcaoSintetica(
      "Contato encaminhado ao funil",
      `${contato.nome} entrou na etapa Novos contatos somente nesta sessão.`,
    );
    selecionarModulo("funil");
  }

  function captarLeadDaCampanha({ contato, campanha }: CaptacaoSinteticaCriada) {
    setLeadsCriados((atuais) => [contato, ...atuais]);
    setCampanhasCriadas((atuais) =>
      atuais.map((item) => {
        if (item !== campanha) return item;
        const totalLeads = item.leads + 1;
        const conversao = new Intl.NumberFormat("pt-BR", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        }).format(totalLeads * 1.2);
        return {
          ...item,
          leads: totalLeads,
          custo: formatadorMoeda.format(item.investimentoNumerico / totalLeads),
          conversao: `${conversao}%`,
        };
      }),
    );
    confirmarAcaoSintetica(
      "Lead captado e enviado ao funil",
      `${contato.nome} veio de ${campanha.nome} e entrou em Novos contatos nesta sessão.`,
    );
    selecionarModulo("funil");
  }

  function salvarAcompanhamento({
    contato,
    qualificacao,
    etapaDestino,
    registroAtendimento,
    visitaAgendada,
  }: AcompanhamentoSinteticoCriado) {
    const etapaAnterior = contato.etapa === "Novo contato" ? "Novos contatos" : contato.etapa;
    const mudouEtapa = etapaDestino !== etapaAnterior;
    const qualificouAgora =
      contato.qualificacao !== "Qualificado" && qualificacao === "Qualificado";
    const agendouAgora =
      Boolean(visitaAgendada) &&
      `${contato.visitaAgendada?.data}-${contato.visitaAgendada?.horario}` !==
        `${visitaAgendada?.data}-${visitaAgendada?.horario}`;

    setLeadsCriados((atuais) =>
      atuais.map((item) => {
        if (item !== contato) return item;
        const novosEventos = [
          {
            titulo: "Atendimento registrado",
            detalhe: registroAtendimento,
            momento: "Agora",
            tipo: "Atendimento" as const,
          },
          ...(qualificouAgora
            ? [
                {
                  titulo: "Lead qualificado",
                  detalhe: "Interesse e disponibilidade confirmados pela equipe.",
                  momento: "Agora",
                  tipo: "Atendimento" as const,
                },
              ]
            : []),
          ...(mudouEtapa
            ? [
                {
                  titulo: "Avanço de etapa",
                  detalhe: `${etapaAnterior} → ${etapaDestino}`,
                  momento: "Agora",
                  tipo: "Avanço de etapa" as const,
                },
              ]
            : []),
          ...(agendouAgora && visitaAgendada
            ? [
                {
                  titulo: "Visita agendada",
                  detalhe: `${visitaAgendada.dataExibicao} às ${visitaAgendada.horario} · ${contato.imovelSelecionado}`,
                  momento: "Agora",
                  tipo: "Visita" as const,
                },
              ]
            : []),
        ];
        return {
          ...item,
          qualificacao,
          etapa: etapaDestino,
          visitaAgendada,
          historicoAtendimento: [...item.historicoAtendimento, ...novosEventos],
        };
      }),
    );
    confirmarAcaoSintetica(
      mudouEtapa ? "Atendimento salvo e etapa avançada" : "Atendimento salvo no histórico",
      `${contato.nome} permanece somente na sessão de demonstração.`,
    );
  }

  function salvarPropostaSintetica({
    contato,
    proposta,
    etapaDestino,
    novosEventos,
  }: PropostaSinteticaAtualizada) {
    setLeadsCriados((atuais) =>
      atuais.map((item) =>
        item === contato
          ? {
              ...item,
              proposta,
              etapa: etapaDestino,
              historicoAtendimento: [...item.historicoAtendimento, ...novosEventos],
            }
          : item,
      ),
    );
    const titulo =
      proposta.estado === "Ganha"
        ? "Negócio fictício concluído como ganho"
        : proposta.estado === "Perdida"
          ? "Negócio fictício concluído como perdido"
          : contato.proposta
            ? "Negociação registrada"
            : "Proposta fictícia criada";
    confirmarAcaoSintetica(titulo, `${contato.nome} permanece somente na sessão de demonstração.`);
  }

  function salvarTarefaSintetica({
    contato,
    tarefa,
    acao,
    novosEventos,
  }: TarefaSinteticaAtualizada) {
    setLeadsCriados((atuais) =>
      atuais.map((item) => {
        if (item !== contato) return item;
        const tarefasAtuais = item.tarefas ?? [];
        const tarefas =
          acao === "Criar"
            ? [...tarefasAtuais, tarefa]
            : tarefasAtuais.map((existente) => (existente.id === tarefa.id ? tarefa : existente));
        return {
          ...item,
          responsavel: acao === "Criar" ? tarefa.responsavel : item.responsavel,
          tarefas,
          historicoAtendimento: [...item.historicoAtendimento, ...novosEventos],
        };
      }),
    );
    confirmarAcaoSintetica(
      acao === "Criar" ? "Tarefa fictícia distribuída" : "Tarefa fictícia concluída",
      `${tarefa.titulo} permanece somente na sessão de demonstração.`,
    );
  }

  return (
    <div className="min-h-dvh bg-[#f6f4ef] text-[#123f47]">
      <a
        href="#conteudo-demonstracao"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
      >
        Ir para o conteúdo principal
      </a>

      <div className="flex min-h-dvh">
        <aside className="sticky top-0 hidden h-dvh w-[272px] shrink-0 flex-col border-r border-[#123f47]/10 bg-[#113b42] text-white lg:flex">
          <Navegacao selecionarModulo={selecionarModulo} moduloAtivo={moduloAtivo} />
        </aside>

        {menuAberto ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Fechar menu"
              className="absolute inset-0 bg-[#09282d]/60 backdrop-blur-sm"
              onClick={() => setMenuAberto(false)}
            />
            <aside className="relative flex h-full w-[min(88vw,320px)] flex-col bg-[#113b42] text-white shadow-2xl">
              <button
                type="button"
                onClick={() => setMenuAberto(false)}
                className="absolute right-3 top-3 rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white"
                aria-label="Fechar navegação"
              >
                <X className="size-5" />
              </button>
              <Navegacao selecionarModulo={selecionarModulo} moduloAtivo={moduloAtivo} />
            </aside>
          </div>
        ) : null}

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-[#123f47]/10 bg-[#fbfaf7]/90 px-4 backdrop-blur-xl sm:px-6">
            <button
              type="button"
              onClick={() => setMenuAberto(true)}
              className="rounded-xl border border-[#123f47]/10 bg-white p-2.5 lg:hidden"
              aria-label="Abrir navegação"
            >
              <Menu className="size-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{modulo.rotulo}</p>
              <p className="hidden truncate text-xs text-[#587076] sm:block">{modulo.descricao}</p>
            </div>
            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <Badge
                variant="outline"
                className="hidden border-[#123f47]/15 bg-white text-[#123f47] hover:bg-white xl:inline-flex"
              >
                Empresa demonstrativa: {CONTEXTO_DEMONSTRACAO.tenant.nome}
              </Badge>
              <Badge className="hidden border-emerald-600/20 bg-emerald-50 text-emerald-800 hover:bg-emerald-50 md:inline-flex">
                <span className="mr-1.5 size-1.5 rounded-full bg-emerald-500" /> Dados de
                demonstração
              </Badge>
              <Button
                size="sm"
                className="rounded-xl bg-[#c2410c] text-white hover:bg-[#a8380a]"
                asChild
              >
                <Link to="/planos">Escolher plano</Link>
              </Button>
              <button
                type="button"
                onClick={() =>
                  confirmarAcaoSintetica(
                    "Conta de demonstração",
                    "Esta é uma representação visual do acesso da equipe.",
                  )
                }
                className="flex size-10 items-center justify-center rounded-full bg-[#123f47] text-sm font-semibold text-white"
                aria-label="Conta de demonstração da equipe"
              >
                EQ
              </button>
            </div>
          </header>

          <main
            id="conteudo-demonstracao"
            className="mx-auto w-full max-w-[1560px] p-4 sm:p-6 lg:p-8"
            tabIndex={-1}
          >
            <AvisoDemonstracao />
            {moduloAtivo === "visao-geral" ? (
              <VisaoGeral
                captacoesSinteticas={captacoesSinteticas}
                qualificacoesSinteticas={qualificacoesSinteticas}
                visitasAgendadasSinteticas={visitasAgendadasSinteticas}
                avancosFunilSinteticos={avancosFunilSinteticos}
                propostasSinteticas={propostasSinteticas}
                propostasEmNegociacaoSinteticas={propostasEmNegociacaoSinteticas}
                negociosGanhosSinteticos={negociosGanhosSinteticos}
                negociosPerdidosSinteticos={negociosPerdidosSinteticos}
                valorNegociosGanhosSinteticos={valorNegociosGanhosSinteticos}
                tarefasPendentesSinteticas={tarefasPendentesSinteticas.length}
                tarefasAltaPrioridadeSinteticas={tarefasAltaPrioridadeSinteticas}
                tarefasVencendoHojeSinteticas={tarefasVencendoHojeSinteticas}
                tarefasConcluidasSinteticas={tarefasConcluidasSinteticas}
                alertasTarefasSinteticas={alertasTarefasSinteticas}
                compromissosAgendaSinteticos={compromissosAgendaSinteticos}
                conflitosAgendaSinteticos={conflitosAgendaSintetica.total}
                cargaEquipeSintetica={cargaEquipeSintetica}
                resumoPrevisaoSintetica={resumoPrevisaoSintetica}
                onSelecionarCenario={setCenarioPrevisao}
                relatorioComercialSintetico={relatorioComercialSintetico}
                periodoRelatorio={periodoRelatorio}
                responsavelRelatorio={responsavelRelatorio}
                onSelecionarPeriodoRelatorio={setPeriodoRelatorio}
                onSelecionarResponsavelRelatorio={setResponsavelRelatorio}
                insightsComerciaisSinteticos={insightsComerciaisSinteticos}
                decisoesComerciais={decisoesComerciais}
                onRegistrarDecisao={registrarDecisaoComercial}
                playbooksComerciais={playbooksComerciais}
                onAlternarEtapaPlaybook={alternarEtapaPlaybook}
                resultadosPlaybooks={resultadosPlaybooks}
                onRegistrarResultadoPlaybook={registrarResultadoPlaybook}
                playbooksMelhoriaContinua={playbooksMelhoriaContinua}
                onReaplicarAprendizado={reaplicarAprendizadoPlaybook}
                experimentosPlaybooks={experimentosPlaybooks}
                onCriarExperimento={criarExperimentoPlaybook}
                onRegistrarResultadoExperimento={registrarResultadoExperimentoPlaybook}
                onRegistrarDecisaoPortfolio={registrarDecisaoPortfolio}
                rolloutsExperimentos={rolloutsExperimentos}
                onAvancarRollout={avancarRollout}
                onPausarRollout={pausarRollout}
                onRetomarRollout={retomarRollout}
                onReverterRollout={reverterRollout}
                onRegistrarResultadoEtapaRollout={registrarResultadoEtapaRollout}
                onSimularReaplicacaoAprendizadoRollout={simularReaplicacaoAprendizadoRollout}
                onRegistrarDecisaoPoliticaAprendizado={registrarDecisaoPoliticaAprendizado}
                onControlarAdocaoPolitica={controlarAdocaoPolitica}
                onRegistrarAderenciaPolitica={registrarAderenciaPolitica}
              />
            ) : null}
            {moduloAtivo === "funil" ? (
              <FunilDeVendas
                leadsCriados={leadsCriados}
                onAdicionarLead={() => selecionarModulo("leads")}
                onAcompanharLead={salvarAcompanhamento}
                onSalvarProposta={salvarPropostaSintetica}
                onSalvarTarefa={salvarTarefaSintetica}
                resumoPrevisaoSintetica={resumoPrevisaoSintetica}
                onSelecionarCenario={setCenarioPrevisao}
              />
            ) : null}
            {moduloAtivo === "imoveis" ? (
              <Imoveis
                imoveisCriados={imoveisCriados}
                onCriarImovel={(imovel) => setImoveisCriados((atuais) => [imovel, ...atuais])}
              />
            ) : null}
            {moduloAtivo === "leads" ? (
              <Leads
                leadsCriados={leadsCriados}
                imoveisDisponiveis={imoveisDisponiveis}
                onCriarContato={(contato) => setLeadsCriados((atuais) => [contato, ...atuais])}
                onEncaminharAoFunil={encaminharContatoAoFunil}
                onAcompanharLead={salvarAcompanhamento}
                onSalvarProposta={salvarPropostaSintetica}
                onSalvarTarefa={salvarTarefaSintetica}
              />
            ) : null}
            {moduloAtivo === "agenda" ? <AgendaDaEquipe leadsCriados={leadsCriados} /> : null}
            {moduloAtivo === "campanhas" ? (
              <Campanhas
                campanhasCriadas={campanhasCriadas}
                paginasDisponiveis={paginasDisponiveis}
                imoveisDisponiveis={imoveisDisponiveis}
                onCriarCampanha={(campanha) =>
                  setCampanhasCriadas((atuais) => [campanha, ...atuais])
                }
                onCaptarLead={captarLeadDaCampanha}
              />
            ) : null}
            {moduloAtivo === "analises" ? (
              <Analises
                relatorio={relatorioComercialSintetico}
                periodo={periodoRelatorio}
                responsavel={responsavelRelatorio}
                onSelecionarPeriodo={setPeriodoRelatorio}
                onSelecionarResponsavel={setResponsavelRelatorio}
                insights={insightsComerciaisSinteticos}
                decisoesComerciais={decisoesComerciais}
                onRegistrarDecisao={registrarDecisaoComercial}
                playbooksComerciais={playbooksComerciais}
                onAlternarEtapaPlaybook={alternarEtapaPlaybook}
                resultadosPlaybooks={resultadosPlaybooks}
                onRegistrarResultadoPlaybook={registrarResultadoPlaybook}
                playbooksMelhoriaContinua={playbooksMelhoriaContinua}
                onReaplicarAprendizado={reaplicarAprendizadoPlaybook}
                experimentosPlaybooks={experimentosPlaybooks}
                onCriarExperimento={criarExperimentoPlaybook}
                onRegistrarResultadoExperimento={registrarResultadoExperimentoPlaybook}
                onRegistrarDecisaoPortfolio={registrarDecisaoPortfolio}
                rolloutsExperimentos={rolloutsExperimentos}
                onAvancarRollout={avancarRollout}
                onPausarRollout={pausarRollout}
                onRetomarRollout={retomarRollout}
                onReverterRollout={reverterRollout}
                onRegistrarResultadoEtapaRollout={registrarResultadoEtapaRollout}
                onSimularReaplicacaoAprendizadoRollout={simularReaplicacaoAprendizadoRollout}
                onRegistrarDecisaoPoliticaAprendizado={registrarDecisaoPoliticaAprendizado}
                onControlarAdocaoPolitica={controlarAdocaoPolitica}
                onRegistrarAderenciaPolitica={registrarAderenciaPolitica}
              />
            ) : null}
            {moduloAtivo === "ia" ? (
              <InteligenciaArtificial
                insights={insightsComerciaisSinteticos}
                periodo={periodoRelatorio}
                responsavel={responsavelRelatorio}
                onSelecionarPeriodo={setPeriodoRelatorio}
                onSelecionarResponsavel={setResponsavelRelatorio}
                decisoesComerciais={decisoesComerciais}
                onRegistrarDecisao={registrarDecisaoComercial}
                playbooksComerciais={playbooksComerciais}
                onAlternarEtapaPlaybook={alternarEtapaPlaybook}
                resultadosPlaybooks={resultadosPlaybooks}
                onRegistrarResultadoPlaybook={registrarResultadoPlaybook}
                playbooksMelhoriaContinua={playbooksMelhoriaContinua}
                onReaplicarAprendizado={reaplicarAprendizadoPlaybook}
                experimentosPlaybooks={experimentosPlaybooks}
                onCriarExperimento={criarExperimentoPlaybook}
                onRegistrarResultadoExperimento={registrarResultadoExperimentoPlaybook}
                onRegistrarDecisaoPortfolio={registrarDecisaoPortfolio}
                rolloutsExperimentos={rolloutsExperimentos}
                onAvancarRollout={avancarRollout}
                onPausarRollout={pausarRollout}
                onRetomarRollout={retomarRollout}
                onReverterRollout={reverterRollout}
                onRegistrarResultadoEtapaRollout={registrarResultadoEtapaRollout}
                onSimularReaplicacaoAprendizadoRollout={simularReaplicacaoAprendizadoRollout}
                onRegistrarDecisaoPoliticaAprendizado={registrarDecisaoPoliticaAprendizado}
                onControlarAdocaoPolitica={controlarAdocaoPolitica}
                onRegistrarAderenciaPolitica={registrarAderenciaPolitica}
              />
            ) : null}
            {moduloAtivo === "sites" ? (
              <SitesEPaginas
                paginasCriadas={paginasCriadas}
                campanhasCriadas={campanhasCriadas}
                onCriarPagina={(pagina) => setPaginasCriadas((atuais) => [pagina, ...atuais])}
              />
            ) : null}
            {moduloAtivo === "integracoes" ? <Integracoes /> : null}
          </main>
        </div>
      </div>
    </div>
  );
}

function Navegacao({
  selecionarModulo,
  moduloAtivo,
}: {
  selecionarModulo: (id: ModuloId) => void;
  moduloAtivo: ModuloId;
}) {
  return (
    <>
      <div className="flex h-20 items-center gap-3 border-b border-white/10 px-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#d6a84b] text-sm font-black tracking-tight text-[#123f47]">
          R1
        </span>
        <div className="min-w-0">
          <p className="text-lg font-bold tracking-[0.16em] text-white">REAL ONE</p>
          <p className="truncate text-[10px] text-white/70">Plataforma SaaS imobiliária</p>
        </div>
      </div>
      <div className="px-4 pb-3 pt-4">
        <p className="px-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9dd7d2]">
          Empresa demonstrativa
        </p>
        <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-white/7 p-3">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-[#123f47]"
          >
            IH
          </span>
          <span className="min-w-0">
            <strong className="block truncate text-xs text-white">
              {CONTEXTO_DEMONSTRACAO.tenant.nome}
            </strong>
            <span className="block truncate text-[10px] text-white/70">
              {CONTEXTO_DEMONSTRACAO.tenant.dominio}
            </span>
          </span>
        </div>
      </div>
      <nav
        className="flex-1 space-y-1 overflow-y-auto px-3 pb-5"
        aria-label="Módulos da demonstração"
      >
        {itensNavegacao.map((item) => {
          const Icone = item.icone;
          const ativo = item.id === moduloAtivo;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selecionarModulo(item.id)}
              aria-current={ativo ? "page" : undefined}
              className={cn(
                "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition",
                ativo
                  ? "bg-white text-[#123f47] shadow-lg shadow-black/10"
                  : "text-white/70 hover:bg-white/8 hover:text-white",
              )}
            >
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-lg",
                  ativo ? "bg-[#e6f4f1] text-[#123f47]" : "bg-white/8 text-[#9dd7d2]",
                )}
              >
                <Icone className="size-[18px]" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{item.rotulo}</span>
                <span
                  className={cn(
                    "block truncate text-[11px]",
                    ativo ? "text-[#587076]" : "text-white/70",
                  )}
                >
                  {item.descricao}
                </span>
              </span>
            </button>
          );
        })}
      </nav>
      <div className="space-y-3 border-t border-white/10 p-4">
        <Link
          to="/planos"
          className="flex items-center justify-center gap-2 rounded-xl bg-[#c2410c] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#a8380a]"
        >
          Escolher plano <ArrowRight className="size-4" />
        </Link>
        <Link
          to="/auth"
          className="flex items-center gap-3 rounded-xl bg-white/7 p-3 text-sm text-white/80 transition hover:bg-white/12 hover:text-white"
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-[#d6a84b] text-[#123f47]">
            <UserRound className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <strong className="block truncate">Já sou cliente</strong>
            <span className="block truncate text-[11px] text-white/70">Entrar na plataforma</span>
          </span>
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </>
  );
}

function AvisoDemonstracao() {
  return (
    <section className="mb-5 overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-50 to-white">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
          <Lightbulb className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-amber-950">
            Demonstração com dados inteiramente fictícios
          </p>
          <p className="mt-0.5 text-xs leading-5 text-amber-900/70">
            Navegue pelo menu e teste à vontade: nada do que você fizer aqui é salvo. Gostou?
            Escolha o plano da sua imobiliária.
          </p>
        </div>
        <Button
          size="sm"
          className="w-fit rounded-xl bg-[#c2410c] text-white hover:bg-[#a8380a]"
          asChild
        >
          <Link to="/planos">
            Escolher plano <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
      <div
        className="grid border-t border-amber-400/20 bg-white/65 sm:grid-cols-2"
        aria-label="Separação entre a plataforma e a empresa demonstrativa"
      >
        <div className="flex items-center gap-3 px-4 py-3 sm:border-r sm:border-amber-400/20">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#123f47] text-white">
            <Globe2 className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#587076]">
              Plataforma SaaS
            </p>
            <p className="truncate text-sm font-semibold">
              {CONTEXTO_DEMONSTRACAO.plataforma.nome}
            </p>
            <p className="truncate text-[11px] text-[#587076]">
              {CONTEXTO_DEMONSTRACAO.plataforma.dominio}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 border-t border-amber-400/20 px-4 py-3 sm:border-t-0">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#d6a84b] text-[#123f47]">
            <Building2 className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#587076]">
              Empresa demonstrativa
            </p>
            <p className="truncate text-sm font-semibold">{CONTEXTO_DEMONSTRACAO.tenant.nome}</p>
            <p className="truncate text-[11px] text-[#587076]">
              {CONTEXTO_DEMONSTRACAO.tenant.dominio}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function CabecalhoPagina({
  titulo,
  descricao,
  acao,
}: {
  titulo: string;
  descricao: string;
  acao?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#b17a20]">
          Real One · empresa {CONTEXTO_DEMONSTRACAO.tenant.nome}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{titulo}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#587076]">{descricao}</p>
      </div>
      {acao}
    </div>
  );
}

function VisaoGeral({
  captacoesSinteticas,
  qualificacoesSinteticas,
  visitasAgendadasSinteticas,
  avancosFunilSinteticos,
  propostasSinteticas,
  propostasEmNegociacaoSinteticas,
  negociosGanhosSinteticos,
  negociosPerdidosSinteticos,
  valorNegociosGanhosSinteticos,
  tarefasPendentesSinteticas,
  tarefasAltaPrioridadeSinteticas,
  tarefasVencendoHojeSinteticas,
  tarefasConcluidasSinteticas,
  alertasTarefasSinteticas,
  compromissosAgendaSinteticos,
  conflitosAgendaSinteticos,
  cargaEquipeSintetica,
  resumoPrevisaoSintetica,
  onSelecionarCenario,
  relatorioComercialSintetico,
  periodoRelatorio,
  responsavelRelatorio,
  onSelecionarPeriodoRelatorio,
  onSelecionarResponsavelRelatorio,
  insightsComerciaisSinteticos,
  decisoesComerciais,
  onRegistrarDecisao,
  playbooksComerciais,
  onAlternarEtapaPlaybook,
  resultadosPlaybooks,
  onRegistrarResultadoPlaybook,
  playbooksMelhoriaContinua,
  onReaplicarAprendizado,
  experimentosPlaybooks,
  onCriarExperimento,
  onRegistrarResultadoExperimento,
  onRegistrarDecisaoPortfolio,
  rolloutsExperimentos,
  onAvancarRollout,
  onPausarRollout,
  onRetomarRollout,
  onReverterRollout,
  onRegistrarResultadoEtapaRollout,
  onSimularReaplicacaoAprendizadoRollout,
  onRegistrarDecisaoPoliticaAprendizado,
  onControlarAdocaoPolitica,
  onRegistrarAderenciaPolitica,
}: {
  captacoesSinteticas: number;
  qualificacoesSinteticas: number;
  visitasAgendadasSinteticas: number;
  avancosFunilSinteticos: number;
  propostasSinteticas: number;
  propostasEmNegociacaoSinteticas: number;
  negociosGanhosSinteticos: number;
  negociosPerdidosSinteticos: number;
  valorNegociosGanhosSinteticos: number;
  tarefasPendentesSinteticas: number;
  tarefasAltaPrioridadeSinteticas: number;
  tarefasVencendoHojeSinteticas: number;
  tarefasConcluidasSinteticas: number;
  alertasTarefasSinteticas: Array<TarefaSintetica & { contatoNome: string; etapaContato: string }>;
  compromissosAgendaSinteticos: number;
  conflitosAgendaSinteticos: number;
  cargaEquipeSintetica: CargaEquipeSintetica[];
  resumoPrevisaoSintetica: ResumoPrevisaoSintetica;
  onSelecionarCenario: (cenario: CenarioPrevisao) => void;
  relatorioComercialSintetico: RelatorioComercialSintetico;
  periodoRelatorio: PeriodoRelatorioComercial;
  responsavelRelatorio: FiltroResponsavelRelatorio;
  onSelecionarPeriodoRelatorio: (periodo: PeriodoRelatorioComercial) => void;
  onSelecionarResponsavelRelatorio: (responsavel: FiltroResponsavelRelatorio) => void;
  insightsComerciaisSinteticos: ResumoInsightsComerciaisSinteticos;
  decisoesComerciais: DecisoesComerciaisSinteticas;
  onRegistrarDecisao: (
    recomendacao: RecomendacaoComercialSintetica,
    estado: AcaoDecisaoComercial,
  ) => void;
  playbooksComerciais: PlaybooksComerciaisSinteticos;
  onAlternarEtapaPlaybook: (playbook: PlaybookComercialSintetico, etapaId: string) => void;
  resultadosPlaybooks: ResultadosPlaybooksComerciaisSinteticos;
  onRegistrarResultadoPlaybook: RegistrarResultadoPlaybook;
  playbooksMelhoriaContinua: PlaybooksMelhoriaContinuaSinteticos;
  onReaplicarAprendizado: ReaplicarAprendizadoPlaybook;
  experimentosPlaybooks: ExperimentosPlaybooksSinteticos;
  onCriarExperimento: CriarExperimentoPlaybook;
  onRegistrarResultadoExperimento: RegistrarResultadoExperimentoPlaybook;
  onRegistrarDecisaoPortfolio: RegistrarDecisaoPortfolio;
  rolloutsExperimentos: RolloutsExperimentosSinteticos;
  onAvancarRollout: ControlarRollout;
  onPausarRollout: ControlarRollout;
  onRetomarRollout: ControlarRollout;
  onReverterRollout: ControlarRollout;
  onRegistrarResultadoEtapaRollout: RegistrarResultadoEtapaRollout;
  onSimularReaplicacaoAprendizadoRollout: SimularReaplicacaoAprendizadoRollout;
  onRegistrarDecisaoPoliticaAprendizado: RegistrarDecisaoPoliticaAprendizado;
  onControlarAdocaoPolitica: ControlarAdocaoPolitica;
  onRegistrarAderenciaPolitica: RegistrarAderenciaPolitica;
}) {
  const acompanhamentosSinteticos =
    qualificacoesSinteticas + visitasAgendadasSinteticas + avancosFunilSinteticos;
  const resultadosComerciaisSinteticos =
    propostasSinteticas +
    propostasEmNegociacaoSinteticas +
    negociosGanhosSinteticos +
    negociosPerdidosSinteticos;
  const valorGeralVendas = `R$ ${new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format((38_700_000 + valorNegociosGanhosSinteticos) / 1_000_000)} mi`;

  return (
    <>
      <CabecalhoPagina
        titulo="Bom trabalho, equipe comercial"
        descricao="Acompanhe a operação comercial, identifique oportunidades e priorize as próximas ações da equipe."
        acao={
          <Button
            className="rounded-xl bg-[#123f47] hover:bg-[#0b3036]"
            onClick={() =>
              confirmarAcaoSintetica(
                "Análise sintética gerada",
                "As recomendações foram atualizadas somente nesta demonstração.",
              )
            }
          >
            <Sparkles className="mr-2 size-4" />
            Gerar análise com IA
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CartaoMetrica
          rotulo="Leads no período"
          valor={String(421 + captacoesSinteticas)}
          variacao={
            captacoesSinteticas > 0
              ? `${captacoesSinteticas} ${captacoesSinteticas === 1 ? "captação adicionada" : "captações adicionadas"} nesta sessão`
              : "18,2% acima do período anterior"
          }
          icone={Users}
          tom="violeta"
        />
        <CartaoMetrica
          rotulo="Visitas agendadas"
          valor={String(173 + visitasAgendadasSinteticas)}
          variacao={
            visitasAgendadasSinteticas > 0
              ? `${visitasAgendadasSinteticas} ${visitasAgendadasSinteticas === 1 ? "nova visita fictícia" : "novas visitas fictícias"} nesta sessão`
              : "24 visitas nesta semana"
          }
          icone={Home}
          tom="coral"
        />
        <CartaoMetrica
          rotulo="Taxa de conversão"
          valor="8,4%"
          variacao="1,6 ponto percentual de alta"
          icone={TrendingUp}
          tom="esmeralda"
        />
        <CartaoMetrica
          rotulo="Valor geral de vendas"
          valor={valorGeralVendas}
          variacao={
            negociosGanhosSinteticos > 0
              ? `${negociosGanhosSinteticos} fechamento fictício nesta sessão`
              : "R$ 4,9 mi em negócios fechados"
          }
          icone={CircleDollarSign}
          tom="dourado"
        />
      </div>

      <PainelPrevisaoDashboard
        resumo={resumoPrevisaoSintetica}
        onSelecionarCenario={onSelecionarCenario}
      />

      <ResumoRelatorioDashboard
        relatorio={relatorioComercialSintetico}
        periodo={periodoRelatorio}
        responsavel={responsavelRelatorio}
        onSelecionarPeriodo={onSelecionarPeriodoRelatorio}
        onSelecionarResponsavel={onSelecionarResponsavelRelatorio}
        insights={insightsComerciaisSinteticos}
        decisoesComerciais={decisoesComerciais}
        onRegistrarDecisao={onRegistrarDecisao}
        playbooksComerciais={playbooksComerciais}
        onAlternarEtapaPlaybook={onAlternarEtapaPlaybook}
        resultadosPlaybooks={resultadosPlaybooks}
        onRegistrarResultadoPlaybook={onRegistrarResultadoPlaybook}
        playbooksMelhoriaContinua={playbooksMelhoriaContinua}
        onReaplicarAprendizado={onReaplicarAprendizado}
        experimentosPlaybooks={experimentosPlaybooks}
        onCriarExperimento={onCriarExperimento}
        onRegistrarResultadoExperimento={onRegistrarResultadoExperimento}
        onRegistrarDecisaoPortfolio={onRegistrarDecisaoPortfolio}
      />

      <CentralGovernancaRolloutsSinteticos
        modo="resumo"
        rollouts={rolloutsExperimentos}
        onAvancar={onAvancarRollout}
        onPausar={onPausarRollout}
        onRetomar={onRetomarRollout}
        onReverter={onReverterRollout}
        onRegistrarResultado={onRegistrarResultadoEtapaRollout}
        onSimularReaplicacao={onSimularReaplicacaoAprendizadoRollout}
        onRegistrarDecisaoPolitica={onRegistrarDecisaoPoliticaAprendizado}
        onControlarAdocao={onControlarAdocaoPolitica}
        onRegistrarAderencia={onRegistrarAderenciaPolitica}
      />

      {captacoesSinteticas > 0 ? (
        <div
          className="mt-4 flex flex-col gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-950 sm:flex-row sm:items-center sm:justify-between"
          aria-live="polite"
        >
          <span className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="size-4 text-emerald-700" />
            Indicadores atualizados pela jornada sintética
          </span>
          <span className="text-xs text-emerald-800">
            {captacoesSinteticas} {captacoesSinteticas === 1 ? "lead captado" : "leads captados"} e
            enviado ao funil nesta sessão
          </span>
        </div>
      ) : null}

      {acompanhamentosSinteticos > 0 ? (
        <section
          className="mt-4 grid gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 sm:grid-cols-3"
          aria-label="Indicadores do acompanhamento nesta sessão"
          aria-live="polite"
        >
          <IndicadorDaSessao rotulo="Leads qualificados" valor={qualificacoesSinteticas} />
          <IndicadorDaSessao rotulo="Visitas agendadas" valor={visitasAgendadasSinteticas} />
          <IndicadorDaSessao rotulo="Avanços no funil" valor={avancosFunilSinteticos} />
        </section>
      ) : null}

      {resultadosComerciaisSinteticos > 0 ? (
        <section
          className="mt-4 grid gap-3 rounded-2xl border border-violet-200 bg-violet-50 p-4 sm:grid-cols-2 xl:grid-cols-4"
          aria-label="Indicadores da proposta e fechamento nesta sessão"
          aria-live="polite"
        >
          <IndicadorDaSessao rotulo="Propostas criadas" valor={propostasSinteticas} />
          <IndicadorDaSessao rotulo="Em negociação" valor={propostasEmNegociacaoSinteticas} />
          <IndicadorDaSessao rotulo="Negócios ganhos" valor={negociosGanhosSinteticos} />
          <IndicadorDaSessao rotulo="Negócios perdidos" valor={negociosPerdidosSinteticos} />
        </section>
      ) : null}

      {tarefasPendentesSinteticas + tarefasConcluidasSinteticas > 0 ? (
        <section
          className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4"
          aria-label="Tarefas e alertas da equipe nesta sessão"
          aria-live="polite"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-center gap-2 font-semibold text-amber-950">
              <BellRing className="size-4 text-amber-700" /> Central de tarefas da equipe
            </span>
            <span className="text-xs text-amber-800">
              Apenas simulação local; nenhuma pessoa receberá notificação.
            </span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <IndicadorDaSessao rotulo="Tarefas pendentes" valor={tarefasPendentesSinteticas} />
            <IndicadorDaSessao rotulo="Alta prioridade" valor={tarefasAltaPrioridadeSinteticas} />
            <IndicadorDaSessao rotulo="Vencem hoje" valor={tarefasVencendoHojeSinteticas} />
            <IndicadorDaSessao rotulo="Tarefas concluídas" valor={tarefasConcluidasSinteticas} />
          </div>
          <div className="mt-4 rounded-xl border border-amber-200 bg-white/80 p-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#123f47]">
              <ListChecks className="size-4 text-amber-700" /> Alertas ativos
            </p>
            {alertasTarefasSinteticas.length > 0 ? (
              <ul className="mt-3 grid gap-2 md:grid-cols-2">
                {alertasTarefasSinteticas.map((tarefa) => (
                  <li
                    key={tarefa.id}
                    className="rounded-xl border border-[#123f47]/10 bg-white px-3 py-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong className="text-xs text-[#123f47]">{tarefa.titulo}</strong>
                      <Badge
                        className={cn(
                          "text-[10px]",
                          tarefa.prioridade === "Alta"
                            ? "bg-rose-100 text-rose-800 hover:bg-rose-100"
                            : tarefa.prioridade === "Média"
                              ? "bg-amber-100 text-amber-800 hover:bg-amber-100"
                              : "bg-sky-100 text-sky-800 hover:bg-sky-100",
                        )}
                      >
                        Prioridade {tarefa.prioridade.toLocaleLowerCase("pt-BR")}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-[#587076]">
                      {tarefa.contatoNome} · {tarefa.responsavel} · prazo {tarefa.prazoExibicao}
                    </p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-amber-800">
                      {tarefa.prazo === new Date().toISOString().slice(0, 10)
                        ? "Vence hoje"
                        : tarefa.etapaContato}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-emerald-800">Nenhum alerta pendente nesta sessão.</p>
            )}
          </div>
        </section>
      ) : null}

      {compromissosAgendaSinteticos > 0 ? (
        <section
          className="mt-4 rounded-2xl border border-cyan-200 bg-cyan-50 p-4"
          aria-label="Carga da equipe nesta sessão"
          aria-live="polite"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-center gap-2 font-semibold text-cyan-950">
              <CalendarDays className="size-4 text-cyan-700" /> Carga da agenda da equipe
            </span>
            <span className="text-xs text-cyan-800">
              Visitas e tarefas pendentes criadas apenas nesta sessão.
            </span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <IndicadorDaSessao
              rotulo="Compromissos na agenda"
              valor={compromissosAgendaSinteticos}
            />
            <IndicadorDaSessao rotulo="Conflitos de horário" valor={conflitosAgendaSinteticos} />
            <IndicadorDaSessao rotulo="Responsáveis ativos" valor={cargaEquipeSintetica.length} />
            <IndicadorDaSessao
              rotulo="Maior carga individual"
              valor={cargaEquipeSintetica[0]?.compromissos ?? 0}
            />
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {cargaEquipeSintetica.map((carga, indice) => (
              <div
                key={carga.responsavel}
                className="rounded-xl border border-cyan-200 bg-white/85 p-3"
              >
                <div className="flex items-center justify-between gap-3 text-xs">
                  <strong className="text-[#123f47]">{carga.responsavel}</strong>
                  <span className="font-semibold text-cyan-800">
                    {carga.compromissos} {carga.compromissos === 1 ? "compromisso" : "compromissos"}
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-cyan-100">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      ["bg-violet-500", "bg-orange-500", "bg-emerald-500", "bg-sky-500"][
                        indice % 4
                      ],
                    )}
                    style={{ width: `${Math.min(100, carga.compromissos * 25)}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-[#587076]">{carga.classificacao}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-5 grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.65fr)]">
        <Card className="min-w-0 rounded-2xl border-[#123f47]/10 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle className="text-lg">Evolução comercial</CardTitle>
                <p className="mt-1 text-xs text-[#587076]">
                  Volume semanal por etapa do atendimento
                </p>
              </div>
              <Badge variant="outline">Últimos 35 dias</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div
              className="h-[310px] w-full"
              role="img"
              aria-label="Gráfico da evolução semanal de leads, visitas, propostas e vendas"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={evolucaoComercial}
                  margin={{ top: 18, right: 8, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="preenchimento-leads" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={PALETA_GRAFICOS.violeta} stopOpacity={0.28} />
                      <stop offset="95%" stopColor={PALETA_GRAFICOS.violeta} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#123f4715" strokeDasharray="4 6" />
                  <XAxis
                    dataKey="periodo"
                    tick={{ fontSize: 11 }}
                    stroke="#6b7e82"
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    stroke="#6b7e82"
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip contentStyle={estiloTooltip} />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 14 }} />
                  <Area
                    type="monotone"
                    dataKey="leads"
                    name="Leads"
                    stroke={PALETA_GRAFICOS.violeta}
                    fill="url(#preenchimento-leads)"
                    strokeWidth={3}
                  />
                  <Area
                    type="monotone"
                    dataKey="visitas"
                    name="Visitas"
                    stroke={PALETA_GRAFICOS.azulCeu}
                    fill="transparent"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="propostas"
                    name="Propostas"
                    stroke={PALETA_GRAFICOS.dourado}
                    fill="transparent"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="vendas"
                    name="Vendas"
                    stroke={PALETA_GRAFICOS.esmeralda}
                    fill="transparent"
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card className="min-w-0 rounded-2xl border-[#123f47]/10 shadow-sm">
          <CardHeader className="pb-0">
            <CardTitle className="text-lg">Origem dos leads</CardTitle>
            <p className="mt-1 text-xs text-[#587076]">Participação por canal de aquisição</p>
          </CardHeader>
          <CardContent>
            <div
              className="h-[215px]"
              role="img"
              aria-label="Gráfico de rosca com a origem dos leads"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={origemDosLeads}
                    dataKey="valor"
                    nameKey="nome"
                    innerRadius={58}
                    outerRadius={84}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {origemDosLeads.map((item) => (
                      <Cell key={item.nome} fill={item.cor} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={estiloTooltip}
                    formatter={(valor) => [`${valor}%`, "Participação"]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="grid gap-2">
              {origemDosLeads.map((item) => (
                <li
                  key={item.nome}
                  className="flex items-center justify-between rounded-lg bg-[#f6f4ef] px-3 py-2 text-xs"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.cor }}
                    />
                    <span className="truncate">{item.nome}</span>
                  </span>
                  <strong>{item.valor}%</strong>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="mt-5">
        <Card className="rounded-2xl border-violet-200 bg-gradient-to-br from-violet-50 to-white">
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white">
                <Sparkles className="size-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-violet-700">
                  Insight da inteligência artificial
                </p>
                <h2 className="mt-2 text-xl font-semibold text-violet-950">
                  Priorize os leads de Vila da Serra nas próximas 24 horas
                </h2>
                <p className="mt-2 text-sm leading-6 text-violet-950/65">
                  A procura aumentou 31% e três contatos quentes ainda não receberam uma proposta
                  personalizada. O potencial estimado é de R$ 8,2 milhões.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4 border-violet-300 bg-white text-violet-800 hover:bg-violet-100"
                  onClick={() =>
                    confirmarAcaoSintetica(
                      "Contatos recomendados",
                      "Três contatos fictícios foram priorizados para avaliação visual.",
                    )
                  }
                >
                  Ver contatos recomendados <ArrowRight className="ml-2 size-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function IndicadorDaSessao({ rotulo, valor }: { rotulo: string; valor: number }) {
  return (
    <div className="rounded-xl border border-sky-200 bg-white px-4 py-3">
      <p className="text-xs font-medium text-sky-800">{rotulo}</p>
      <p className="mt-1 text-2xl font-bold text-[#123f47]">{valor}</p>
      <p className="mt-1 text-[10px] uppercase tracking-wider text-[#587076]">Nesta sessão</p>
    </div>
  );
}

function CartaoMetrica({
  rotulo,
  valor,
  variacao,
  icone: Icone,
  tom,
}: {
  rotulo: string;
  valor: string;
  variacao: string;
  icone: LucideIcon;
  tom: "violeta" | "coral" | "esmeralda" | "dourado";
}) {
  const tons = {
    violeta: "bg-violet-100 text-violet-700",
    coral: "bg-orange-100 text-orange-700",
    esmeralda: "bg-emerald-100 text-emerald-700",
    dourado: "bg-amber-100 text-amber-800",
  };
  return (
    <Card className="rounded-2xl border-[#123f47]/10 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#587076]">{rotulo}</p>
            <p className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{valor}</p>
          </div>
          <span className={cn("flex size-10 items-center justify-center rounded-xl", tons[tom])}>
            <Icone className="size-5" />
          </span>
        </div>
        <p className="mt-4 flex items-center gap-1.5 text-[11px] text-[#587076]">
          <TrendingUp className="size-3.5 text-emerald-600" />
          {variacao}
        </p>
      </CardContent>
    </Card>
  );
}

function SeletorCenarioPrevisao({
  cenario,
  onSelecionar,
}: {
  cenario: CenarioPrevisao;
  onSelecionar: (cenario: CenarioPrevisao) => void;
}) {
  return (
    <div
      role="group"
      className="inline-flex w-full rounded-xl border border-[#123f47]/10 bg-white p-1 sm:w-auto"
      aria-label="Escolher cenário de previsão"
    >
      {(Object.keys(CENARIOS_PREVISAO) as CenarioPrevisao[]).map((opcao) => (
        <button
          key={opcao}
          type="button"
          aria-pressed={cenario === opcao}
          onClick={() => onSelecionar(opcao)}
          className={cn(
            "min-w-0 flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition sm:flex-none",
            cenario === opcao
              ? "bg-[#123f47] text-white shadow-sm"
              : "text-[#587076] hover:bg-[#e6f4f1] hover:text-[#123f47]",
          )}
        >
          {opcao}
        </button>
      ))}
    </div>
  );
}

function PainelPrevisaoDashboard({
  resumo,
  onSelecionarCenario,
}: {
  resumo: ResumoPrevisaoSintetica;
  onSelecionarCenario: (cenario: CenarioPrevisao) => void;
}) {
  const dadosGrafico = resumo.etapas;

  return (
    <section
      className="mt-5 overflow-hidden rounded-2xl border border-[#123f47]/10 bg-white shadow-sm"
      aria-labelledby="titulo-previsao-receita"
    >
      <div className="border-b border-[#123f47]/10 bg-gradient-to-r from-violet-50 via-white to-emerald-50 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-700">
              Planejamento comercial fictício
            </p>
            <h2 id="titulo-previsao-receita" className="mt-1 text-xl font-semibold">
              Previsão de receita do funil
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-[#587076]">
              Compare hipóteses sem alterar clientes ou negociações reais. O cenário escolhido é
              compartilhado com o Funil durante esta sessão.
            </p>
          </div>
          <SeletorCenarioPrevisao cenario={resumo.cenario} onSelecionar={onSelecionarCenario} />
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <ResumoPrevisao
            rotulo={`Previsão ${resumo.cenario.toLocaleLowerCase("pt-BR")}`}
            valor={formatarValorCompacto(resumo.totalPrevisto)}
            detalhe={resumo.descricaoCenario}
            tom="violeta"
          />
          <ResumoPrevisao
            rotulo="Potencial no funil"
            valor={formatarValorCompacto(resumo.totalPotencial)}
            detalhe="Soma de todas as oportunidades"
            tom="dourado"
          />
          <ResumoPrevisao
            rotulo="Cobertura da meta"
            valor={`${formatadorPercentual.format(resumo.coberturaMeta)}%`}
            detalhe={`Meta fictícia de ${formatarValorCompacto(resumo.metaTotal)}`}
            tom="esmeralda"
          />
        </div>
      </div>

      <div className="grid min-w-0 gap-6 p-5 sm:p-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <div className="min-w-0">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold">Receita prevista por etapa</h3>
              <p className="mt-1 text-xs text-[#587076]">
                Valor em cada etapa × probabilidade ajustada pelo cenário.
              </p>
            </div>
            <span className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-violet-700 sm:mt-0">
              Valores exclusivamente sintéticos
            </span>
          </div>
          <div
            className="mt-4 h-[310px] w-full"
            role="img"
            aria-label={`Gráfico da previsão de receita por etapa no cenário ${resumo.cenario}`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dadosGrafico}
                layout="vertical"
                margin={{ top: 8, right: 8, left: 8, bottom: 0 }}
              >
                <CartesianGrid horizontal={false} stroke="#123f4715" strokeDasharray="4 6" />
                <XAxis
                  type="number"
                  tickFormatter={(valor) => `${Math.round(Number(valor) / 1_000_000)} mi`}
                  tick={{ fontSize: 10 }}
                  stroke="#6b7e82"
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="nome"
                  tick={{ fontSize: 10 }}
                  stroke="#6b7e82"
                  tickLine={false}
                  axisLine={false}
                  width={108}
                />
                <Tooltip
                  contentStyle={estiloTooltip}
                  formatter={(valor) => [formatarValorCompacto(Number(valor)), "Receita prevista"]}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }} />
                <Bar
                  dataKey="valorPrevisto"
                  name="Receita prevista"
                  radius={[2, 8, 8, 2]}
                  maxBarSize={30}
                >
                  {dadosGrafico.map((etapa) => (
                    <Cell key={etapa.nome} fill={etapa.cor} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Metas fictícias por responsável</h3>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Projeção individual no cenário {resumo.cenario.toLocaleLowerCase("pt-BR")}.
          </p>
          <div className="mt-4 space-y-3">
            {resumo.metasResponsaveis.map((meta) => (
              <div key={meta.responsavel} className="rounded-xl bg-[#f6f4ef] p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold">{meta.responsavel}</p>
                    <p className="mt-1 text-[10px] text-[#587076]">
                      Realizado {formatarValorCompacto(meta.realizado)} · Meta{" "}
                      {formatarValorCompacto(meta.meta)}
                    </p>
                  </div>
                  <div className="text-right">
                    <strong className="block text-xs">
                      {formatarValorCompacto(meta.previsao)}
                    </strong>
                    <span className="text-[10px] text-[#587076]">
                      {formatadorPercentual.format(meta.atingimentoPrevisto)}% previsto
                    </span>
                  </div>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, meta.atingimentoPrevisto)}%`,
                      backgroundColor: meta.cor,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function FiltrosRelatorioComercial({
  periodo,
  responsavel,
  onSelecionarPeriodo,
  onSelecionarResponsavel,
  contexto,
}: {
  periodo: PeriodoRelatorioComercial;
  responsavel: FiltroResponsavelRelatorio;
  onSelecionarPeriodo: (periodo: PeriodoRelatorioComercial) => void;
  onSelecionarResponsavel: (responsavel: FiltroResponsavelRelatorio) => void;
  contexto: "dashboard" | "analises" | "ia";
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <label
          htmlFor={`periodo-relatorio-${contexto}`}
          className="mb-1.5 block text-xs font-semibold text-[#123f47]"
        >
          Período do relatório
        </label>
        <select
          id={`periodo-relatorio-${contexto}`}
          value={periodo}
          onChange={(evento) =>
            onSelecionarPeriodo(evento.target.value as PeriodoRelatorioComercial)
          }
          className="h-10 w-full rounded-xl border border-[#123f47]/15 bg-white px-3 text-sm text-[#123f47] outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
        >
          {PERIODOS_RELATORIO_COMERCIAL.map((opcao) => (
            <option key={opcao} value={opcao}>
              {opcao}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label
          htmlFor={`responsavel-relatorio-${contexto}`}
          className="mb-1.5 block text-xs font-semibold text-[#123f47]"
        >
          Responsável comercial
        </label>
        <select
          id={`responsavel-relatorio-${contexto}`}
          value={responsavel}
          onChange={(evento) =>
            onSelecionarResponsavel(evento.target.value as FiltroResponsavelRelatorio)
          }
          className="h-10 w-full rounded-xl border border-[#123f47]/15 bg-white px-3 text-sm text-[#123f47] outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
        >
          {RESPONSAVEIS_RELATORIO_COMERCIAL.map((opcao) => (
            <option key={opcao} value={opcao}>
              {opcao}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function ResumoRelatorioDashboard({
  relatorio,
  insights,
  decisoesComerciais,
  onRegistrarDecisao,
  playbooksComerciais,
  onAlternarEtapaPlaybook,
  resultadosPlaybooks,
  onRegistrarResultadoPlaybook,
  playbooksMelhoriaContinua,
  onReaplicarAprendizado,
  experimentosPlaybooks,
  onCriarExperimento,
  onRegistrarResultadoExperimento,
  onRegistrarDecisaoPortfolio,
  periodo,
  responsavel,
  onSelecionarPeriodo,
  onSelecionarResponsavel,
}: {
  relatorio: RelatorioComercialSintetico;
  insights: ResumoInsightsComerciaisSinteticos;
  decisoesComerciais: DecisoesComerciaisSinteticas;
  onRegistrarDecisao: (
    recomendacao: RecomendacaoComercialSintetica,
    estado: AcaoDecisaoComercial,
  ) => void;
  playbooksComerciais: PlaybooksComerciaisSinteticos;
  onAlternarEtapaPlaybook: (playbook: PlaybookComercialSintetico, etapaId: string) => void;
  resultadosPlaybooks: ResultadosPlaybooksComerciaisSinteticos;
  onRegistrarResultadoPlaybook: RegistrarResultadoPlaybook;
  playbooksMelhoriaContinua: PlaybooksMelhoriaContinuaSinteticos;
  onReaplicarAprendizado: ReaplicarAprendizadoPlaybook;
  experimentosPlaybooks: ExperimentosPlaybooksSinteticos;
  onCriarExperimento: CriarExperimentoPlaybook;
  onRegistrarResultadoExperimento: RegistrarResultadoExperimentoPlaybook;
  onRegistrarDecisaoPortfolio: RegistrarDecisaoPortfolio;
  periodo: PeriodoRelatorioComercial;
  responsavel: FiltroResponsavelRelatorio;
  onSelecionarPeriodo: (periodo: PeriodoRelatorioComercial) => void;
  onSelecionarResponsavel: (responsavel: FiltroResponsavelRelatorio) => void;
}) {
  return (
    <section
      className="mt-5 overflow-hidden rounded-2xl border border-[#123f47]/10 bg-white shadow-sm"
      aria-labelledby="titulo-resumo-comercial"
    >
      <div className="grid gap-5 border-b border-[#123f47]/10 bg-gradient-to-r from-orange-50 via-white to-violet-50 p-5 sm:p-6 lg:grid-cols-[1fr_0.9fr] lg:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-orange-700">
            Relatório exclusivamente sintético
          </p>
          <h2 id="titulo-resumo-comercial" className="mt-1 text-xl font-semibold">
            Resumo comercial do período
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-[#587076]">
            Os filtros são compartilhados entre Dashboard e Análises somente durante esta sessão.
          </p>
        </div>
        <FiltrosRelatorioComercial
          periodo={periodo}
          responsavel={responsavel}
          onSelecionarPeriodo={onSelecionarPeriodo}
          onSelecionarResponsavel={onSelecionarResponsavel}
          contexto="dashboard"
        />
      </div>
      <div className="p-5 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <ResumoPrevisao
            rotulo="Leads no relatório"
            valor={String(relatorio.totais.leads)}
            detalhe={relatorio.periodo}
            tom="violeta"
          />
          <ResumoPrevisao
            rotulo="Conversão em ganhos"
            valor={`${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(relatorio.totais.taxaConversao)}%`}
            detalhe={`${relatorio.totais.ganhos} negócios fictícios ganhos`}
            tom="esmeralda"
          />
          <ResumoPrevisao
            rotulo="Receita realizada"
            valor={formatarValorCompacto(relatorio.totais.realizado)}
            detalhe="Resultado comercial fictício"
            tom="dourado"
          />
          <ResumoPrevisao
            rotulo="Receita prevista"
            valor={formatarValorCompacto(relatorio.totais.previsto)}
            detalhe={`Meta de ${formatarValorCompacto(relatorio.totais.meta)}`}
            tom="violeta"
          />
        </div>
        <div className="mt-5 min-w-0">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold">Meta, realizado e previsto por responsável</h3>
              <p className="mt-1 text-xs text-[#587076]">
                Comparação financeira do recorte selecionado em valores fictícios.
              </p>
            </div>
            <span className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-orange-700 sm:mt-0">
              {relatorio.responsavel}
            </span>
          </div>
          <div
            className="mt-4 h-[290px] w-full"
            role="img"
            aria-label="Gráfico de meta, receita realizada e receita prevista por responsável"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={relatorio.desempenho} margin={{ top: 10, right: 8, left: -10 }}>
                <CartesianGrid vertical={false} stroke="#123f4715" strokeDasharray="4 6" />
                <XAxis
                  dataKey="responsavel"
                  tick={{ fontSize: 10 }}
                  tickFormatter={(valor) => String(valor).split(" ")[0]}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10 }}
                  tickFormatter={(valor) => `${Math.round(Number(valor) / 1_000_000)} mi`}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={estiloTooltip}
                  formatter={(valor) => formatarValorCompacto(Number(valor))}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }} />
                <Bar
                  dataKey="meta"
                  name="Meta"
                  fill={PALETA_GRAFICOS.dourado}
                  radius={[5, 5, 0, 0]}
                />
                <Bar
                  dataKey="realizado"
                  name="Realizado"
                  fill={PALETA_GRAFICOS.esmeralda}
                  radius={[5, 5, 0, 0]}
                />
                <Bar
                  dataKey="previsto"
                  name="Previsto"
                  fill={PALETA_GRAFICOS.violeta}
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <PainelInsightsExplicaveis
          resumo={insights}
          modo="resumo"
          decisoesComerciais={decisoesComerciais}
          onRegistrarDecisao={onRegistrarDecisao}
          playbooksComerciais={playbooksComerciais}
          onAlternarEtapaPlaybook={onAlternarEtapaPlaybook}
          resultadosPlaybooks={resultadosPlaybooks}
          onRegistrarResultadoPlaybook={onRegistrarResultadoPlaybook}
          playbooksMelhoriaContinua={playbooksMelhoriaContinua}
          onReaplicarAprendizado={onReaplicarAprendizado}
          experimentosPlaybooks={experimentosPlaybooks}
          onCriarExperimento={onCriarExperimento}
          onRegistrarResultadoExperimento={onRegistrarResultadoExperimento}
          onRegistrarDecisaoPortfolio={onRegistrarDecisaoPortfolio}
        />
      </div>
    </section>
  );
}

function PainelInsightsExplicaveis({
  resumo,
  modo,
  decisoesComerciais,
  onRegistrarDecisao,
  playbooksComerciais,
  onAlternarEtapaPlaybook,
  resultadosPlaybooks,
  onRegistrarResultadoPlaybook,
  playbooksMelhoriaContinua,
  onReaplicarAprendizado,
  experimentosPlaybooks,
  onCriarExperimento,
  onRegistrarResultadoExperimento,
  onRegistrarDecisaoPortfolio,
}: {
  resumo: ResumoInsightsComerciaisSinteticos;
  modo: "resumo" | "detalhado";
  decisoesComerciais: DecisoesComerciaisSinteticas;
  onRegistrarDecisao: (
    recomendacao: RecomendacaoComercialSintetica,
    estado: AcaoDecisaoComercial,
  ) => void;
  playbooksComerciais: PlaybooksComerciaisSinteticos;
  onAlternarEtapaPlaybook: (playbook: PlaybookComercialSintetico, etapaId: string) => void;
  resultadosPlaybooks: ResultadosPlaybooksComerciaisSinteticos;
  onRegistrarResultadoPlaybook: RegistrarResultadoPlaybook;
  playbooksMelhoriaContinua: PlaybooksMelhoriaContinuaSinteticos;
  onReaplicarAprendizado: ReaplicarAprendizadoPlaybook;
  experimentosPlaybooks: ExperimentosPlaybooksSinteticos;
  onCriarExperimento: CriarExperimentoPlaybook;
  onRegistrarResultadoExperimento: RegistrarResultadoExperimentoPlaybook;
  onRegistrarDecisaoPortfolio: RegistrarDecisaoPortfolio;
}) {
  const coresPorTom = {
    Positivo: "border-emerald-200 bg-emerald-50 text-emerald-950",
    Atenção: "border-orange-200 bg-orange-50 text-orange-950",
    Informativo: "border-violet-200 bg-violet-50 text-violet-950",
  } as const;
  const insightsVisiveis = modo === "resumo" ? resumo.insights.slice(0, 2) : resumo.insights;

  return (
    <section
      className="mt-6 border-t border-[#123f47]/10 pt-6"
      aria-labelledby={`titulo-insights-${modo}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-700">
            Leitura explicável · dados sintéticos
          </p>
          <h3 id={`titulo-insights-${modo}`} className="mt-1 text-lg font-semibold">
            Insights comerciais explicáveis
          </h3>
          <p className="mt-1 max-w-3xl text-xs leading-5 text-[#587076]">
            Cada conclusão mostra como foi calculada e qual evidência fictícia sustenta a leitura.
          </p>
        </div>
        <Badge className="w-fit bg-violet-100 text-violet-800 hover:bg-violet-100">
          {resumo.periodo} · {resumo.responsavel}
        </Badge>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {resumo.alertas.map((alerta) => {
          const positivo = alerta.valor >= 0;
          return (
            <div key={alerta.id} className={cn("rounded-2xl border p-4", coresPorTom[alerta.tom])}>
              <div className="flex items-start justify-between gap-3">
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                  {alerta.tom === "Positivo" ? (
                    <CheckCircle2 className="size-4" />
                  ) : (
                    <TriangleAlert className="size-4" />
                  )}
                  Alerta de desempenho
                </span>
                <strong className="whitespace-nowrap text-lg">
                  {positivo ? "+" : ""}
                  {new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(
                    alerta.valor,
                  )}{" "}
                  {alerta.unidade}
                </strong>
              </div>
              <h4 className="mt-3 font-semibold">{alerta.titulo}</h4>
              <p className="mt-1 text-xs leading-5 opacity-75">{alerta.detalhe}</p>
            </div>
          );
        })}
      </div>

      <div
        className={cn(
          "mt-4 grid gap-3",
          modo === "detalhado" ? "lg:grid-cols-3" : "md:grid-cols-2",
        )}
      >
        {insightsVisiveis.map((insight) => (
          <article
            key={insight.id}
            className={cn("rounded-2xl border p-4", coresPorTom[insight.tom])}
          >
            <div className="flex items-center gap-2">
              <Lightbulb className="size-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider">{insight.tom}</span>
            </div>
            <h4 className="mt-3 font-semibold">{insight.titulo}</h4>
            <p className="mt-1 text-sm font-bold">{insight.leitura}</p>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-wider opacity-70">
              Como foi calculado
            </p>
            <p className="mt-1 text-xs leading-5 opacity-80">{insight.explicacao}</p>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-wider opacity-70">
              Evidência sintética
            </p>
            <p className="mt-1 text-xs leading-5 opacity-80">{insight.evidencia}</p>
          </article>
        ))}
      </div>

      <CentralDecisoesComerciais
        resumo={resumo}
        modo={modo}
        decisoesComerciais={decisoesComerciais}
        onRegistrarDecisao={onRegistrarDecisao}
        playbooksComerciais={playbooksComerciais}
        onAlternarEtapaPlaybook={onAlternarEtapaPlaybook}
        resultadosPlaybooks={resultadosPlaybooks}
        onRegistrarResultadoPlaybook={onRegistrarResultadoPlaybook}
        playbooksMelhoriaContinua={playbooksMelhoriaContinua}
        onReaplicarAprendizado={onReaplicarAprendizado}
        experimentosPlaybooks={experimentosPlaybooks}
        onCriarExperimento={onCriarExperimento}
        onRegistrarResultadoExperimento={onRegistrarResultadoExperimento}
        onRegistrarDecisaoPortfolio={onRegistrarDecisaoPortfolio}
      />
    </section>
  );
}

function CentralDecisoesComerciais({
  resumo,
  modo,
  decisoesComerciais,
  onRegistrarDecisao,
  playbooksComerciais,
  onAlternarEtapaPlaybook,
  resultadosPlaybooks,
  onRegistrarResultadoPlaybook,
  playbooksMelhoriaContinua,
  onReaplicarAprendizado,
  experimentosPlaybooks,
  onCriarExperimento,
  onRegistrarResultadoExperimento,
  onRegistrarDecisaoPortfolio,
}: {
  resumo: ResumoInsightsComerciaisSinteticos;
  modo: "resumo" | "detalhado";
  decisoesComerciais: DecisoesComerciaisSinteticas;
  onRegistrarDecisao: (
    recomendacao: RecomendacaoComercialSintetica,
    estado: AcaoDecisaoComercial,
  ) => void;
  playbooksComerciais: PlaybooksComerciaisSinteticos;
  onAlternarEtapaPlaybook: (playbook: PlaybookComercialSintetico, etapaId: string) => void;
  resultadosPlaybooks: ResultadosPlaybooksComerciaisSinteticos;
  onRegistrarResultadoPlaybook: RegistrarResultadoPlaybook;
  playbooksMelhoriaContinua: PlaybooksMelhoriaContinuaSinteticos;
  onReaplicarAprendizado: ReaplicarAprendizadoPlaybook;
  experimentosPlaybooks: ExperimentosPlaybooksSinteticos;
  onCriarExperimento: CriarExperimentoPlaybook;
  onRegistrarResultadoExperimento: RegistrarResultadoExperimentoPlaybook;
  onRegistrarDecisaoPortfolio: RegistrarDecisaoPortfolio;
}) {
  const recomendacoesVisiveis =
    modo === "resumo" ? resumo.recomendacoes.slice(0, 2) : resumo.recomendacoes;
  const obterRegistro = (recomendacao: RecomendacaoComercialSintetica) =>
    decisoesComerciais[criarChaveDecisaoComercial(resumo.periodo, recomendacao.responsavel)];
  const resumoEstados = calcularResumoDecisoesComerciaisSinteticas({
    decisoes: decisoesComerciais,
    periodo: resumo.periodo,
    recomendacoes: resumo.recomendacoes,
  });
  const indicadores: Array<{
    estado: EstadoDecisaoComercial;
    rotulo: string;
    classe: string;
  }> = [
    { estado: "Pendente", rotulo: "Aguardando decisão", classe: "bg-slate-100 text-slate-800" },
    { estado: "Aceita", rotulo: "Aceitas", classe: "bg-emerald-100 text-emerald-800" },
    { estado: "Adiada", rotulo: "Adiadas", classe: "bg-amber-100 text-amber-800" },
    { estado: "Dispensada", rotulo: "Dispensadas", classe: "bg-rose-100 text-rose-800" },
  ];

  return (
    <section
      className="mt-6 rounded-2xl border border-[#123f47]/10 bg-[#f8f7f3] p-4 sm:p-5"
      aria-labelledby={`titulo-central-decisoes-${modo}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-orange-700">
            <UserRound className="size-4" /> Visão do owner e da equipe
          </p>
          <h3 id={`titulo-central-decisoes-${modo}`} className="mt-1 text-lg font-semibold">
            Central de decisões comerciais
          </h3>
          <p className="mt-1 max-w-3xl text-xs leading-5 text-[#587076]">
            Consolide as próximas ações sugeridas e simule aceitar, adiar ou dispensar cada uma.
            Nenhuma ação será executada automaticamente.
          </p>
        </div>
        <Badge className="w-fit bg-[#123f47] text-white hover:bg-[#123f47]">
          {resumo.recomendacoes.length} decisões no recorte
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {indicadores.map((indicador) => (
          <div key={indicador.estado} className={cn("rounded-xl p-3", indicador.classe)}>
            <strong className="block text-xl">{resumoEstados[indicador.estado]}</strong>
            <span className="text-[10px] font-semibold uppercase tracking-wider">
              {indicador.rotulo}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4">
        <h4 className="text-sm font-semibold">Próximas ações sugeridas</h4>
        <p className="mt-1 text-xs text-[#587076]">
          Prioridade, impacto esperado e justificativa explicável por responsável.
        </p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {recomendacoesVisiveis.map((recomendacao) => (
            <CartaoRecomendacaoResponsavel
              key={recomendacao.responsavel}
              recomendacao={recomendacao}
              registro={obterRegistro(recomendacao)}
              onRegistrarDecisao={onRegistrarDecisao}
            />
          ))}
        </div>
      </div>

      <CentralPlaybooksComerciais
        resumo={resumo}
        modo={modo}
        decisoesComerciais={decisoesComerciais}
        playbooksComerciais={playbooksComerciais}
        onAlternarEtapa={onAlternarEtapaPlaybook}
        resultadosPlaybooks={resultadosPlaybooks}
        onRegistrarResultado={onRegistrarResultadoPlaybook}
        playbooksMelhoriaContinua={playbooksMelhoriaContinua}
        onReaplicarAprendizado={onReaplicarAprendizado}
        experimentosPlaybooks={experimentosPlaybooks}
        onCriarExperimento={onCriarExperimento}
        onRegistrarResultadoExperimento={onRegistrarResultadoExperimento}
        onRegistrarDecisaoPortfolio={onRegistrarDecisaoPortfolio}
      />
    </section>
  );
}

function CartaoRecomendacaoResponsavel({
  recomendacao,
  registro,
  onRegistrarDecisao,
}: {
  recomendacao: RecomendacaoComercialSintetica;
  registro?: RegistroDecisaoComercial;
  onRegistrarDecisao: (
    recomendacao: RecomendacaoComercialSintetica,
    estado: AcaoDecisaoComercial,
  ) => void;
}) {
  const corPrioridade = {
    Alta: "bg-rose-100 text-rose-800 hover:bg-rose-100",
    Média: "bg-amber-100 text-amber-800 hover:bg-amber-100",
    Baixa: "bg-emerald-100 text-emerald-800 hover:bg-emerald-100",
  } as const;
  const estado = registro?.estado ?? "Pendente";
  const corEstado: Record<EstadoDecisaoComercial, string> = {
    Pendente: "border-slate-200 bg-slate-50 text-slate-700",
    Aceita: "border-emerald-200 bg-emerald-50 text-emerald-800",
    Adiada: "border-amber-200 bg-amber-50 text-amber-800",
    Dispensada: "border-rose-200 bg-rose-50 text-rose-800",
  };
  return (
    <article className="rounded-2xl border border-[#123f47]/10 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong>{recomendacao.responsavel}</strong>
        <div className="flex flex-wrap gap-2">
          <Badge className={corPrioridade[recomendacao.prioridade]}>
            Prioridade {recomendacao.prioridade.toLocaleLowerCase("pt-BR")}
          </Badge>
          <Badge variant="outline" className={corEstado[estado]}>
            {estado === "Pendente" ? "Aguardando decisão" : estado}
          </Badge>
        </div>
      </div>
      <h4 className="mt-3 font-semibold text-violet-800">{recomendacao.proximaAcao}</h4>
      <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-[#587076]">
        Justificativa explicável
      </p>
      <p className="mt-1 text-xs leading-5 text-[#587076]">{recomendacao.motivo}</p>
      <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-[#587076]">
        Impacto esperado
      </p>
      <p className="mt-1 text-xs leading-5 text-[#587076]">{recomendacao.impactoEsperado}</p>
      <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-[#587076]">
        Resultado esperado
      </p>
      <p className="mt-1 text-xs leading-5 text-[#587076]">{recomendacao.resultadoEsperado}</p>
      <div
        className="mt-4 grid grid-cols-3 gap-2"
        aria-label={`Decisão sobre ${recomendacao.responsavel}`}
      >
        <Button
          type="button"
          size="sm"
          className="rounded-xl bg-emerald-600 px-2 hover:bg-emerald-700"
          aria-label={`Aceitar recomendação de ${recomendacao.responsavel}`}
          aria-pressed={estado === "Aceita"}
          onClick={() => onRegistrarDecisao(recomendacao, "Aceita")}
        >
          <CheckCircle2 className="mr-1 size-3.5" /> Aceitar
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-xl border-amber-300 px-2 text-amber-800 hover:bg-amber-50"
          aria-label={`Adiar recomendação de ${recomendacao.responsavel}`}
          aria-pressed={estado === "Adiada"}
          onClick={() => onRegistrarDecisao(recomendacao, "Adiada")}
        >
          <Clock3 className="mr-1 size-3.5" /> Adiar
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-xl border-rose-300 px-2 text-rose-800 hover:bg-rose-50"
          aria-label={`Dispensar recomendação de ${recomendacao.responsavel}`}
          aria-pressed={estado === "Dispensada"}
          onClick={() => onRegistrarDecisao(recomendacao, "Dispensada")}
        >
          <X className="mr-1 size-3.5" /> Dispensar
        </Button>
      </div>
      <p className="mt-3 text-center text-[10px] text-[#587076]" aria-live="polite">
        Decisão atual: {estado.toLocaleLowerCase("pt-BR")}
        {registro ? ` · ${registro.atualizadoEm}` : " · ainda não avaliada"}
      </p>
    </article>
  );
}

function CentralPlaybooksComerciais({
  resumo,
  modo,
  decisoesComerciais,
  playbooksComerciais,
  onAlternarEtapa,
  resultadosPlaybooks,
  onRegistrarResultado,
  playbooksMelhoriaContinua,
  onReaplicarAprendizado,
  experimentosPlaybooks,
  onCriarExperimento,
  onRegistrarResultadoExperimento,
  onRegistrarDecisaoPortfolio,
}: {
  resumo: ResumoInsightsComerciaisSinteticos;
  modo: "resumo" | "detalhado";
  decisoesComerciais: DecisoesComerciaisSinteticas;
  playbooksComerciais: PlaybooksComerciaisSinteticos;
  onAlternarEtapa: (playbook: PlaybookComercialSintetico, etapaId: string) => void;
  resultadosPlaybooks: ResultadosPlaybooksComerciaisSinteticos;
  onRegistrarResultado: RegistrarResultadoPlaybook;
  playbooksMelhoriaContinua: PlaybooksMelhoriaContinuaSinteticos;
  onReaplicarAprendizado: ReaplicarAprendizadoPlaybook;
  experimentosPlaybooks: ExperimentosPlaybooksSinteticos;
  onCriarExperimento: CriarExperimentoPlaybook;
  onRegistrarResultadoExperimento: RegistrarResultadoExperimentoPlaybook;
  onRegistrarDecisaoPortfolio: RegistrarDecisaoPortfolio;
}) {
  const playbooksAtivos = resumo.recomendacoes.flatMap((recomendacao) => {
    const chave = criarChaveDecisaoComercial(resumo.periodo, recomendacao.responsavel);
    return decisoesComerciais[chave]?.estado === "Aceita" && playbooksComerciais[chave]
      ? [playbooksComerciais[chave]]
      : [];
  });
  const playbooksVisiveis = modo === "resumo" ? playbooksAtivos.slice(0, 1) : playbooksAtivos;
  const indicadores = calcularResumoPlaybooksComerciaisSinteticos({
    playbooks: playbooksComerciais,
    decisoes: decisoesComerciais,
    periodo: resumo.periodo,
    recomendacoes: resumo.recomendacoes,
  });
  const indicadoresResultados = calcularResumoResultadosPlaybooksSinteticos({
    resultados: resultadosPlaybooks,
    playbooks: playbooksComerciais,
    decisoes: decisoesComerciais,
    periodo: resumo.periodo,
    recomendacoes: resumo.recomendacoes,
  });

  return (
    <section
      className="mt-6 rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-emerald-50 p-4 sm:p-5"
      aria-labelledby={`titulo-playbooks-${modo}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-violet-700">
            <ListChecks className="size-4" /> Orientação para execução
          </p>
          <h4 id={`titulo-playbooks-${modo}`} className="mt-1 text-lg font-semibold">
            Playbooks comerciais aceitos
          </h4>
          <p className="mt-1 max-w-3xl text-xs leading-5 text-[#587076]">
            Cada recomendação aceita ganha etapas orientadas, prazo e critérios fictícios. O
            progresso existe somente nesta sessão.
          </p>
        </div>
        <Badge className="w-fit bg-violet-700 text-white hover:bg-violet-700">
          {indicadores.playbooksAtivos} {indicadores.playbooksAtivos === 1 ? "ativo" : "ativos"}
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-3 xl:grid-cols-6">
        <IndicadorPlaybook
          rotulo="Playbooks ativos"
          valor={String(indicadores.playbooksAtivos)}
          classe="bg-violet-100 text-violet-900"
        />
        <IndicadorPlaybook
          rotulo="Etapas concluídas"
          valor={`${indicadores.etapasConcluidas}/${indicadores.totalEtapas}`}
          classe="bg-emerald-100 text-emerald-900"
        />
        <IndicadorPlaybook
          rotulo="Progresso médio"
          valor={`${indicadores.progressoMedio}%`}
          classe="col-span-2 bg-orange-100 text-orange-900 sm:col-span-1"
        />
        <IndicadorPlaybook
          rotulo="Playbooks concluídos"
          valor={String(indicadoresResultados.playbooksConcluidos)}
          classe="bg-cyan-100 text-cyan-900"
        />
        <IndicadorPlaybook
          rotulo="Resultados registrados"
          valor={String(indicadoresResultados.resultadosRegistrados)}
          classe="bg-fuchsia-100 text-fuchsia-900"
        />
        <IndicadorPlaybook
          rotulo="Efetividade média"
          valor={`${indicadoresResultados.efetividadeMedia}%`}
          classe="bg-lime-100 text-lime-900"
        />
      </div>

      {playbooksVisiveis.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-violet-300 bg-white/70 p-5 text-center">
          <ListChecks className="mx-auto size-7 text-violet-500" />
          <p className="mt-2 text-sm font-semibold">Nenhum playbook ativo</p>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Aceite uma recomendação acima para visualizar o roteiro de execução — sempre sem
            contato, envio ou alteração real.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4">
          {playbooksVisiveis.map((playbook) => (
            <CartaoPlaybookComercial
              key={playbook.id}
              playbook={playbook}
              onAlternarEtapa={onAlternarEtapa}
              recomendacao={
                resumo.recomendacoes.find((item) => item.responsavel === playbook.responsavel)!
              }
              resultado={resultadosPlaybooks[playbook.id]}
              onRegistrarResultado={onRegistrarResultado}
            />
          ))}
        </div>
      )}

      <CentralMelhoriaContinuaComercial
        resumo={resumo}
        modo={modo}
        resultadosPlaybooks={resultadosPlaybooks}
        playbooksMelhoriaContinua={playbooksMelhoriaContinua}
        onReaplicarAprendizado={onReaplicarAprendizado}
        experimentosPlaybooks={experimentosPlaybooks}
        onCriarExperimento={onCriarExperimento}
        onRegistrarResultadoExperimento={onRegistrarResultadoExperimento}
        onRegistrarDecisaoPortfolio={onRegistrarDecisaoPortfolio}
      />
    </section>
  );
}

function CentralMelhoriaContinuaComercial({
  resumo,
  modo,
  resultadosPlaybooks,
  playbooksMelhoriaContinua,
  onReaplicarAprendizado,
  experimentosPlaybooks,
  onCriarExperimento,
  onRegistrarResultadoExperimento,
  onRegistrarDecisaoPortfolio,
}: {
  resumo: ResumoInsightsComerciaisSinteticos;
  modo: "resumo" | "detalhado";
  resultadosPlaybooks: ResultadosPlaybooksComerciaisSinteticos;
  playbooksMelhoriaContinua: PlaybooksMelhoriaContinuaSinteticos;
  onReaplicarAprendizado: ReaplicarAprendizadoPlaybook;
  experimentosPlaybooks: ExperimentosPlaybooksSinteticos;
  onCriarExperimento: CriarExperimentoPlaybook;
  onRegistrarResultadoExperimento: RegistrarResultadoExperimentoPlaybook;
  onRegistrarDecisaoPortfolio: RegistrarDecisaoPortfolio;
}) {
  const comparativo = calcularComparativoPlaybooksSinteticos({
    resultados: resultadosPlaybooks,
    periodo: resumo.periodo,
    recomendacoes: resumo.recomendacoes,
  });
  const comparacoesVisiveis = modo === "resumo" ? comparativo.slice(0, 2) : comparativo;
  const comparacoesComNovoPlaybook = modo === "resumo" ? comparativo.slice(0, 2) : comparativo;
  const novosPlaybooks = comparacoesComNovoPlaybook.flatMap((item) => {
    const playbook = playbooksMelhoriaContinua[`melhoria:${item.origemPlaybookId}`];
    return playbook ? [playbook] : [];
  });
  const melhorEfetividade = comparativo[0]?.efetividade ?? 0;

  return (
    <section
      className="mt-6 rounded-2xl border border-cyan-200 bg-gradient-to-br from-cyan-50 via-white to-fuchsia-50 p-4 sm:p-5"
      aria-labelledby={`titulo-melhoria-continua-${modo}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-cyan-800">
            <RefreshCcw className="size-4" /> Aprender, comparar e reaplicar
          </p>
          <h4 id={`titulo-melhoria-continua-${modo}`} className="mt-1 text-lg font-semibold">
            Central de melhoria contínua
          </h4>
          <p className="mt-1 max-w-3xl text-xs leading-5 text-[#587076]">
            Compare os playbooks concluídos, entenda as práticas fictícias mais eficazes e simule um
            novo ciclo sem alterar dados reais.
          </p>
        </div>
        <Badge className="w-fit bg-cyan-800 text-white hover:bg-cyan-800">
          {comparativo.length}{" "}
          {comparativo.length === 1 ? "responsável comparado" : "responsáveis comparados"}
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <IndicadorPlaybook
          rotulo="Responsáveis comparados"
          valor={String(comparativo.length)}
          classe="bg-cyan-100 text-cyan-900"
        />
        <IndicadorPlaybook
          rotulo="Melhor efetividade"
          valor={`${melhorEfetividade}%`}
          classe="bg-fuchsia-100 text-fuchsia-900"
        />
        <IndicadorPlaybook
          rotulo="Novos playbooks"
          valor={String(novosPlaybooks.length)}
          classe="bg-lime-100 text-lime-900"
        />
      </div>

      {comparacoesVisiveis.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-cyan-300 bg-white/70 p-5 text-center">
          <Award className="mx-auto size-7 text-cyan-700" />
          <p className="mt-2 text-sm font-semibold">Nenhum resultado para comparar</p>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Conclua um playbook e registre seu resultado fictício para iniciar o aprendizado.
          </p>
        </div>
      ) : (
        <div className="mt-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h5 className="text-sm font-semibold">Comparação de efetividade por responsável</h5>
              <p className="mt-1 text-xs text-[#587076]">
                Ranking sintético ordenado pelo resultado de cada playbook no período.
              </p>
            </div>
            {comparativo.length === 1 ? (
              <span className="mt-2 text-[10px] font-semibold text-orange-700 sm:mt-0">
                Registre outro resultado para comparar duas práticas
              </span>
            ) : null}
          </div>
          <div className="mt-3 grid gap-3 xl:grid-cols-2">
            {comparacoesVisiveis.map((item) => {
              const reaplicado = Boolean(
                playbooksMelhoriaContinua[`melhoria:${item.origemPlaybookId}`],
              );
              return (
                <article
                  key={item.origemPlaybookId}
                  className="overflow-hidden rounded-2xl border border-cyan-200 bg-white shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3 border-b border-cyan-100 bg-cyan-50/70 p-4">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 items-center justify-center rounded-full bg-cyan-800 text-sm font-bold text-white">
                        {item.posicao}º
                      </span>
                      <div>
                        <strong className="text-sm">{item.responsavel}</strong>
                        <p className="text-[10px] text-[#587076]">{item.faixa}</p>
                      </div>
                    </div>
                    <Badge className="bg-fuchsia-100 text-fuchsia-900 hover:bg-fuchsia-100">
                      {item.efetividade}% de efetividade
                    </Badge>
                  </div>
                  <div className="p-4">
                    <Progress
                      value={item.efetividade}
                      className="h-2 bg-cyan-100 [&>div]:bg-gradient-to-r [&>div]:from-cyan-600 [&>div]:to-fuchsia-500"
                      aria-label={`Efetividade do playbook de ${item.responsavel}`}
                    />
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <ResultadoExplicavel
                        rotulo="Prática fictícia mais eficaz"
                        valor={item.praticaEficaz}
                        classe="bg-cyan-50"
                      />
                      <ResultadoExplicavel
                        rotulo="Por que se destacou"
                        valor={item.justificativaPratica}
                        classe="bg-violet-50"
                      />
                      <ResultadoExplicavel
                        rotulo="Recomendação explicável de melhoria"
                        valor={item.recomendacaoMelhoria}
                        classe="bg-lime-50"
                      />
                      <ResultadoExplicavel
                        rotulo="Justificativa da melhoria"
                        valor={item.justificativaMelhoria}
                        classe="bg-orange-50"
                      />
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      disabled={reaplicado}
                      className="mt-4 w-full rounded-xl bg-cyan-800 hover:bg-cyan-900 sm:w-auto"
                      aria-label={`Reaplicar aprendizado de ${item.responsavel}`}
                      onClick={() => onReaplicarAprendizado(item)}
                    >
                      <RefreshCcw className="mr-2 size-4" />
                      {reaplicado ? "Aprendizado reaplicado" : "Reaplicar aprendizado"}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {novosPlaybooks.length > 0 ? (
        <div className="mt-5">
          <h5 className="text-sm font-semibold">Novos playbooks por aprendizado reaplicado</h5>
          <p className="mt-1 text-xs text-[#587076]">
            Cada novo ciclo herda um aprendizado e propõe somente um refinamento controlado.
          </p>
          <div className="mt-3 grid gap-3 xl:grid-cols-2">
            {novosPlaybooks.map((playbook) => (
              <CartaoPlaybookMelhoriaContinua
                key={playbook.id}
                playbook={playbook}
                experimentoAtivo={Boolean(experimentosPlaybooks[`experimento:${playbook.id}`])}
                onCriarExperimento={onCriarExperimento}
              />
            ))}
          </div>
        </div>
      ) : null}

      <LaboratorioExperimentosPlaybooks
        modo={modo}
        experimentos={experimentosPlaybooks}
        onRegistrarResultado={onRegistrarResultadoExperimento}
      />
      <PortfolioExperimentosComerciais
        modo={modo}
        experimentos={experimentosPlaybooks}
        onRegistrarDecisao={onRegistrarDecisaoPortfolio}
      />
    </section>
  );
}

function CartaoPlaybookMelhoriaContinua({
  playbook,
  experimentoAtivo,
  onCriarExperimento,
}: {
  playbook: PlaybookMelhoriaContinuaSintetico;
  experimentoAtivo: boolean;
  onCriarExperimento: CriarExperimentoPlaybook;
}) {
  return (
    <article className="rounded-2xl border border-lime-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-lime-800">
            Novo playbook fictício de {playbook.responsavel}
          </p>
          <h6 className="mt-1 text-sm font-semibold">{playbook.titulo}</h6>
        </div>
        <Badge className="w-fit bg-lime-100 text-lime-900 hover:bg-lime-100">
          {playbook.prazoFicticio}
        </Badge>
      </div>
      <dl className="mt-3 grid gap-2 sm:grid-cols-2">
        <ResultadoExplicavel
          rotulo="Aprendizado reaplicado"
          valor={playbook.aprendizadoBase}
          classe="bg-lime-50"
        />
        <ResultadoExplicavel
          rotulo="Objetivo do novo ciclo"
          valor={playbook.objetivoMelhoria}
          classe="bg-cyan-50"
        />
      </dl>
      <ol className="mt-3 grid gap-2">
        {playbook.etapas.map((etapa, indice) => (
          <li key={etapa} className="flex gap-2 rounded-xl bg-[#f8f7f3] p-3 text-xs leading-5">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-lime-700 font-bold text-white">
              {indice + 1}
            </span>
            {etapa}
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[10px] text-[#587076]">
        Criado {playbook.criadoEm.toLocaleLowerCase("pt-BR")} · nenhuma ação real executada
      </p>
      <Button
        type="button"
        size="sm"
        disabled={experimentoAtivo}
        className="mt-3 w-full rounded-xl bg-violet-700 hover:bg-violet-800 sm:w-auto"
        aria-label={`Criar experimento comparativo do playbook de ${playbook.responsavel}`}
        onClick={() => onCriarExperimento(playbook)}
      >
        <Network className="mr-2 size-4" />
        {experimentoAtivo ? "Experimento criado" : "Comparar versões A e B"}
      </Button>
    </article>
  );
}

function LaboratorioExperimentosPlaybooks({
  modo,
  experimentos,
  onRegistrarResultado,
}: {
  modo: "resumo" | "detalhado";
  experimentos: ExperimentosPlaybooksSinteticos;
  onRegistrarResultado: RegistrarResultadoExperimentoPlaybook;
}) {
  const resumo = calcularResumoExperimentosPlaybooksSinteticos(experimentos);
  const listaCompleta = Object.values(experimentos);
  const experimentosVisiveis = modo === "resumo" ? listaCompleta.slice(0, 1) : listaCompleta;
  return (
    <section
      className="mt-6 rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-orange-50 p-4 sm:p-5"
      aria-labelledby={`titulo-laboratorio-experimentos-${modo}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-violet-700">
            <Network className="size-4" /> Testar antes de padronizar
          </p>
          <h5
            id={`titulo-laboratorio-experimentos-${modo}`}
            className="mt-1 text-base font-semibold"
          >
            Laboratório de experimentos de playbook
          </h5>
          <p className="mt-1 max-w-3xl text-xs leading-5 text-[#587076]">
            Compare versões com hipótese, critério de sucesso e resultados fictícios antes de
            decidir qual prática preservar.
          </p>
        </div>
        <Badge className="w-fit bg-violet-700 text-white hover:bg-violet-700">
          {resumo.experimentosAtivos}{" "}
          {resumo.experimentosAtivos === 1 ? "experimento ativo" : "experimentos ativos"}
        </Badge>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <IndicadorPlaybook
          rotulo="Experimentos ativos"
          valor={String(resumo.experimentosAtivos)}
          classe="bg-violet-100 text-violet-900"
        />
        <IndicadorPlaybook
          rotulo="Versões avaliadas"
          valor={String(resumo.versoesAvaliadas)}
          classe="bg-orange-100 text-orange-900"
        />
        <IndicadorPlaybook
          rotulo="Comparações concluídas"
          valor={String(resumo.comparacoesConcluidas)}
          classe="bg-emerald-100 text-emerald-900"
        />
      </div>
      {experimentosVisiveis.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-violet-300 bg-white/70 p-5 text-center">
          <Network className="mx-auto size-7 text-violet-700" />
          <p className="mt-2 text-sm font-semibold">Nenhum experimento criado</p>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Reaplique um aprendizado e escolha comparar as versões A e B do novo playbook.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4">
          {experimentosVisiveis.map((experimento) => (
            <CartaoExperimentoPlaybook
              key={experimento.id}
              experimento={experimento}
              onRegistrarResultado={onRegistrarResultado}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function PortfolioExperimentosComerciais({
  modo,
  experimentos,
  onRegistrarDecisao,
}: {
  modo: "resumo" | "detalhado";
  experimentos: ExperimentosPlaybooksSinteticos;
  onRegistrarDecisao: RegistrarDecisaoPortfolio;
}) {
  const portfolio = calcularPortfolioExperimentosSinteticos(experimentos);
  const resumo = calcularResumoPortfolioExperimentosSinteticos(experimentos);
  const itensVisiveis = modo === "resumo" ? portfolio.slice(0, 1) : portfolio;

  return (
    <section
      className="mt-6 rounded-2xl border border-fuchsia-200 bg-gradient-to-br from-fuchsia-50 via-white to-cyan-50 p-4 sm:p-5"
      aria-labelledby={`titulo-portfolio-experimentos-${modo}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-fuchsia-800">
            <Target className="size-4" /> Priorizar por impacto e confiança
          </p>
          <h5 id={`titulo-portfolio-experimentos-${modo}`} className="mt-1 text-base font-semibold">
            Portfólio consolidado de experimentos
          </h5>
          <p className="mt-1 max-w-3xl text-xs leading-5 text-[#587076]">
            Compare o potencial e a força das evidências, entenda os critérios e simule a decisão do
            owner sem escalar, repetir ou arquivar qualquer ação real.
          </p>
        </div>
        <Badge className="w-fit bg-fuchsia-700 text-white hover:bg-fuchsia-700">
          {resumo.experimentosNoPortfolio}{" "}
          {resumo.experimentosNoPortfolio === 1
            ? "experimento priorizado"
            : "experimentos priorizados"}
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
        <IndicadorPlaybook
          rotulo="Experimentos no portfólio"
          valor={String(resumo.experimentosNoPortfolio)}
          classe="bg-fuchsia-100 text-fuchsia-900"
        />
        <IndicadorPlaybook
          rotulo="Prioridades altas"
          valor={String(resumo.prioridadesAltas)}
          classe="bg-orange-100 text-orange-900"
        />
        <IndicadorPlaybook
          rotulo="Prontos para escalar"
          valor={String(resumo.prontosParaEscalar)}
          classe="bg-emerald-100 text-emerald-900"
        />
        <IndicadorPlaybook
          rotulo="Decisões do owner"
          valor={String(resumo.decisoesDoOwner)}
          classe="bg-cyan-100 text-cyan-900"
        />
      </div>

      {itensVisiveis.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-fuchsia-300 bg-white/70 p-5 text-center">
          <Target className="mx-auto size-7 text-fuchsia-700" />
          <p className="mt-2 text-sm font-semibold">Nenhum experimento no portfólio</p>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Crie um experimento no laboratório para calcular sua prioridade de forma explicável.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4">
          {itensVisiveis.map((item, indice) => (
            <CartaoPortfolioExperimento
              key={item.experimentoId}
              item={item}
              posicao={indice + 1}
              experimento={experimentos[item.experimentoId]}
              onRegistrarDecisao={onRegistrarDecisao}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function CartaoPortfolioExperimento({
  item,
  posicao,
  experimento,
  onRegistrarDecisao,
}: {
  item: ItemPortfolioExperimentoSintetico;
  posicao: number;
  experimento: ExperimentoPlaybookSintetico;
  onRegistrarDecisao: RegistrarDecisaoPortfolio;
}) {
  const corPrioridade = {
    Alto: "bg-rose-100 text-rose-900 hover:bg-rose-100",
    Médio: "bg-orange-100 text-orange-900 hover:bg-orange-100",
    Baixo: "bg-emerald-100 text-emerald-900 hover:bg-emerald-100",
  } as const;
  const corDecisao: Record<DecisaoOwnerPortfolioSintetica, string> = {
    Escalar: "bg-emerald-700 hover:bg-emerald-800",
    Repetir: "bg-violet-700 hover:bg-violet-800",
    Arquivar: "bg-rose-700 hover:bg-rose-800",
  };
  const iconeDecisao = {
    Escalar: TrendingUp,
    Repetir: RefreshCcw,
    Arquivar: X,
  } as const;
  const estadoOwner = item.decisaoOwner
    ? `Decisão do owner: ${item.decisaoOwner.decisao.toLocaleLowerCase("pt-BR")} · ${item.decisaoOwner.registradoEm}`
    : item.comparacaoConcluida
      ? "Decisão do owner: pendente"
      : "Decisão do owner: aguardando comparação completa";

  return (
    <article className="overflow-hidden rounded-2xl border border-fuchsia-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-fuchsia-100 bg-white p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-fuchsia-700 text-sm font-bold text-white">
            {posicao}º
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-fuchsia-800">
              Prioridade #{posicao} · {item.responsavel}
            </p>
            <h6 className="mt-1 text-sm font-semibold">{item.titulo}</h6>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge className={corPrioridade[item.prioridade]}>
            Prioridade {item.prioridade.toLocaleLowerCase("pt-BR")}
          </Badge>
          <Badge className="bg-cyan-100 text-cyan-900 hover:bg-cyan-100">
            {item.pontuacaoPrioridade}/100 pontos
          </Badge>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-3">
          <ResultadoExplicavel
            rotulo="Impacto esperado"
            valor={`${item.impacto} · ${item.impactoEsperado}`}
            classe="bg-orange-50"
          />
          <ResultadoExplicavel
            rotulo="Confiança da evidência"
            valor={`${item.confianca} · ${item.pontuacaoConfianca}/100`}
            classe="bg-cyan-50"
          />
          <ResultadoExplicavel
            rotulo="Como a prioridade foi calculada"
            valor={`60% impacto (${item.pontuacaoImpacto}) + 40% confiança (${item.pontuacaoConfianca}) = ${item.pontuacaoPrioridade}/100.`}
            classe="bg-violet-50"
          />
        </div>

        <div className="mt-4">
          <h6 className="text-xs font-semibold">Critérios explicáveis para decidir</h6>
          <div className="mt-2 grid gap-2 lg:grid-cols-3">
            {CRITERIOS_DECISAO_PORTFOLIO_SINTETICOS.map((criterio) => (
              <div
                key={criterio.decisao}
                className={cn(
                  "rounded-xl border p-3 text-xs leading-5",
                  criterio.decisao === "Escalar"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                    : criterio.decisao === "Repetir"
                      ? "border-violet-200 bg-violet-50 text-violet-950"
                      : "border-rose-200 bg-rose-50 text-rose-950",
                )}
              >
                <strong className="block">{criterio.decisao}</strong>
                {criterio.descricao}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-[#123f47]/10 bg-[#f8f7f3] p-3">
          <p className="text-xs font-bold text-[#123f47]">
            Recomendação atual: {item.recomendacaoAtual}
          </p>
          <p className="mt-1 text-xs leading-5 text-[#587076]">{item.justificativaRecomendacao}</p>
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {(["Escalar", "Repetir", "Arquivar"] as DecisaoOwnerPortfolioSintetica[]).map(
            (decisao) => {
              const Icone = iconeDecisao[decisao];
              return (
                <Button
                  key={decisao}
                  type="button"
                  size="sm"
                  disabled={!item.comparacaoConcluida}
                  className={cn("w-full rounded-xl text-white sm:w-auto", corDecisao[decisao])}
                  aria-label={`${decisao} experimento de ${item.responsavel}`}
                  onClick={() => onRegistrarDecisao(experimento, decisao)}
                >
                  <Icone className="mr-2 size-4" />
                  {decisao}
                </Button>
              );
            },
          )}
        </div>
        <p
          className={cn(
            "mt-3 rounded-xl px-3 py-2 text-xs font-semibold",
            item.decisaoOwner ? "bg-emerald-50 text-emerald-900" : "bg-slate-100 text-slate-700",
          )}
          aria-live="polite"
        >
          {estadoOwner}
        </p>
      </div>
    </article>
  );
}

function CentralGovernancaRolloutsSinteticos({
  modo,
  rollouts,
  onAvancar,
  onPausar,
  onRetomar,
  onReverter,
  onRegistrarResultado,
  onSimularReaplicacao,
  onRegistrarDecisaoPolitica,
  onControlarAdocao,
  onRegistrarAderencia,
}: {
  modo: "resumo" | "detalhado";
  rollouts: RolloutsExperimentosSinteticos;
  onAvancar: ControlarRollout;
  onPausar: ControlarRollout;
  onRetomar: ControlarRollout;
  onReverter: ControlarRollout;
  onRegistrarResultado: RegistrarResultadoEtapaRollout;
  onSimularReaplicacao: SimularReaplicacaoAprendizadoRollout;
  onRegistrarDecisaoPolitica: RegistrarDecisaoPoliticaAprendizado;
  onControlarAdocao: ControlarAdocaoPolitica;
  onRegistrarAderencia: RegistrarAderenciaPolitica;
}) {
  const lista = Object.values(rollouts);
  const rolloutsVisiveis = modo === "resumo" ? lista.slice(0, 1) : lista;
  const resumo = calcularResumoRolloutsSinteticos(rollouts);
  const resumoMonitoramento = calcularResumoMonitoramentoRolloutsSinteticos(rollouts);
  const corEstado = {
    "Não iniciado": "bg-slate-100 text-slate-800 hover:bg-slate-100",
    "Em andamento": "bg-cyan-100 text-cyan-900 hover:bg-cyan-100",
    Pausado: "bg-amber-100 text-amber-900 hover:bg-amber-100",
    Revertido: "bg-rose-100 text-rose-900 hover:bg-rose-100",
    Concluído: "bg-emerald-100 text-emerald-900 hover:bg-emerald-100",
  } as const;

  return (
    <section
      className="mt-5 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-orange-50 p-4 shadow-sm sm:p-5"
      aria-labelledby={`titulo-governanca-rollout-${modo}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-800">
            <TrendingUp className="size-4" /> Expandir com limites e decisão humana
          </p>
          <h3 id={`titulo-governanca-rollout-${modo}`} className="mt-1 text-lg font-semibold">
            Governança de rollout dos experimentos
          </h3>
          <p className="mt-1 max-w-3xl text-xs leading-5 text-[#587076]">
            Acompanhe a expansão fictícia por público e etapa, com critérios claros de avanço, pausa
            e reversão. Nada sai desta sessão nem alcança pessoas ou sistemas reais.
          </p>
        </div>
        <Badge className="w-fit bg-emerald-700 text-white hover:bg-emerald-700">
          Controle humano obrigatório
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
        <IndicadorPlaybook
          rotulo="Rollouts governados"
          valor={String(resumo.rolloutsGovernados)}
          classe="bg-fuchsia-100 text-fuchsia-900"
        />
        <IndicadorPlaybook
          rotulo="Em andamento"
          valor={String(resumo.emAndamento)}
          classe="bg-cyan-100 text-cyan-900"
        />
        <IndicadorPlaybook
          rotulo="Pausados"
          valor={String(resumo.pausados)}
          classe="bg-orange-100 text-orange-900"
        />
        <IndicadorPlaybook
          rotulo="Concluídos"
          valor={String(resumo.concluidos)}
          classe="bg-emerald-100 text-emerald-900"
        />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Badge className="bg-cyan-100 text-cyan-900 hover:bg-cyan-100">
          {resumoMonitoramento.resultadosMonitorados} resultado(s) monitorado(s)
        </Badge>
        <Badge className="bg-emerald-100 text-emerald-900 hover:bg-emerald-100">
          {resumoMonitoramento.dentroDoLimite} dentro do limite
        </Badge>
        <Badge className="bg-amber-100 text-amber-900 hover:bg-amber-100">
          {resumoMonitoramento.emAtencao} em atenção
        </Badge>
        <Badge className="bg-rose-100 text-rose-900 hover:bg-rose-100">
          {resumoMonitoramento.limitesViolados} limite(s) violado(s)
        </Badge>
      </div>

      <HistoricoDecisoesAprendizadoCruzado
        rollouts={rollouts}
        modo={modo}
        onSimularReaplicacao={onSimularReaplicacao}
      />
      <CatalogoAprendizadosPoliticas
        rollouts={rollouts}
        modo={modo}
        onRegistrarDecisao={onRegistrarDecisaoPolitica}
      />
      <MonitoramentoAdocaoConformidadePoliticas
        rollouts={rollouts}
        modo={modo}
        onControlar={onControlarAdocao}
        onRegistrarAderencia={onRegistrarAderencia}
      />
      <RevisaoEficaciaCicloVidaPoliticas
        rollouts={rollouts}
        modo={modo}
        onControlar={onControlarAdocao}
      />
      <PlanejamentoAjusteSucessaoPoliticas
        rollouts={rollouts}
        modo={modo}
        onControlar={onControlarAdocao}
      />
      <ValidacaoProntidaoAtivacaoSucessoras
        rollouts={rollouts}
        modo={modo}
        onControlar={onControlarAdocao}
      />
      <AtivacaoControladaTransicaoSucessoras
        rollouts={rollouts}
        modo={modo}
        onControlar={onControlarAdocao}
      />
      <MonitoramentoResultadosTransicaoSucessoras rollouts={rollouts} />
      <EncerramentoAprendizadosTransicao rollouts={rollouts} onControlar={onControlarAdocao} />

      {rolloutsVisiveis.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-emerald-300 bg-white/70 p-5 text-center">
          <TrendingUp className="mx-auto size-7 text-emerald-700" />
          <p className="mt-2 text-sm font-semibold">Nenhum rollout aprovado</p>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Conclua a comparação, atenda aos critérios de escala e registre a decisão do owner para
            preparar uma expansão exclusivamente sintética.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4">
          {rolloutsVisiveis.map((rollout) => {
            const progresso = calcularProgressoRolloutSintetico(rollout);
            const etapaAtual =
              rollout.etapas.find((etapa) => !etapa.concluida) ??
              rollout.etapas[rollout.etapas.length - 1];
            const podeAvancar = !["Pausado", "Revertido", "Concluído"].includes(rollout.estado);
            const podePausar = rollout.estado === "Em andamento";
            const podeRetomar = rollout.estado === "Pausado";
            const podeReverter = ["Em andamento", "Pausado"].includes(rollout.estado);
            return (
              <article
                key={rollout.id}
                className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm"
              >
                <div className="flex flex-col gap-3 border-b border-emerald-100 bg-gradient-to-r from-emerald-50 to-cyan-50 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      Responsável fictício · {rollout.responsavel}
                    </p>
                    <h4 className="mt-1 text-sm font-semibold">{rollout.titulo}</h4>
                  </div>
                  <Badge className={cn("w-fit", corEstado[rollout.estado])}>{rollout.estado}</Badge>
                </div>

                <div className="p-4 sm:p-5">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <ResultadoExplicavel
                      rotulo="Público fictício da etapa"
                      valor={`${etapaAtual.publicoFicticio} · ${etapaAtual.percentualPublico}%`}
                      classe="bg-cyan-50"
                    />
                    <ResultadoExplicavel
                      rotulo="Etapa em acompanhamento"
                      valor={etapaAtual.titulo}
                      classe="bg-orange-50"
                    />
                    <ResultadoExplicavel
                      rotulo="Progresso do rollout"
                      valor={`${progresso}% · ${rollout.estado}`}
                      classe="bg-fuchsia-50"
                    />
                  </div>
                  <Progress
                    value={progresso}
                    className="mt-4 h-2 bg-emerald-100 [&>div]:bg-gradient-to-r [&>div]:from-emerald-600 [&>div]:via-cyan-500 [&>div]:to-fuchsia-500"
                    aria-label={`Progresso do rollout de ${rollout.responsavel}`}
                  />

                  <div className="mt-5">
                    <h5 className="text-xs font-semibold">Etapas de expansão fictícia</h5>
                    <div className="mt-2 grid gap-2 lg:grid-cols-3">
                      {rollout.etapas.map((etapa, indice) => (
                        <div
                          key={etapa.id}
                          className={cn(
                            "rounded-xl border p-3 text-xs leading-5",
                            etapa.concluida
                              ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                              : indice === 1
                                ? "border-orange-200 bg-orange-50 text-orange-950"
                                : indice === 2
                                  ? "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-950"
                                  : "border-cyan-200 bg-cyan-50 text-cyan-950",
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <strong>{etapa.titulo}</strong>
                            <span className="font-bold">{etapa.percentualPublico}%</span>
                          </div>
                          <p className="mt-1">{etapa.publicoFicticio}</p>
                          <p className="mt-2 opacity-75">
                            <strong>Critério para avançar:</strong> {etapa.criterioAvanco}
                          </p>
                          <p className="mt-2 font-semibold">
                            {etapa.concluida ? "Etapa concluída" : "Etapa pendente"}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <MonitoramentoResultadosRollout
                    rollout={rollout}
                    onRegistrarResultado={onRegistrarResultado}
                  />

                  <div className="mt-4 grid gap-3 lg:grid-cols-3">
                    <CriteriosGovernancaRollout
                      titulo="Limites de segurança"
                      itens={rollout.limitesSeguranca}
                      classe="border-cyan-200 bg-cyan-50 text-cyan-950"
                    />
                    <CriteriosGovernancaRollout
                      titulo="Critérios explicáveis de pausa"
                      itens={rollout.criteriosPausa}
                      classe="border-orange-200 bg-orange-50 text-orange-950"
                    />
                    <CriteriosGovernancaRollout
                      titulo="Critérios explicáveis de reversão"
                      itens={rollout.criteriosReversao}
                      classe="border-rose-200 bg-rose-50 text-rose-950"
                    />
                  </div>

                  {rollout.motivoEstado ? (
                    <p
                      className="mt-4 rounded-xl bg-[#f8f7f3] px-3 py-2 text-xs text-[#587076]"
                      aria-live="polite"
                    >
                      <strong className="text-[#123f47]">Última decisão:</strong>{" "}
                      {rollout.motivoEstado}
                    </p>
                  ) : null}

                  <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                    <Button
                      type="button"
                      size="sm"
                      disabled={!podeAvancar}
                      className="rounded-xl bg-emerald-700 hover:bg-emerald-800"
                      aria-label={`Avançar rollout de ${rollout.responsavel}`}
                      onClick={() => onAvancar(rollout)}
                    >
                      <CheckCircle2 className="mr-2 size-4" /> Avançar etapa
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={!podePausar}
                      className="rounded-xl border-orange-300 text-orange-800 hover:bg-orange-50"
                      aria-label={`Pausar rollout de ${rollout.responsavel}`}
                      onClick={() => onPausar(rollout)}
                    >
                      <Clock3 className="mr-2 size-4" /> Pausar
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={!podeRetomar}
                      className="rounded-xl border-cyan-300 text-cyan-800 hover:bg-cyan-50"
                      aria-label={`Retomar rollout de ${rollout.responsavel}`}
                      onClick={() => onRetomar(rollout)}
                    >
                      <RefreshCcw className="mr-2 size-4" /> Retomar
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={!podeReverter}
                      className="rounded-xl border-rose-300 text-rose-800 hover:bg-rose-50"
                      aria-label={`Reverter rollout de ${rollout.responsavel}`}
                      onClick={() => onReverter(rollout)}
                    >
                      <X className="mr-2 size-4" /> Reverter
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}




function MonitoramentoAdocaoConformidadePoliticas({
  rollouts,
  modo,
  onControlar,
  onRegistrarAderencia,
}: {
  rollouts: RolloutsExperimentosSinteticos;
  modo: "resumo" | "detalhado";
  onControlar: ControlarAdocaoPolitica;
  onRegistrarAderencia: RegistrarAderenciaPolitica;
}) {
  const resumo = calcularResumoAdocoesPoliticasSinteticas(rollouts);
  const lista = Object.values(rollouts).filter((rollout) => rollout.adocaoPolitica);
  const visiveis = modo === "resumo" ? lista.slice(0, 1) : lista;
  const faixas: FaixaAderenciaPoliticaSintetica[] = ["Conforme", "Atenção", "Desvio crítico"];
  const corEstado: Record<string, string> = {
    "Não iniciada": "bg-slate-100 text-slate-800 hover:bg-slate-100",
    "Em andamento": "bg-cyan-100 text-cyan-900 hover:bg-cyan-100",
    Pausada: "bg-amber-100 text-amber-900 hover:bg-amber-100",
    Revogada: "bg-rose-100 text-rose-900 hover:bg-rose-100",
    Concluída: "bg-emerald-100 text-emerald-900 hover:bg-emerald-100",
  };

  return (
    <section
      className="mt-4 rounded-2xl border border-cyan-200 bg-gradient-to-br from-cyan-50 via-white to-amber-50 p-4"
      aria-label="Adoção e conformidade das políticas comerciais"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-800">
            <ListChecks className="size-4" /> Público interno fictício e decisão humana
          </p>
          <h4 className="mt-1 text-sm font-semibold">
            Adoção e conformidade das políticas comerciais
          </h4>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Acompanhe etapas internas, aderência ao limite de 85%, desvios explicáveis e a
            recomendação simulada antes de continuar, pausar ou revogar.
          </p>
        </div>
        <Badge className="w-fit bg-cyan-700 text-white hover:bg-cyan-700">
          Nenhuma decisão automática
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-5">
        <IndicadorPlaybook rotulo="Políticas em adoção" valor={String(resumo.politicasEmAdocao)} classe="bg-cyan-100 text-cyan-900" />
        <IndicadorPlaybook rotulo="Em andamento" valor={String(resumo.emAndamento)} classe="bg-indigo-100 text-indigo-900" />
        <IndicadorPlaybook rotulo="Pausadas" valor={String(resumo.pausadas)} classe="bg-amber-100 text-amber-900" />
        <IndicadorPlaybook rotulo="Revogadas" valor={String(resumo.revogadas)} classe="bg-rose-100 text-rose-900" />
        <IndicadorPlaybook rotulo="Desvios identificados" valor={String(resumo.desvios)} classe="bg-orange-100 text-orange-900" />
      </div>

      {visiveis.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-cyan-300 bg-white p-4 text-center">
          <p className="text-sm font-semibold">Nenhuma política promovida em adoção</p>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Promova um aprendizado elegível no catálogo para preparar a adoção simulada.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-3">
          {visiveis.map((rollout) => {
            const adocao = rollout.adocaoPolitica!;
            const monitoramento = calcularMonitoramentoConformidadePoliticaSintetica(rollout);
            const concluidas = adocao.etapas.filter((etapa) => etapa.concluida).length;
            return (
              <article key={rollout.id} className="rounded-xl border border-cyan-200 bg-white p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-800">
                      {rollout.responsavel} · política {adocao.politicaVersao}
                    </p>
                    <h5 className="mt-1 text-sm font-semibold">{rollout.titulo}</h5>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge className={corEstado[adocao.estado]}>{adocao.estado}</Badge>
                    <Badge className="bg-violet-100 text-violet-900 hover:bg-violet-100">
                      Recomendação: {monitoramento.recomendacao}
                    </Badge>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
                  <IndicadorPlaybook rotulo="Etapas concluídas" valor={`${concluidas}/${adocao.etapas.length}`} classe="bg-cyan-50 text-cyan-900" />
                  <IndicadorPlaybook rotulo="Aderência média" valor={monitoramento.aderenciaMedia === null ? "Aguardando" : `${monitoramento.aderenciaMedia}%`} classe="bg-emerald-50 text-emerald-900" />
                  <IndicadorPlaybook rotulo="Alertas simulados" valor={String(monitoramento.alertas)} classe="bg-amber-50 text-amber-900" />
                  <IndicadorPlaybook rotulo="Desvios" valor={String(monitoramento.desviosIdentificados)} classe="bg-rose-50 text-rose-900" />
                </div>

                <p className="mt-3 rounded-xl bg-violet-50 px-3 py-2 text-xs leading-5 text-violet-950">
                  <strong>Explicação:</strong> {monitoramento.explicacao}
                </p>

                <div className="mt-3 grid gap-2 lg:grid-cols-3">
                  {adocao.etapas.map((etapa) => (
                    <div key={etapa.id} className="rounded-xl border border-cyan-200 bg-cyan-50/60 p-3 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <strong>{etapa.titulo}</strong>
                        <span className="font-bold">{etapa.percentualPublico}%</span>
                      </div>
                      <p className="mt-1 text-[#587076]">{etapa.publicoInternoFicticio}</p>
                      <p className="mt-2 font-semibold">{etapa.concluida ? "Etapa concluída" : "Etapa pendente"}</p>
                      {etapa.aderencia ? (
                        <p className="mt-2 rounded-lg bg-white p-2 leading-5 text-[#587076]">
                          <strong>{etapa.aderencia.faixa} · {etapa.aderencia.indice}%</strong><br />
                          {etapa.aderencia.explicacao}
                        </p>
                      ) : null}
                      <div className="mt-2 grid gap-1.5">
                        {faixas.map((faixa) => (
                          <Button
                            key={faixa}
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={!etapa.concluida || adocao.estado === "Revogada"}
                            className="h-auto min-h-8 justify-start whitespace-normal rounded-lg text-left text-xs"
                            onClick={() => onRegistrarAderencia(rollout, etapa.id, faixa)}
                          >
                            {faixa}
                          </Button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_0.85fr]">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                    <p className="text-xs font-semibold text-emerald-950">Critérios de conformidade</p>
                    {adocao.criteriosConformidade.map((criterio) => (
                      <p key={criterio} className="mt-1 text-xs leading-5 text-emerald-900">• {criterio}</p>
                    ))}
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                    <p className="text-xs font-semibold text-amber-950">Decisão simulada do owner</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Button type="button" size="sm" variant="outline" disabled={["Pausada", "Revogada", "Concluída"].includes(adocao.estado)} className="rounded-xl" onClick={() => onControlar(rollout, "Avançar etapa")}>
                        Avançar etapa
                      </Button>
                      <Button type="button" size="sm" disabled={monitoramento.recomendacao !== "Continuar" || adocao.estado === "Revogada"} className="rounded-xl bg-emerald-700 text-white" onClick={() => onControlar(rollout, "Continuar")}>
                        Continuar
                      </Button>
                      <Button type="button" size="sm" variant="outline" disabled={monitoramento.recomendacao !== "Pausar" || adocao.estado !== "Em andamento"} className="rounded-xl border-amber-300 text-amber-900" onClick={() => onControlar(rollout, "Pausar")}>
                        Pausar
                      </Button>
                      <Button type="button" size="sm" variant="outline" disabled={monitoramento.recomendacao !== "Revogar" || adocao.estado === "Revogada"} className="rounded-xl border-rose-300 text-rose-900" onClick={() => onControlar(rollout, "Revogar")}>
                        Revogar
                      </Button>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-amber-900">{adocao.motivoEstado}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="mt-3 text-[11px] font-semibold text-cyan-800">
        A adoção não alcança equipes, clientes, políticas ou sistemas reais.
      </p>
    </section>
  );
}

function RevisaoEficaciaCicloVidaPoliticas({
  rollouts,
  modo,
  onControlar,
}: {
  rollouts: RolloutsExperimentosSinteticos;
  modo: "resumo" | "detalhado";
  onControlar: ControlarAdocaoPolitica;
}) {
  const resumo = calcularResumoRevisoesCicloVidaPoliticasSinteticas(rollouts);
  const politicas = Object.values(rollouts).filter((rollout) => rollout.adocaoPolitica);
  const visiveis = modo === "resumo" ? politicas.slice(0, 1) : politicas;
  const faixas: FaixaEficaciaPoliticaSintetica[] = [
    "Eficácia sustentada",
    "Atenção de eficácia",
    "Deterioração crítica",
  ];
  const decisoes: DecisaoOwnerCicloVidaPoliticaSintetica[] = [
    "Manter",
    "Ajustar",
    "Aposentar",
  ];

  return (
    <section
      className="mt-4 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-rose-50 p-4"
      aria-label="Revisão periódica de eficácia e ciclo de vida das políticas"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-800">
            <RefreshCcw className="size-4" /> Ciclos fictícios e deterioração explicável
          </p>
          <h4 className="mt-1 text-sm font-semibold">
            Revisão periódica de eficácia e ciclo de vida
          </h4>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Compare aderência e impacto projetado, acompanhe a eficácia por ciclo e decida
            manter, ajustar ou aposentar sem produzir qualquer efeito real.
          </p>
        </div>
        <Badge className="w-fit bg-indigo-700 text-white hover:bg-indigo-700">
          Decisão exclusiva do owner
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-5">
        <IndicadorPlaybook rotulo="Políticas revisadas" valor={String(resumo.politicasRevisadas)} classe="bg-indigo-100 text-indigo-900" />
        <IndicadorPlaybook rotulo="Ciclos fictícios" valor={String(resumo.ciclosRegistrados)} classe="bg-cyan-100 text-cyan-900" />
        <IndicadorPlaybook rotulo="Deteriorações" valor={String(resumo.deterioracoes)} classe="bg-rose-100 text-rose-900" />
        <IndicadorPlaybook rotulo="Em ajuste" valor={String(resumo.emAjuste)} classe="bg-amber-100 text-amber-900" />
        <IndicadorPlaybook rotulo="Aposentadas" valor={String(resumo.aposentadas)} classe="bg-slate-200 text-slate-900" />
      </div>

      {visiveis.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-indigo-300 bg-white p-4 text-center">
          <p className="text-sm font-semibold">Nenhuma política adotada disponível</p>
          <p className="mt-1 text-xs text-[#587076]">
            Promova e adote uma política fictícia antes de iniciar sua revisão periódica.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-3">
          {visiveis.map((rollout) => {
            const adocao = rollout.adocaoPolitica!;
            const revisao = calcularRevisaoCicloVidaPoliticaSintetica(rollout);
            const historico = adocao.revisoesEficacia ?? [];
            const ultima = historico.at(-1);
            const aposentada = adocao.estadoCicloVida === "Aposentada";
            return (
              <article key={rollout.id} className="rounded-xl border border-indigo-200 bg-white p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-800">
                      {rollout.responsavel} · política {adocao.politicaVersao}
                    </p>
                    <h5 className="mt-1 text-sm font-semibold">{rollout.titulo}</h5>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge className="bg-indigo-100 text-indigo-900 hover:bg-indigo-100">
                      Ciclo de vida: {adocao.estadoCicloVida ?? "Ativa"}
                    </Badge>
                    <Badge className="bg-violet-100 text-violet-900 hover:bg-violet-100">
                      Recomendação: {revisao.recomendacao ?? "Aguardando ciclo"}
                    </Badge>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-5">
                  <IndicadorPlaybook rotulo="Ciclos revisados" valor={String(revisao.ciclosRevisados)} classe="bg-indigo-50 text-indigo-900" />
                  <IndicadorPlaybook rotulo="Aderência média" valor={revisao.aderenciaMedia === null ? "Aguardando" : `${revisao.aderenciaMedia}%`} classe="bg-cyan-50 text-cyan-900" />
                  <IndicadorPlaybook rotulo="Impacto projetado" valor={`${revisao.impactoProjetado}%`} classe="bg-emerald-50 text-emerald-900" />
                  <IndicadorPlaybook rotulo="Impacto médio" valor={revisao.impactoMedio === null ? "Aguardando" : `${revisao.impactoMedio}%`} classe="bg-amber-50 text-amber-900" />
                  <IndicadorPlaybook rotulo="Deteriorações" valor={String(revisao.deterioracoes)} classe="bg-rose-50 text-rose-900" />
                </div>

                <p className="mt-3 rounded-xl bg-indigo-50 px-3 py-2 text-xs leading-5 text-indigo-950">
                  <strong>Leitura explicável:</strong> {revisao.explicacao}
                </p>

                <div className="mt-3 grid gap-3 lg:grid-cols-2">
                  <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-3">
                    <p className="text-xs font-semibold text-cyan-950">Registrar próximo ciclo fictício</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {faixas.map((faixa) => (
                        <Button
                          key={faixa}
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={aposentada}
                          className="h-auto whitespace-normal rounded-xl text-left text-xs"
                          onClick={() => onControlar(rollout, { tipo: "Registrar revisão", faixa })}
                        >
                          {faixa}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                    <p className="text-xs font-semibold text-amber-950">Decisão simulada do owner</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {decisoes.map((decisao) => (
                        <Button
                          key={decisao}
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={aposentada || revisao.recomendacao !== decisao}
                          className="rounded-xl text-xs"
                          onClick={() =>
                            onControlar(rollout, { tipo: "Decidir ciclo de vida", decisao })
                          }
                        >
                          {decisao}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs font-semibold">Eficácia fictícia por ciclo</p>
                  {historico.length === 0 ? (
                    <p className="mt-1 text-xs text-[#587076]">Nenhum ciclo registrado.</p>
                  ) : (
                    <div className="mt-2 grid gap-2">
                      {historico.map((ciclo) => (
                        <p key={ciclo.ciclo} className="rounded-lg bg-white p-2 text-xs leading-5 text-[#587076]">
                          <strong>Ciclo {ciclo.ciclo} · {ciclo.faixa}</strong> — aderência {ciclo.aderenciaObservada ?? "aguardando"}%; impacto {ciclo.impactoObservado}% versus {ciclo.impactoProjetado}% projetado ({ciclo.diferencaImpacto >= 0 ? "+" : ""}{ciclo.diferencaImpacto} p.p.). {ciclo.explicacao}
                        </p>
                      ))}
                    </div>
                  )}
                  {ultima?.deterioracaoDetectada ? (
                    <p className="mt-2 text-xs font-semibold text-rose-800">
                      Deterioração detectada de forma explicável neste ciclo.
                    </p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="mt-3 text-[11px] font-semibold text-indigo-800">
        Revisões, recomendações e decisões existem apenas nesta sessão; nenhuma política real é alterada.
      </p>
    </section>
  );
}

function PlanejamentoAjusteSucessaoPoliticas({
  rollouts,
  modo,
  onControlar,
}: {
  rollouts: RolloutsExperimentosSinteticos;
  modo: "resumo" | "detalhado";
  onControlar: ControlarAdocaoPolitica;
}) {
  const resumo = calcularResumoPropostasAjustePoliticasSinteticas(rollouts);
  const politicas = Object.values(rollouts).filter((rollout) => rollout.adocaoPolitica);
  const visiveis = modo === "resumo" ? politicas.slice(0, 1) : politicas;
  const decisoes: DecisaoOwnerPropostaAjustePoliticaSintetica[] = [
    "Aprovar",
    "Rejeitar",
    "Retirar",
  ];
  const corEstado: Record<string, string> = {
    "Em avaliação": "bg-amber-100 text-amber-900 hover:bg-amber-100",
    Aprovada: "bg-emerald-100 text-emerald-900 hover:bg-emerald-100",
    Rejeitada: "bg-rose-100 text-rose-900 hover:bg-rose-100",
    Retirada: "bg-slate-200 text-slate-900 hover:bg-slate-200",
  };

  return (
    <section
      className="mt-4 rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-violet-50 p-4"
      aria-label="Planejamento de ajuste, versionamento e sucessão das políticas"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-teal-800">
            <GitCompareArrows className="size-4" /> Versão sucessora e transição controlada
          </p>
          <h4 className="mt-1 text-sm font-semibold">
            Planejamento de ajuste, versionamento e sucessão
          </h4>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Compare a política vigente com a proposta ajustada, avalie impacto e riscos fictícios
            e registre a decisão do owner sem substituir qualquer política real.
          </p>
        </div>
        <Badge className="w-fit whitespace-nowrap bg-teal-700 text-white hover:bg-teal-700">
          Fail-closed
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-6">
        <IndicadorPlaybook rotulo="Propostas" valor={String(resumo.propostas)} classe="bg-teal-100 text-teal-900" />
        <IndicadorPlaybook rotulo="Em avaliação" valor={String(resumo.emAvaliacao)} classe="bg-amber-100 text-amber-900" />
        <IndicadorPlaybook rotulo="Aprovadas" valor={String(resumo.aprovadas)} classe="bg-emerald-100 text-emerald-900" />
        <IndicadorPlaybook rotulo="Rejeitadas" valor={String(resumo.rejeitadas)} classe="bg-rose-100 text-rose-900" />
        <IndicadorPlaybook rotulo="Retiradas" valor={String(resumo.retiradas)} classe="bg-slate-200 text-slate-900" />
        <IndicadorPlaybook rotulo="Transições simuladas" valor={String(resumo.transicoesSimuladas)} classe="bg-violet-100 text-violet-900" />
      </div>

      {visiveis.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-teal-300 bg-white p-4 text-center">
          <p className="text-sm font-semibold">Nenhuma política disponível para ajuste</p>
          <p className="mt-1 text-xs text-[#587076]">
            Uma política adotada precisa chegar ao estado Em ajuste antes de propor sua sucessão.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-3">
          {visiveis.map((rollout) => {
            const adocao = rollout.adocaoPolitica!;
            const proposta = adocao.propostaAjuste;
            const comparacao = calcularComparacaoPropostaAjustePoliticaSintetica(rollout);
            const podePreparar = adocao.estadoCicloVida === "Em ajuste" && !proposta;
            return (
              <article key={rollout.id} className="rounded-xl border border-teal-200 bg-white p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-teal-800">
                      {rollout.responsavel} · política vigente {adocao.politicaVersao}
                    </p>
                    <h5 className="mt-1 text-sm font-semibold">{rollout.titulo}</h5>
                  </div>
                  {proposta ? (
                    <Badge className={corEstado[proposta.estado]}>{proposta.estado}</Badge>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={!podePreparar}
                      className="rounded-xl border-teal-300 text-teal-900"
                      onClick={() => onControlar(rollout, { tipo: "Preparar proposta de ajuste" })}
                    >
                      Preparar proposta
                    </Button>
                  )}
                </div>

                {!proposta || !comparacao ? (
                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-[#587076]">
                    {podePreparar
                      ? "A recomendação de ajuste permite preparar uma proposta exclusivamente fictícia."
                      : "Aguardando decisão Ajustar no ciclo de vida; nenhuma proposta é criada antecipadamente."}
                  </p>
                ) : (
                  <>
                    <div className="mt-3 grid gap-3 lg:grid-cols-2">
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <p className="text-xs font-semibold">Vigente · {proposta.versaoVigente}</p>
                        <p className="mt-1 text-xs leading-5 text-[#587076]">{proposta.regraVigente}</p>
                        <p className="mt-2 text-xs font-semibold">Impacto fictício atual: {proposta.impactoAtual}%</p>
                      </div>
                      <div className="rounded-xl border border-teal-200 bg-teal-50 p-3">
                        <p className="text-xs font-semibold text-teal-950">Proposta · {proposta.versaoProposta}</p>
                        <p className="mt-1 text-xs leading-5 text-teal-900">{proposta.regraProposta}</p>
                        <p className="mt-2 text-xs font-semibold text-teal-950">
                          Impacto projetado: {proposta.impactoProjetado}% · ganho +{comparacao.ganhoProjetado} p.p.
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 grid gap-3 lg:grid-cols-2">
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                        <p className="text-xs font-semibold text-emerald-950">
                          Critérios de aprovação · {comparacao.criteriosAtendidos}/{comparacao.totalCriterios}
                        </p>
                        {proposta.criterios.map((criterio) => (
                          <p key={criterio.id} className="mt-1 text-xs leading-5 text-emerald-900">
                            {criterio.atendido ? "✓" : "—"} {criterio.descricao}
                          </p>
                        ))}
                      </div>
                      <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
                        <p className="text-xs font-semibold text-rose-950">Riscos projetados</p>
                        {proposta.riscosProjetados.map((risco) => (
                          <p key={risco} className="mt-1 text-xs leading-5 text-rose-900">• {risco}</p>
                        ))}
                      </div>
                    </div>

                    <p className="mt-3 rounded-xl bg-violet-50 px-3 py-2 text-xs leading-5 text-violet-950">
                      <strong>Leitura explicável:</strong> {comparacao.leituraExplicavel}
                    </p>

                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
                      <p className="text-xs font-semibold text-amber-950">Decisão simulada do owner</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {decisoes.map((decisao) => {
                          const permitido =
                            (decisao === "Aprovar" && proposta.estado === "Em avaliação" && comparacao.elegivel) ||
                            (decisao === "Rejeitar" && proposta.estado === "Em avaliação") ||
                            (decisao === "Retirar" && proposta.estado === "Aprovada");
                          return (
                            <Button
                              key={decisao}
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={!permitido}
                              className="rounded-xl text-xs"
                              onClick={() =>
                                onControlar(rollout, { tipo: "Decidir proposta de ajuste", decisao })
                              }
                            >
                              {decisao}
                            </Button>
                          );
                        })}
                      </div>
                    </div>

                    {proposta.transicaoSimulada ? (
                      <p className="mt-3 rounded-xl border border-violet-200 bg-violet-50 p-3 text-xs leading-5 text-violet-950">
                        <strong>Transição simulada:</strong> {proposta.transicaoSimulada.de} → {proposta.transicaoSimulada.para} · {proposta.transicaoSimulada.estado}.
                      </p>
                    ) : null}

                    <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs font-semibold">Trilha auditável da proposta</p>
                      {proposta.historicoDecisoes.length === 0 ? (
                        <p className="mt-1 text-xs text-[#587076]">Nenhuma decisão registrada.</p>
                      ) : (
                        proposta.historicoDecisoes.map((registro, indice) => (
                          <p key={`${registro.decisao}:${indice}`} className="mt-1 text-xs leading-5 text-[#587076]">
                            <strong>{registro.decisao}</strong> · {registro.justificativaExplicavel}
                          </p>
                        ))
                      )}
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}

      <p className="mt-3 text-[11px] font-semibold text-teal-800">
        Nenhuma proposta, versão ou transição altera políticas, pessoas ou sistemas reais.
      </p>
    </section>
  );
}

function ValidacaoProntidaoAtivacaoSucessoras({
  rollouts,
  modo,
  onControlar,
}: {
  rollouts: RolloutsExperimentosSinteticos;
  modo: "resumo" | "detalhado";
  onControlar: ControlarAdocaoPolitica;
}) {
  const resumo = calcularResumoValidacoesSucessorasPoliticasSinteticas(rollouts);
  const propostas = Object.values(rollouts).filter(
    (rollout) => rollout.adocaoPolitica?.propostaAjuste,
  );
  const visiveis = modo === "resumo" ? propostas.slice(0, 1) : propostas;
  const faixas: FaixaCicloValidacaoSucessoraSintetica[] = [
    "Dentro dos limites",
    "Atenção",
    "Risco crítico",
  ];
  const decisoes: DecisaoOwnerValidacaoSucessoraSintetica[] = [
    "Ativar",
    "Adiar",
    "Reverter",
  ];
  const corEstado: Record<string, string> = {
    "Em validação": "bg-cyan-100 text-cyan-900 hover:bg-cyan-100",
    "Pronta para ativação": "bg-emerald-100 text-emerald-900 hover:bg-emerald-100",
    Adiada: "bg-amber-100 text-amber-900 hover:bg-amber-100",
    Revertida: "bg-rose-100 text-rose-900 hover:bg-rose-100",
  };

  return (
    <section
      className="mt-4 rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50 via-white to-emerald-50 p-4"
      aria-label="Validação sucessora e prontidão para ativação"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-sky-800">
            <ShieldCheck className="size-4" /> Ciclos fictícios e decisão auditável
          </p>
          <h4 className="mt-1 text-sm font-semibold">
            Validação da política sucessora e prontidão para ativação
          </h4>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Compare política vigente e sucessora, monitore limites de risco e registre a decisão
            simulada do owner entre ativar, adiar ou reverter.
          </p>
        </div>
        <Badge className="w-fit whitespace-nowrap bg-sky-700 text-white hover:bg-sky-700">
          Sem ativação real
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-5">
        <IndicadorPlaybook rotulo="Validações" valor={String(resumo.validacoes)} classe="bg-sky-100 text-sky-900" />
        <IndicadorPlaybook rotulo="Ciclos fictícios" valor={String(resumo.ciclos)} classe="bg-cyan-100 text-cyan-900" />
        <IndicadorPlaybook rotulo="Prontas" valor={String(resumo.prontas)} classe="bg-emerald-100 text-emerald-900" />
        <IndicadorPlaybook rotulo="Adiadas" valor={String(resumo.adiadas)} classe="bg-amber-100 text-amber-900" />
        <IndicadorPlaybook rotulo="Revertidas" valor={String(resumo.revertidas)} classe="bg-rose-100 text-rose-900" />
      </div>

      {visiveis.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-sky-300 bg-white p-4 text-center">
          <p className="text-sm font-semibold">Nenhuma sucessora aprovada para validação</p>
          <p className="mt-1 text-xs text-[#587076]">
            A validação só pode começar após a aprovação simulada de uma proposta sucessora.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-3">
          {visiveis.map((rollout) => {
            const proposta = rollout.adocaoPolitica!.propostaAjuste!;
            const validacao = proposta.validacaoSucessora;
            const prontidao = calcularProntidaoAtivacaoSucessoraPoliticaSintetica(rollout);
            const podeIniciar = proposta.estado === "Aprovada" && !validacao;
            return (
              <article key={rollout.id} className="rounded-xl border border-sky-200 bg-white p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-sky-800">
                      {proposta.versaoVigente} vigente · {proposta.versaoProposta} sucessora
                    </p>
                    <h5 className="mt-1 text-sm font-semibold">{rollout.titulo}</h5>
                  </div>
                  {validacao ? (
                    <Badge className={corEstado[validacao.estado]}>{validacao.estado}</Badge>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={!podeIniciar}
                      className="rounded-xl border-sky-300 text-sky-900"
                      onClick={() => onControlar(rollout, { tipo: "Iniciar validação sucessora" })}
                    >
                      Iniciar validação
                    </Button>
                  )}
                </div>

                {!validacao || !prontidao ? (
                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-[#587076]">
                    {podeIniciar
                      ? "A proposta aprovada está elegível para ciclos exclusivamente fictícios."
                      : "Aguardando aprovação simulada; nenhuma validação foi iniciada."}
                  </p>
                ) : (
                  <>
                    <div className="mt-3 grid gap-3 lg:grid-cols-2">
                      <div className="rounded-xl border border-sky-200 bg-sky-50 p-3">
                        <p className="text-xs font-semibold text-sky-950">Comparação por ciclo</p>
                        {validacao.ciclos.length === 0 ? (
                          <p className="mt-1 text-xs text-sky-900">Nenhum ciclo registrado.</p>
                        ) : (
                          validacao.ciclos.map((ciclo) => (
                            <p key={ciclo.ciclo} className="mt-2 text-xs leading-5 text-sky-900">
                              <strong>Ciclo {ciclo.ciclo} · {ciclo.faixa}</strong> — vigente {ciclo.eficaciaVigente}% versus sucessora {ciclo.eficaciaSucessora}% ({ciclo.ganhoSucessora >= 0 ? "+" : ""}{ciclo.ganhoSucessora} p.p.). {ciclo.explicacao}
                            </p>
                          ))
                        )}
                      </div>
                      <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
                        <p className="text-xs font-semibold text-rose-950">Limites de risco</p>
                        {validacao.limitesRisco.map((limite) => (
                          <p key={limite} className="mt-1 text-xs leading-5 text-rose-900">• {limite}</p>
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                      <p className="text-xs font-semibold text-emerald-950">
                        Critérios de prontidão · {prontidao.criteriosAtendidos}/{prontidao.totalCriterios}
                      </p>
                      {prontidao.criterios.map((criterio) => (
                        <p key={criterio.descricao} className="mt-1 text-xs leading-5 text-emerald-900">
                          {criterio.atendido ? "✓" : "—"} {criterio.descricao}
                        </p>
                      ))}
                      <p className="mt-2 text-xs font-semibold text-emerald-950">
                        Recomendação: {prontidao.recomendacao} · ganho médio {prontidao.ganhoMedio >= 0 ? "+" : ""}{prontidao.ganhoMedio} p.p.
                      </p>
                      <p className="mt-1 text-xs leading-5 text-emerald-900">{prontidao.explicacao}</p>
                    </div>

                    {validacao.estado === "Em validação" && validacao.ciclos.length < 3 ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {faixas.map((faixa) => (
                          <Button
                            key={faixa}
                            type="button"
                            size="sm"
                            variant="outline"
                            className="rounded-xl text-xs"
                            onClick={() => onControlar(rollout, { tipo: "Registrar ciclo sucessor", faixa })}
                          >
                            Registrar {faixa.toLocaleLowerCase("pt-BR")}
                          </Button>
                        ))}
                      </div>
                    ) : null}

                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
                      <p className="text-xs font-semibold text-amber-950">Decisão simulada do owner</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {decisoes.map((decisao) => (
                          <Button
                            key={decisao}
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={validacao.estado !== "Em validação" || decisao !== prontidao.recomendacao}
                            className="rounded-xl text-xs"
                            onClick={() => onControlar(rollout, { tipo: "Decidir validação sucessora", decisao })}
                          >
                            {decisao}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs font-semibold">Trilha auditável da validação</p>
                      {validacao.historicoDecisoes.length === 0 ? (
                        <p className="mt-1 text-xs text-[#587076]">Nenhuma decisão registrada.</p>
                      ) : (
                        validacao.historicoDecisoes.map((registro, indice) => (
                          <p key={`${registro.decisao}:${indice}`} className="mt-1 text-xs leading-5 text-[#587076]">
                            <strong>{registro.decisao}</strong> · {registro.justificativaExplicavel}
                          </p>
                        ))
                      )}
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}

      <p className="mt-3 text-[11px] font-semibold text-sky-800">
        Validações e decisões existem apenas nesta sessão; nenhuma política real é ativada ou revertida.
      </p>
    </section>
  );
}

function EncerramentoAprendizadosTransicao({ rollouts, onControlar }: {
  rollouts: RolloutsExperimentosSinteticos;
  onControlar: ControlarAdocaoPolitica;
}) {
  const avaliacoes = Object.values(rollouts).flatMap(rollout => {
    const avaliacao = calcularEncerramentoTransicaoSintetica(rollout);
    return avaliacao ? [{ rollout, ...avaliacao }] : [];
  });
  return <section aria-label="Encerramento e aprendizados das transições" className="mt-4 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4">
    <h4 className="text-base font-semibold">Encerramento e aprendizados das transições</h4>
    <p className="mt-2 text-sm">Consolide as evidências antes de concluir ou encaminhar para revisão. A decisão final é simulada e não substitui a política vigente.</p>
    {avaliacoes.length === 0 ? <p className="mt-4 rounded-xl border border-dashed border-indigo-300 bg-white p-4 text-sm">Nenhuma transição disponível para encerramento.</p> : avaliacoes.map(avaliacao => (
      <article key={avaliacao.rollout.id} className="mt-4 rounded-xl border border-indigo-200 bg-white p-4">
        <h5 className="text-sm font-semibold">{avaliacao.monitoramento.versaoVigente} → {avaliacao.monitoramento.versaoSucessora} · {avaliacao.monitoramento.estado}</h5>
        <p className="mt-2 text-sm">{avaliacao.monitoramento.resultados} resultado(s), {avaliacao.monitoramento.deterioracoes} deterioração(ões), {avaliacao.monitoramento.alertas} alerta(s).</p>
        <h6 className="mt-3 text-sm font-semibold">Critérios de conclusão</h6>
        {avaliacao.criterios.map(c => <p key={c.descricao} className="mt-1 text-sm">{c.atendido ? "✓" : "—"} {c.descricao}</p>)}
        <p className="mt-3 text-sm font-semibold">Recomendação: {avaliacao.recomendacao ?? "Aguardar"}</p>
        <p className="mt-1 text-sm">{avaliacao.explicacao}</p>
        <h6 className="mt-3 text-sm font-semibold">Aprendizados por checkpoint</h6>
        {(avaliacao.registro?.aprendizados ?? avaliacao.aprendizados).map(a => <p key={a} className="mt-2 text-sm text-[#587076]">{a}</p>)}
        <div className="mt-3 flex flex-wrap gap-2">
          {(["Concluir", "Revisar"] as const).map(decisao => <Button key={decisao} type="button" variant="outline" disabled={Boolean(avaliacao.registro) || decisao !== avaliacao.recomendacao} onClick={() => onControlar(avaliacao.rollout, { tipo: "Encerrar transição", decisao })}>{decisao} encerramento</Button>)}
        </div>
        <p className="mt-3 text-sm font-semibold">Trilha auditável do encerramento</p>
        <p className="mt-1 break-words text-sm">{avaliacao.rollout.id} · {avaliacao.registro ? `${avaliacao.registro.owner}: ${avaliacao.registro.decisao} · ${avaliacao.registro.decididoEm}. ${avaliacao.registro.justificativa}` : "Nenhuma decisão final registrada."}</p>
      </article>
    ))}
    <p className="mt-3 text-sm font-semibold text-indigo-900">Registro único em memória; política vigente, checkpoints e históricos anteriores preservados. Nenhuma ação real.</p>
  </section>;
}

function MonitoramentoResultadosTransicaoSucessoras({
  rollouts,
}: { rollouts: RolloutsExperimentosSinteticos }) {
  const monitoramentos = Object.values(rollouts).flatMap((rollout) => {
    const monitoramento = calcularMonitoramentoTransicaoSucessoraSintetica(rollout);
    return monitoramento ? [{ id: rollout.id, ...monitoramento }] : [];
  });
  return (
    <section aria-label="Monitoramento dos resultados da transição entre políticas" className="mt-4 rounded-2xl border border-cyan-200 bg-cyan-50/50 p-4">
      <h4 className="text-base font-semibold">Monitoramento dos resultados da transição</h4>
      <p className="mt-2 text-sm text-[#587076]">Compare os checkpoints fictícios. Eficácia é a aderência da sucessora; segurança considera alertas e deterioração. Nenhuma recomendação executa uma decisão.</p>
      <p className="mt-2 text-sm">Limites: continuidade sem alertas, perda contra a vigente ou deterioração; pausa com alerta ou queda; rollback com 3 alertas, perda de 10 p.p. contra a vigente ou limite violado.</p>
      {monitoramentos.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-cyan-300 bg-white p-4 text-sm">Nenhuma transição iniciada para monitorar. Declare a sucessora pronta e inicie a transição simulada no painel acima.</p>
      ) : monitoramentos.map((monitoramento) => (
        <article key={monitoramento.id} className="mt-4 rounded-xl border border-cyan-200 bg-white p-4">
          <h5 className="text-sm font-semibold">Vigente {monitoramento.versaoVigente} → sucessora {monitoramento.versaoSucessora} · {monitoramento.estado}</h5>
          <p className="mt-2 text-sm">{monitoramento.resultados} resultado(s) · Eficácia média: {monitoramento.eficaciaMedia === null ? "Sem evidência" : `${monitoramento.eficaciaMedia}%`} · {monitoramento.checkpointsSeguros} checkpoint(s) seguro(s) · {monitoramento.deterioracoes} deterioração(ões) · {monitoramento.alertas} alerta(s).</p>
          <p className="mt-1 text-sm text-[#587076]">Média simples dos checkpoints medidos, sem ponderação por público; checkpoints pendentes não entram no cálculo.</p>
          <div className="mt-3 grid gap-3 lg:grid-cols-3">
            {monitoramento.checkpoints.map((checkpoint) => (
              <div key={checkpoint.checkpointId} className="rounded-xl border border-slate-200 p-3">
                <p className="text-sm font-semibold">{checkpoint.titulo} · público fictício {checkpoint.percentualPublico}%</p>
                <p className="mt-2 text-sm">{checkpoint.explicacao}</p>
                <p className="mt-2 text-sm font-semibold">{!checkpoint.resultado ? "Pendente" : checkpoint.deterioracao ? "Deterioração detectada" : "Sem deterioração detectada"}</p>
                <p className="mt-2 text-sm">Decisão do owner: {checkpoint.decisaoOwner?.decisao ?? "Não registrada"}</p>
                {checkpoint.decisaoOwner ? <p className="mt-1 text-sm text-[#587076]">{checkpoint.decisaoOwner.justificativaExplicavel}</p> : null}
                <p className="mt-2 break-all text-xs text-[#587076]">Trilha: {monitoramento.id} / {checkpoint.checkpointId} · {checkpoint.resultado?.registradoEm ?? "Sem evidência"}</p>
              </div>
            ))}
          </div>
        </article>
      ))}
      <p className="mt-3 text-sm font-semibold text-cyan-900">Política vigente preservada. Monitoramento somente nesta sessão; continuidade, pausa e rollback permanecem nos controles do owner, sem ações reais.</p>
    </section>
  );
}

function AtivacaoControladaTransicaoSucessoras({
  rollouts,
  modo,
  onControlar,
}: {
  rollouts: RolloutsExperimentosSinteticos;
  modo: "resumo" | "detalhado";
  onControlar: ControlarAdocaoPolitica;
}) {
  const resumo = calcularResumoAtivacoesControladasSucessorasSinteticas(rollouts);
  const sucessoras = Object.values(rollouts).filter(
    (rollout) => rollout.adocaoPolitica?.propostaAjuste?.validacaoSucessora,
  );
  const visiveis = modo === "resumo" ? sucessoras.slice(0, 1) : sucessoras;
  const faixas: FaixaCheckpointAtivacaoSucessoraSintetica[] = [
    "Seguro",
    "Atenção",
    "Limite violado",
  ];
  const decisoes: DecisaoOwnerAtivacaoSucessoraSintetica[] = [
    "Continuar",
    "Pausar",
    "Rollback",
  ];
  const corEstado: Record<string, string> = {
    "Em transição": "bg-cyan-100 text-cyan-900 hover:bg-cyan-100",
    Pausada: "bg-amber-100 text-amber-900 hover:bg-amber-100",
    Concluída: "bg-emerald-100 text-emerald-900 hover:bg-emerald-100",
    "Rollback concluído": "bg-rose-100 text-rose-900 hover:bg-rose-100",
  };

  return (
    <section
      className="mt-4 rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4"
      aria-label="Ativação controlada e transição das políticas sucessoras"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-800">
            <Network className="size-4" /> Checkpoints, público fictício e retorno seguro
          </p>
          <h4 className="mt-1 text-sm font-semibold">
            Ativação controlada e transição da política sucessora
          </h4>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Simule a expansão gradual entre versões, preserve a política vigente e decida
            continuar, pausar ou executar rollback sem produzir efeitos reais.
          </p>
        </div>
        <Badge className="w-fit whitespace-nowrap bg-blue-700 text-white hover:bg-blue-700">
          Vigente sempre preservada
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-5">
        <IndicadorPlaybook rotulo="Ativações simuladas" valor={String(resumo.ativacoes)} classe="bg-blue-100 text-blue-900" />
        <IndicadorPlaybook rotulo="Checkpoints concluídos" valor={String(resumo.checkpointsConcluidos)} classe="bg-cyan-100 text-cyan-900" />
        <IndicadorPlaybook rotulo="Pausadas" valor={String(resumo.pausadas)} classe="bg-amber-100 text-amber-900" />
        <IndicadorPlaybook rotulo="Concluídas" valor={String(resumo.concluidas)} classe="bg-emerald-100 text-emerald-900" />
        <IndicadorPlaybook rotulo="Rollbacks" valor={String(resumo.rollbacks)} classe="bg-rose-100 text-rose-900" />
      </div>

      {visiveis.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-blue-300 bg-white p-4 text-center">
          <p className="text-sm font-semibold">Nenhuma sucessora pronta para transição</p>
          <p className="mt-1 text-xs text-[#587076]">
            A ativação simulada só começa após a validação declarar a sucessora pronta.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-3">
          {visiveis.map((rollout) => {
            const proposta = rollout.adocaoPolitica!.propostaAjuste!;
            const validacao = proposta.validacaoSucessora!;
            const ativacao = validacao.ativacaoControlada;
            const governanca = calcularGovernancaAtivacaoSucessoraSintetica(rollout);
            const podeIniciar = validacao.estado === "Pronta para ativação" && !ativacao;
            return (
              <article key={rollout.id} className="rounded-xl border border-blue-200 bg-white p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-800">
                      {proposta.versaoVigente} preservada · {proposta.versaoProposta} em transição
                    </p>
                    <h5 className="mt-1 text-sm font-semibold">{rollout.titulo}</h5>
                  </div>
                  {ativacao ? (
                    <Badge className={corEstado[ativacao.estado]}>{ativacao.estado}</Badge>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={!podeIniciar}
                      className="rounded-xl border-blue-300 text-blue-900"
                      onClick={() => onControlar(rollout, { tipo: "Iniciar ativação controlada" })}
                    >
                      Iniciar transição
                    </Button>
                  )}
                </div>

                {!ativacao || !governanca ? (
                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-[#587076]">
                    {podeIniciar
                      ? "A sucessora está pronta para uma ativação exclusivamente simulada."
                      : "Aguardando prontidão; nenhuma versão ou público foi alterado."}
                  </p>
                ) : (
                  <>
                    <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50 p-3">
                      <div className="flex items-center justify-between gap-3 text-xs font-semibold text-blue-950">
                        <span>Progresso da transição fictícia</span>
                        <span>{governanca.progresso}%</span>
                      </div>
                      <Progress value={governanca.progresso} className="mt-2 h-2" />
                      <p className="mt-2 text-xs text-blue-900">
                        Política vigente preservada: {ativacao.politicaVigentePreservada ? "sim" : "não"}.
                      </p>
                    </div>

                    <div className="mt-3 grid gap-2 lg:grid-cols-3">
                      {ativacao.checkpoints.map((checkpoint) => (
                        <div key={checkpoint.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                          <p className="text-xs font-semibold">{checkpoint.percentualPublico}% · {checkpoint.titulo}</p>
                          <p className="mt-1 text-xs leading-5 text-[#587076]">{checkpoint.publicoInternoFicticio}</p>
                          <Badge className={cn("mt-2", checkpoint.concluido ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-100" : checkpoint.resultado ? "bg-amber-100 text-amber-900 hover:bg-amber-100" : "bg-slate-200 text-slate-800 hover:bg-slate-200")}>
                            {checkpoint.concluido ? "Concluído" : checkpoint.resultado ? "Aguardando decisão" : "Pendente"}
                          </Badge>
                          {checkpoint.resultado ? (
                            <p className="mt-2 text-xs leading-5 text-[#587076]">
                              <strong>{checkpoint.resultado.faixa}</strong> · vigente {checkpoint.resultado.aderenciaVigente}% versus sucessora {checkpoint.resultado.aderenciaSucessora}% · {checkpoint.resultado.alertasSeguranca} alerta(s). {checkpoint.resultado.explicacao}
                            </p>
                          ) : null}
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 grid gap-3 lg:grid-cols-2">
                      <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
                        <p className="text-xs font-semibold text-rose-950">Limites de segurança</p>
                        {ativacao.limitesSeguranca.map((limite) => (
                          <p key={limite} className="mt-1 text-xs leading-5 text-rose-900">• {limite}</p>
                        ))}
                      </div>
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                        <p className="text-xs font-semibold text-emerald-950">
                          Critérios do checkpoint · {governanca.criteriosAtendidos}/{governanca.totalCriterios}
                        </p>
                        {governanca.criterios.map((criterio) => (
                          <p key={criterio.descricao} className="mt-1 text-xs leading-5 text-emerald-900">
                            {criterio.atendido ? "✓" : "—"} {criterio.descricao}
                          </p>
                        ))}
                        <p className="mt-2 text-xs font-semibold text-emerald-950">
                          Recomendação: {governanca.recomendacao ?? "Aguardar checkpoint"}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-emerald-900">{governanca.explicacao}</p>
                      </div>
                    </div>

                    {ativacao.estado === "Em transição" && governanca.checkpointAtual && !governanca.checkpointAtual.resultado ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {faixas.map((faixa) => (
                          <Button
                            key={faixa}
                            type="button"
                            size="sm"
                            variant="outline"
                            className="rounded-xl text-xs"
                            onClick={() => onControlar(rollout, { tipo: "Registrar checkpoint de ativação", faixa })}
                          >
                            Registrar {faixa.toLocaleLowerCase("pt-BR")}
                          </Button>
                        ))}
                      </div>
                    ) : null}

                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
                      <p className="text-xs font-semibold text-amber-950">Decisão simulada do owner</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {decisoes.map((decisao) => (
                          <Button
                            key={decisao}
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={ativacao.estado !== "Em transição" || decisao !== governanca.recomendacao}
                            className="rounded-xl text-xs"
                            onClick={() => onControlar(rollout, { tipo: "Decidir ativação controlada", decisao })}
                          >
                            {decisao}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs font-semibold">Trilha auditável da transição</p>
                      {ativacao.historicoDecisoes.length === 0 ? (
                        <p className="mt-1 text-xs text-[#587076]">Nenhuma decisão registrada.</p>
                      ) : (
                        ativacao.historicoDecisoes.map((registro, indice) => (
                          <p key={`${registro.checkpointId}:${indice}`} className="mt-1 text-xs leading-5 text-[#587076]">
                            <strong>{registro.decisao}</strong> · {registro.justificativaExplicavel}
                          </p>
                        ))
                      )}
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}

      <p className="mt-3 text-[11px] font-semibold text-blue-800">
        Toda transição, pausa e rollback existe apenas nesta sessão; nenhuma versão ou pessoa real é afetada.
      </p>
    </section>
  );
}

function CatalogoAprendizadosPoliticas({
  rollouts,
  modo,
  onRegistrarDecisao,
}: {
  rollouts: RolloutsExperimentosSinteticos;
  modo: "resumo" | "detalhado";
  onRegistrarDecisao: RegistrarDecisaoPoliticaAprendizado;
}) {
  const catalogo = calcularCatalogoAprendizadosSinteticos(rollouts);
  const trilha = calcularTrilhaPoliticasAprendizadoSinteticas(rollouts);
  const itensVisiveis = modo === "resumo" ? catalogo.slice(0, 1) : catalogo;
  const trilhaVisivel = modo === "resumo" ? trilha.slice(-2) : trilha;
  const elegiveis = catalogo.filter((item) => item.elegivel).length;
  const promovidos = catalogo.filter((item) => item.estadoPolitica === "Promovido").length;
  const altoImpacto = catalogo.filter((item) => item.nivelImpacto === "Alto").length;
  const corEstado: Record<string, string> = {
    "Em avaliação": "bg-slate-100 text-slate-800 hover:bg-slate-100",
    Promovido: "bg-emerald-100 text-emerald-900 hover:bg-emerald-100",
    Rejeitado: "bg-rose-100 text-rose-900 hover:bg-rose-100",
    Retirado: "bg-amber-100 text-amber-900 hover:bg-amber-100",
  };

  return (
    <section
      className="mt-4 rounded-2xl border border-fuchsia-200 bg-gradient-to-br from-fuchsia-50 via-white to-orange-50 p-4"
      aria-label="Catálogo de aprendizados e políticas comerciais"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-fuchsia-800">
            <Award className="size-4" /> Elegibilidade explicável e versionamento
          </p>
          <h4 className="mt-1 text-sm font-semibold">
            Catálogo de aprendizados e políticas comerciais
          </h4>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Revise evidências, critérios e impacto fictício antes de promover, rejeitar ou retirar
            um aprendizado. Toda decisão exige ação humana e permanece nesta sessão.
          </p>
        </div>
        <Badge className="w-fit bg-fuchsia-700 text-white hover:bg-fuchsia-700">
          Owner decide
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
        <IndicadorPlaybook rotulo="Aprendizados catalogados" valor={String(catalogo.length)} classe="bg-fuchsia-100 text-fuchsia-900" />
        <IndicadorPlaybook rotulo="Elegíveis" valor={String(elegiveis)} classe="bg-cyan-100 text-cyan-900" />
        <IndicadorPlaybook rotulo="Políticas promovidas" valor={String(promovidos)} classe="bg-emerald-100 text-emerald-900" />
        <IndicadorPlaybook rotulo="Alto impacto projetado" valor={String(altoImpacto)} classe="bg-orange-100 text-orange-900" />
      </div>

      {itensVisiveis.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-fuchsia-300 bg-white p-4 text-center">
          <p className="text-sm font-semibold">Nenhum aprendizado catalogado</p>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Registre resultados fictícios nas etapas para gerar a primeira versão elegível.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-3">
          {itensVisiveis.map((item) => {
            const rollout = rollouts[item.rolloutId];
            const podeRetirar = item.estadoPolitica === "Promovido";
            return (
              <article key={item.rolloutId} className="rounded-xl border border-fuchsia-200 bg-white p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-fuchsia-800">
                      {item.responsavel} · versão {item.versao}
                    </p>
                    <h5 className="mt-1 text-sm font-semibold">{item.titulo}</h5>
                  </div>
                  <Badge className={corEstado[item.estadoPolitica]}>{item.estadoPolitica}</Badge>
                </div>

                <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_0.8fr]">
                  <div>
                    <p className="text-xs font-semibold">Critérios explicáveis de elegibilidade</p>
                    <div className="mt-2 grid gap-2">
                      {item.criterios.map((criterio) => (
                        <p
                          key={criterio.rotulo}
                          className={cn(
                            "rounded-lg px-3 py-2 text-xs",
                            criterio.atendido
                              ? "bg-emerald-50 text-emerald-900"
                              : "bg-rose-50 text-rose-900",
                          )}
                        >
                          {criterio.atendido ? "Atendido" : "Não atendido"} · {criterio.rotulo}
                        </p>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl bg-orange-50 p-3 text-xs leading-5 text-orange-950">
                    <p className="font-semibold">Projeção de impacto fictícia</p>
                    <p className="mt-1">{item.impactoProjetado}</p>
                    <p className="mt-2">
                      <strong>Elegibilidade:</strong> {item.elegivel ? "Aprovada" : "Bloqueada"}
                    </p>
                    <p>
                      <strong>Recomendação rastreada:</strong> {item.recomendacao}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2" aria-label={`Decisão de política para ${item.responsavel}`}>
                  <Button
                    type="button"
                    size="sm"
                    disabled={!item.elegivel}
                    className="rounded-xl bg-emerald-700 text-white hover:bg-emerald-800"
                    onClick={() => onRegistrarDecisao(rollout, "Promover")}
                  >
                    Promover
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="rounded-xl border-rose-300 text-rose-800"
                    onClick={() => onRegistrarDecisao(rollout, "Rejeitar")}
                  >
                    Rejeitar
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={!podeRetirar}
                    className="rounded-xl border-amber-300 text-amber-900"
                    onClick={() => onRegistrarDecisao(rollout, "Retirar")}
                  >
                    Retirar
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-4 rounded-xl border border-violet-200 bg-violet-50 p-3">
        <h5 className="text-xs font-semibold text-violet-950">Trilha auditável das políticas</h5>
        {trilhaVisivel.length > 0 ? (
          <div className="mt-2 grid gap-2">
            {trilhaVisivel.map((registro) => (
              <div key={registro.id} className="rounded-lg bg-white p-3 text-xs leading-5">
                <strong>{registro.decisao} · {registro.responsavel} · {registro.versao}</strong>
                <p className="text-[#587076]">{registro.justificativaExplicavel}</p>
                <p className="text-[#587076]">{registro.impactoProjetado}</p>
                <p className="font-semibold text-violet-900">{registro.decididoEm}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Nenhuma decisão de política registrada nesta sessão.
          </p>
        )}
      </div>

      <p className="mt-3 text-[11px] font-semibold text-fuchsia-800">
        Nenhuma política é publicada, aplicada ou retirada de sistemas reais.
      </p>
    </section>
  );
}

function HistoricoDecisoesAprendizadoCruzado({
  rollouts,
  modo,
  onSimularReaplicacao,
}: {
  rollouts: RolloutsExperimentosSinteticos;
  modo: "resumo" | "detalhado";
  onSimularReaplicacao: SimularReaplicacaoAprendizadoRollout;
}) {
  const historico = calcularHistoricoDecisoesRolloutsSinteticos(rollouts);
  const aprendizado = calcularAprendizadoCruzadoRolloutsSinteticos(rollouts);
  const historicoVisivel = modo === "resumo" ? historico.slice(-2) : historico;
  const destinos = aprendizado.fonteRecomendada
    ? Object.values(rollouts).filter((item) => item.id !== aprendizado.fonteRecomendada?.rolloutId)
    : [];

  return (
    <section
      className="mt-4 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-emerald-50 p-4"
      aria-label="Histórico de decisões e aprendizado cruzado"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-800">
            <Network className="size-4" /> Comparação entre experimentos
          </p>
          <h4 className="mt-1 text-sm font-semibold">
            Histórico de decisões e aprendizado cruzado
          </h4>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Rastreie resultados e recomendações fictícias, identifique padrões e simule a
            reaplicação segura sem executar qualquer ação real.
          </p>
        </div>
        <Badge className="w-fit bg-indigo-700 text-white hover:bg-indigo-700">
          Somente nesta sessão
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
        <IndicadorPlaybook rotulo="Experimentos comparados" valor={String(aprendizado.comparacoes.length)} classe="bg-indigo-100 text-indigo-900" />
        <IndicadorPlaybook rotulo="Padrões de sucesso" valor={String(aprendizado.padroes.sucesso)} classe="bg-emerald-100 text-emerald-900" />
        <IndicadorPlaybook rotulo="Pontos de atenção" valor={String(aprendizado.padroes.atencao)} classe="bg-amber-100 text-amber-900" />
        <IndicadorPlaybook rotulo="Padrões de risco" valor={String(aprendizado.padroes.risco)} classe="bg-rose-100 text-rose-900" />
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <div className="rounded-xl border border-indigo-200 bg-white p-3">
          <h5 className="text-xs font-semibold">Padrões entre experimentos</h5>
          <p className="mt-1 text-xs leading-5 text-[#587076]">{aprendizado.padroes.explicacao}</p>
          {aprendizado.comparacoes.map((item) => (
            <div key={item.rolloutId} className="mt-2 rounded-xl bg-indigo-50 p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <strong>{item.responsavel}</strong>
                <Badge className="bg-white text-indigo-900 hover:bg-white">{item.recomendacao}</Badge>
              </div>
              <p className="mt-1 text-[#587076]">
                {item.efetividadeMedia}% de efetividade média · {item.alertas} alerta(s) ·{" "}
                {item.violacoes} violação(ões)
              </p>
              <p className="mt-1 text-[#587076]">{item.explicacao}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-emerald-200 bg-white p-3">
          <h5 className="text-xs font-semibold">Simular reaplicação segura</h5>
          {aprendizado.fonteRecomendada ? (
            <>
              <p className="mt-1 text-xs leading-5 text-[#587076]">
                Fonte recomendada: {aprendizado.fonteRecomendada.responsavel} ·{" "}
                {aprendizado.fonteRecomendada.efetividadeMedia}% de efetividade média, sem
                recomendação de pausa ou reversão.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {destinos.map((destino) => (
                  <Button
                    key={destino.id}
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-auto rounded-xl border-emerald-300 text-xs"
                    onClick={() =>
                      onSimularReaplicacao(
                        rollouts[aprendizado.fonteRecomendada!.rolloutId],
                        destino,
                      )
                    }
                  >
                    Reaplicar em {destino.responsavel}
                  </Button>
                ))}
              </div>
              {destinos.length === 0 ? (
                <p className="mt-2 text-xs text-[#587076]">
                  Inclua outro rollout fictício para habilitar a simulação cruzada.
                </p>
              ) : null}
            </>
          ) : (
            <p className="mt-1 text-xs leading-5 text-[#587076]">
              Aguardando um experimento com resultados dentro dos limites para recomendar uma
              fonte segura.
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-cyan-200 bg-cyan-50 p-3">
        <h5 className="text-xs font-semibold text-cyan-950">Trilha explicável das recomendações</h5>
        {historicoVisivel.length > 0 ? (
          <div className="mt-2 grid gap-2">
            {historicoVisivel.map((registro) => (
              <div key={registro.id} className="rounded-xl bg-white p-3 text-xs leading-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong>{registro.responsavel} · {registro.etapa}</strong>
                  <Badge className="bg-cyan-100 text-cyan-900 hover:bg-cyan-100">
                    {registro.recomendacao}
                  </Badge>
                </div>
                <p className="mt-1 text-[#587076]">
                  {registro.faixa} · {registro.efetividade}% · {registro.explicacao}
                </p>
                <p className="mt-1 font-semibold text-cyan-900">{registro.registradoEm}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Nenhuma decisão de resultado registrada nesta sessão.
          </p>
        )}
      </div>

      {Object.values(rollouts)
        .filter((item) => item.aprendizadoReaplicado)
        .map((item) => (
          <p key={item.id} className="mt-3 rounded-xl bg-emerald-100 px-3 py-2 text-xs text-emerald-950" aria-live="polite">
            <strong>Reaplicação simulada em {item.responsavel}:</strong>{" "}
            {item.aprendizadoReaplicado?.criterioPreservado}
          </p>
        ))}

      <p className="mt-3 text-[11px] font-semibold text-indigo-800">
        A simulação não altera clientes, campanhas, sistemas externos ou decisões reais.
      </p>
    </section>
  );
}

function MonitoramentoResultadosRollout({
  rollout,
  onRegistrarResultado,
}: {
  rollout: RolloutExperimentoSintetico;
  onRegistrarResultado: RegistrarResultadoEtapaRollout;
}) {
  const monitoramento = calcularMonitoramentoResultadosRolloutSintetico(rollout);
  const faixas: FaixaResultadoEtapaRolloutSintetico[] = [
    "Dentro do limite",
    "Atenção",
    "Limite violado",
  ];
  const corRecomendacao = {
    Continuar: "bg-emerald-100 text-emerald-900 hover:bg-emerald-100",
    Pausar: "bg-amber-100 text-amber-900 hover:bg-amber-100",
    Reverter: "bg-rose-100 text-rose-900 hover:bg-rose-100",
  } as const;
  const corFaixa: Record<FaixaResultadoEtapaRolloutSintetico, string> = {
    "Dentro do limite": "border-emerald-300 bg-emerald-50 text-emerald-900",
    Atenção: "border-amber-300 bg-amber-50 text-amber-900",
    "Limite violado": "border-rose-300 bg-rose-50 text-rose-900",
  };

  return (
    <section
      className="mt-5 rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-cyan-50 p-4"
      aria-label={`Monitoramento dos resultados do rollout de ${rollout.responsavel}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-violet-800">
            <BarChart3 className="size-4" /> Evidências fictícias por etapa
          </p>
          <h5 className="mt-1 text-sm font-semibold">
            Monitoramento de resultados e aprendizado
          </h5>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Compare cada resultado fictício com o limite de 80%, entenda os desvios e preserve a
            decisão humana antes de continuar, pausar ou reverter.
          </p>
        </div>
        <Badge className={corRecomendacao[monitoramento.recomendacao]}>
          Recomendação: {monitoramento.recomendacao}
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
        <IndicadorPlaybook
          rotulo="Resultados registrados"
          valor={String(monitoramento.resultadosRegistrados)}
          classe="bg-violet-100 text-violet-900"
        />
        <IndicadorPlaybook
          rotulo="Efetividade média"
          valor={
            monitoramento.efetividadeMedia === null
              ? "Aguardando"
              : `${monitoramento.efetividadeMedia}%`
          }
          classe="bg-cyan-100 text-cyan-900"
        />
        <IndicadorPlaybook
          rotulo="Alertas simulados"
          valor={String(monitoramento.alertasSeguranca)}
          classe="bg-orange-100 text-orange-900"
        />
        <IndicadorPlaybook
          rotulo="Limites violados"
          valor={String(monitoramento.violacoes)}
          classe="bg-rose-100 text-rose-900"
        />
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        {rollout.etapas.map((etapa) => (
          <article key={etapa.id} className="rounded-xl border border-violet-200 bg-white p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold">{etapa.titulo}</p>
                <p className="mt-1 text-[11px] text-[#587076]">
                  Limite fictício: 80% · público {etapa.percentualPublico}%
                </p>
              </div>
              <Badge
                className={
                  etapa.resultado
                    ? corFaixa[etapa.resultado.faixa]
                    : "bg-slate-100 text-slate-700 hover:bg-slate-100"
                }
              >
                {etapa.resultado?.faixa ?? (etapa.concluida ? "Aguardando resultado" : "Pendente")}
              </Badge>
            </div>

            {etapa.resultado ? (
              <div className="mt-3 rounded-xl bg-[#f8f7f3] p-3 text-xs leading-5 text-[#587076]">
                <strong className="text-[#123f47]">
                  {etapa.resultado.efetividade}% · desvio{" "}
                  {etapa.resultado.desvioDoLimite > 0 ? "+" : ""}
                  {etapa.resultado.desvioDoLimite} p.p.
                </strong>
                <p>{etapa.resultado.leituraExplicavel}</p>
              </div>
            ) : null}

            <div className="mt-3 grid gap-2">
              {faixas.map((faixa) => (
                <Button
                  key={faixa}
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!etapa.concluida}
                  className={cn(
                    "h-auto min-h-9 justify-start whitespace-normal rounded-xl text-left text-xs",
                    etapa.resultado?.faixa === faixa ? corFaixa[faixa] : "",
                  )}
                  aria-label={`Registrar ${faixa.toLocaleLowerCase("pt-BR")} em ${etapa.titulo} do rollout de ${rollout.responsavel}`}
                  onClick={() => onRegistrarResultado(rollout, etapa.id, faixa)}
                >
                  {faixa}
                </Button>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <div className="rounded-xl border border-violet-200 bg-violet-50 p-3 text-xs leading-5 text-violet-950">
          <p className="flex items-center gap-2 font-semibold">
            <Lightbulb className="size-4" /> Aprendizado consolidado
          </p>
          <p className="mt-1">{monitoramento.aprendizadoConsolidado}</p>
        </div>
        <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-3 text-xs leading-5 text-cyan-950">
          <p className="flex items-center gap-2 font-semibold">
            <TriangleAlert className="size-4" /> Por que esta recomendação
          </p>
          <p className="mt-1">{monitoramento.explicacaoRecomendacao}</p>
        </div>
      </div>

      <p className="mt-3 text-[11px] font-semibold text-violet-800">
        A recomendação é simulada e não avança, pausa ou reverte automaticamente o rollout.
      </p>
    </section>
  );
}

function CriteriosGovernancaRollout({
  titulo,
  itens,
  classe,
}: {
  titulo: string;
  itens: string[];
  classe: string;
}) {
  return (
    <div className={cn("rounded-xl border p-3", classe)}>
      <h5 className="text-xs font-semibold">{titulo}</h5>
      <ul className="mt-2 space-y-2 text-xs leading-5">
        {itens.map((item) => (
          <li key={item} className="flex gap-2">
            <span aria-hidden="true">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CartaoExperimentoPlaybook({
  experimento,
  onRegistrarResultado,
}: {
  experimento: ExperimentoPlaybookSintetico;
  onRegistrarResultado: RegistrarResultadoExperimentoPlaybook;
}) {
  const [versaoA, versaoB] = experimento.versoes;
  const comparacaoConcluida = Boolean(versaoA.resultado && versaoB.resultado);
  const diferencaVersaoB = comparacaoConcluida
    ? versaoB.resultado!.efetividade - versaoA.resultado!.efetividade
    : 0;
  const hipoteseConfirmada = comparacaoConcluida && diferencaVersaoB >= 8;
  const conclusaoComparativa = comparacaoConcluida
    ? hipoteseConfirmada
      ? `Hipótese confirmada: a Versão B superou a Versão A em ${diferencaVersaoB} p.p.`
      : diferencaVersaoB > 0
        ? `Hipótese não confirmada: a Versão B avançou ${diferencaVersaoB} p.p., abaixo dos 8 p.p. esperados.`
        : `Hipótese não confirmada: a Versão A ficou ${Math.abs(diferencaVersaoB)} p.p. à frente da Versão B.`
    : null;
  return (
    <article className="overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-sm">
      <div className="border-b border-violet-100 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-violet-700">
              Experimento comparativo · {experimento.responsavel}
            </p>
            <h6 className="mt-1 text-sm font-semibold">{experimento.titulo}</h6>
          </div>
          <Badge
            className={cn(
              "w-fit",
              comparacaoConcluida
                ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-100"
                : "bg-orange-100 text-orange-900 hover:bg-orange-100",
            )}
          >
            {comparacaoConcluida ? "Comparação concluída" : "Aguardando resultados"}
          </Badge>
        </div>
        <dl className="mt-3 grid gap-2 sm:grid-cols-2">
          <ResultadoExplicavel
            rotulo="Hipótese do experimento"
            valor={experimento.hipotese}
            classe="bg-violet-50"
          />
          <ResultadoExplicavel
            rotulo="Critério fictício de sucesso"
            valor={experimento.criterioSucesso}
            classe="bg-orange-50"
          />
        </dl>
        {conclusaoComparativa ? (
          <p
            className={cn(
              "mt-3 rounded-xl p-3 text-xs font-semibold",
              hipoteseConfirmada ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900",
            )}
            aria-live="polite"
          >
            Comparação explicável: {conclusaoComparativa}
          </p>
        ) : null}
      </div>
      <div className="grid gap-4 p-4 sm:p-5 xl:grid-cols-2">
        {experimento.versoes.map((versao) => (
          <CartaoVersaoExperimento
            key={versao.id}
            experimento={experimento}
            versao={versao}
            onRegistrarResultado={onRegistrarResultado}
          />
        ))}
      </div>
      <p className="border-t border-violet-100 bg-[#f8f7f3] px-4 py-3 text-center text-[10px] text-[#587076]">
        Criado {experimento.criadoEm.toLocaleLowerCase("pt-BR")} · amostra e resultados inteiramente
        fictícios · nenhuma ação real executada
      </p>
    </article>
  );
}

function CartaoVersaoExperimento({
  experimento,
  versao,
  onRegistrarResultado,
}: {
  experimento: ExperimentoPlaybookSintetico;
  versao: VersaoExperimentoPlaybookSintetico;
  onRegistrarResultado: RegistrarResultadoExperimentoPlaybook;
}) {
  const nomeVersao = versao.id === "versao-a" ? "Versão A" : "Versão B";
  const faixas: Array<{ faixa: FaixaResultadoExperimentoSintetico; rotulo: string }> = [
    { faixa: "Abaixo do critério", rotulo: "Abaixo" },
    { faixa: "Próximo do critério", rotulo: "Próximo" },
    { faixa: "Acima do critério", rotulo: "Acima" },
  ];
  const corRecomendacao = {
    Manter: "bg-emerald-100 text-emerald-900 hover:bg-emerald-100",
    Ajustar: "bg-amber-100 text-amber-900 hover:bg-amber-100",
    Encerrar: "bg-rose-100 text-rose-900 hover:bg-rose-100",
  } as const;
  return (
    <section
      className="rounded-2xl border border-[#123f47]/10 bg-[#fbfaf7] p-4"
      aria-label={`${nomeVersao} do experimento de ${experimento.responsavel}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#587076]">
            {versao.rotulo}
          </p>
          <strong className="mt-1 block text-sm">{versao.titulo}</strong>
          <p className="mt-1 text-xs leading-5 text-[#587076]">{versao.descricao}</p>
        </div>
        {versao.resultado ? (
          <Badge className={cn("w-fit", corRecomendacao[versao.resultado.recomendacao])}>
            {versao.resultado.recomendacao}
          </Badge>
        ) : null}
      </div>
      <div className="mt-3">
        <div className="flex items-center justify-between gap-2 text-[10px] font-semibold text-[#587076]">
          <span>Efetividade da versão</span>
          <strong className="text-sm text-[#123f47]">{versao.resultado?.efetividade ?? 0}%</strong>
        </div>
        <Progress
          value={versao.resultado?.efetividade ?? 0}
          className={cn(
            "mt-2 h-2 bg-slate-100",
            versao.id === "versao-a" ? "[&>div]:bg-violet-600" : "[&>div]:bg-orange-500",
          )}
          aria-label={`Efetividade da ${nomeVersao} de ${experimento.responsavel}`}
        />
      </div>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {faixas.map(({ faixa, rotulo }) => (
          <Button
            key={faixa}
            type="button"
            size="sm"
            variant="outline"
            className="h-auto min-h-9 whitespace-normal rounded-xl px-2 py-2 text-[11px]"
            aria-label={`Simular resultado ${faixa.toLocaleLowerCase("pt-BR")} da ${nomeVersao} de ${experimento.responsavel}`}
            aria-pressed={versao.resultado?.faixa === faixa}
            onClick={() => onRegistrarResultado(experimento, versao.id, faixa)}
          >
            {rotulo}
          </Button>
        ))}
      </div>
      {versao.resultado ? (
        <dl className="mt-3 grid gap-2">
          <ResultadoExplicavel
            rotulo="Resultado simulado"
            valor={versao.resultado.resultadoFicticio}
            classe="bg-white"
          />
          <ResultadoExplicavel
            rotulo="Leitura explicável"
            valor={versao.resultado.leituraExplicavel}
            classe="bg-cyan-50"
          />
          <ResultadoExplicavel
            rotulo={`Recomendação explicável: ${versao.resultado.recomendacao}`}
            valor={versao.resultado.justificativaRecomendacao}
            classe={
              versao.resultado.recomendacao === "Manter"
                ? "bg-emerald-50"
                : versao.resultado.recomendacao === "Ajustar"
                  ? "bg-amber-50"
                  : "bg-rose-50"
            }
          />
        </dl>
      ) : (
        <p className="mt-3 text-center text-[10px] text-[#587076]">
          Escolha um resultado fictício para avaliar esta versão.
        </p>
      )}
    </section>
  );
}

function IndicadorPlaybook({
  rotulo,
  valor,
  classe,
}: {
  rotulo: string;
  valor: string;
  classe: string;
}) {
  return (
    <div className={cn("rounded-xl p-3", classe)}>
      <strong className="block text-xl">{valor}</strong>
      <span className="text-[10px] font-semibold uppercase tracking-wider">{rotulo}</span>
    </div>
  );
}

function CartaoPlaybookComercial({
  playbook,
  onAlternarEtapa,
  recomendacao,
  resultado,
  onRegistrarResultado,
}: {
  playbook: PlaybookComercialSintetico;
  onAlternarEtapa: (playbook: PlaybookComercialSintetico, etapaId: string) => void;
  recomendacao: RecomendacaoComercialSintetica;
  resultado?: ResultadoPlaybookComercialSintetico;
  onRegistrarResultado: RegistrarResultadoPlaybook;
}) {
  const progresso = calcularProgressoPlaybookSintetico(playbook);
  const playbookConcluido = progresso === 100;
  const faixasResultado: Array<{
    faixa: FaixaResultadoPlaybookSintetico;
    classe: string;
  }> = [
    { faixa: "Abaixo do esperado", classe: "border-rose-300 text-rose-800 hover:bg-rose-50" },
    { faixa: "Dentro do esperado", classe: "border-cyan-300 text-cyan-800 hover:bg-cyan-50" },
    {
      faixa: "Acima do esperado",
      classe: "border-emerald-300 text-emerald-800 hover:bg-emerald-50",
    },
  ];
  return (
    <article className="overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-sm">
      <div className="border-b border-violet-100 bg-violet-50/70 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-violet-700">
              Playbook de {playbook.responsavel}
            </p>
            <h5 className="mt-1 font-semibold text-[#123f47]">{playbook.titulo}</h5>
          </div>
          <Badge className="w-fit bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
            {progresso}% concluído
          </Badge>
        </div>
        <Progress
          value={progresso}
          className="mt-3 h-2 bg-violet-100 [&>div]:bg-gradient-to-r [&>div]:from-violet-600 [&>div]:to-emerald-500"
          aria-label={`Progresso do playbook de ${playbook.responsavel}`}
        />
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-3">
            <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#587076]">
              <UserRound className="size-3.5" /> Responsável
            </span>
            <strong className="mt-1 block text-sm">{playbook.responsavel}</strong>
          </div>
          <div className="rounded-xl bg-white p-3">
            <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#587076]">
              <Clock3 className="size-3.5" /> Prazo fictício
            </span>
            <strong className="mt-1 block text-sm">{playbook.prazoFicticio}</strong>
          </div>
        </div>
        <div className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-950">
          <span className="text-[10px] font-bold uppercase tracking-wider">
            Critério de conclusão
          </span>
          <p className="mt-1 text-xs leading-5">{playbook.criterioConclusao}</p>
        </div>
      </div>

      <ol className="divide-y divide-[#123f47]/10">
        {playbook.etapas.map((etapa, indice) => {
          const concluida = playbook.etapasConcluidas.includes(etapa.id);
          return (
            <li
              key={etapa.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:p-5"
            >
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  concluida ? "bg-emerald-600 text-white" : "bg-violet-100 text-violet-800",
                )}
                aria-hidden="true"
              >
                {concluida ? <CheckCircle2 className="size-4" /> : indice + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className={cn("text-sm font-semibold", concluida && "text-emerald-800")}>
                  {etapa.orientacao}
                </p>
                <p className="mt-1 text-xs leading-5 text-[#587076]">
                  <strong>Concluída quando:</strong> {etapa.criterioConclusao}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant={concluida ? "outline" : "default"}
                className={cn(
                  "w-full shrink-0 rounded-xl sm:w-auto",
                  concluida
                    ? "border-emerald-300 text-emerald-800 hover:bg-emerald-50"
                    : "bg-violet-700 hover:bg-violet-800",
                )}
                aria-label={`${concluida ? "Reabrir" : "Concluir"} etapa ${indice + 1} do playbook de ${playbook.responsavel}`}
                aria-pressed={concluida}
                onClick={() => onAlternarEtapa(playbook, etapa.id)}
              >
                {concluida ? "Reabrir etapa" : "Concluir etapa"}
              </Button>
            </li>
          );
        })}
      </ol>
      <div className="border-t border-violet-100 bg-gradient-to-br from-white to-cyan-50 p-4 sm:p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-cyan-800">
              <Sparkles className="size-4" /> Resultado e aprendizado
            </p>
            <h6 className="mt-1 text-sm font-semibold">Como o playbook terminou?</h6>
            <p className="mt-1 text-xs leading-5 text-[#587076]">
              {playbookConcluido
                ? "Escolha um desfecho fictício para comparar o resultado com o impacto esperado."
                : "Conclua as 3 etapas para registrar o resultado fictício."}
            </p>
          </div>
          {resultado ? (
            <Badge className="w-fit bg-cyan-700 text-white hover:bg-cyan-700">
              Efetividade sintética: {resultado.efetividade}%
            </Badge>
          ) : null}
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {faixasResultado.map(({ faixa, classe }) => (
            <Button
              key={faixa}
              type="button"
              size="sm"
              variant="outline"
              disabled={!playbookConcluido}
              className={cn("h-auto min-h-9 whitespace-normal rounded-xl px-3 py-2", classe)}
              aria-label={`Registrar resultado ${faixa.toLocaleLowerCase("pt-BR")} de ${playbook.responsavel}`}
              aria-pressed={resultado?.faixa === faixa}
              onClick={() => onRegistrarResultado(playbook, recomendacao, faixa)}
            >
              {faixa}
            </Button>
          ))}
        </div>

        {resultado ? (
          <div className="mt-4 rounded-2xl border border-cyan-200 bg-white p-4" aria-live="polite">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <strong className="text-sm text-cyan-950">{resultado.faixa}</strong>
              <span className="text-[10px] text-[#587076]">{resultado.registradoEm}</span>
            </div>
            <dl className="mt-3 grid gap-3 lg:grid-cols-2">
              <ResultadoExplicavel
                rotulo="Resultado fictício"
                valor={resultado.resultadoFicticio}
                classe="bg-cyan-50"
              />
              <ResultadoExplicavel
                rotulo="Impacto esperado"
                valor={resultado.impactoEsperado}
                classe="bg-violet-50"
              />
              <ResultadoExplicavel
                rotulo="Comparação explicável"
                valor={resultado.comparacaoExplicavel}
                classe="bg-orange-50"
              />
              <ResultadoExplicavel
                rotulo="Aprendizado explicável"
                valor={resultado.aprendizadoExplicavel}
                classe="bg-lime-50"
              />
            </dl>
          </div>
        ) : null}
      </div>
      <p className="border-t border-violet-100 bg-[#f8f7f3] px-4 py-3 text-center text-[10px] text-[#587076]">
        Progresso simulado: {playbook.etapasConcluidas.length} de {playbook.etapas.length} etapas ·
        nenhuma ação externa executada
      </p>
    </article>
  );
}

function ResultadoExplicavel({
  rotulo,
  valor,
  classe,
}: {
  rotulo: string;
  valor: string;
  classe: string;
}) {
  return (
    <div className={cn("rounded-xl p-3", classe)}>
      <dt className="text-[10px] font-bold uppercase tracking-wider text-[#587076]">{rotulo}</dt>
      <dd className="mt-1 text-xs leading-5 text-[#123f47]">{valor}</dd>
    </div>
  );
}

function ResumoPrevisao({
  rotulo,
  valor,
  detalhe,
  tom,
}: {
  rotulo: string;
  valor: string;
  detalhe: string;
  tom: "violeta" | "dourado" | "esmeralda";
}) {
  const cores = {
    violeta: "border-violet-200 bg-violet-50 text-violet-950",
    dourado: "border-amber-200 bg-amber-50 text-amber-950",
    esmeralda: "border-emerald-200 bg-emerald-50 text-emerald-950",
  };
  return (
    <div className={cn("rounded-xl border p-4", cores[tom])}>
      <p className="text-[10px] font-bold uppercase tracking-wider opacity-70">{rotulo}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight">{valor}</p>
      <p className="mt-1 text-[11px] opacity-70">{detalhe}</p>
    </div>
  );
}

function FunilDeVendas({
  leadsCriados,
  onAdicionarLead,
  onAcompanharLead,
  onSalvarProposta,
  onSalvarTarefa,
  resumoPrevisaoSintetica,
  onSelecionarCenario,
}: {
  leadsCriados: ContatoSinteticoCriado[];
  onAdicionarLead: () => void;
  onAcompanharLead: (acompanhamento: AcompanhamentoSinteticoCriado) => void;
  onSalvarProposta: (atualizacao: PropostaSinteticaAtualizada) => void;
  onSalvarTarefa: (atualizacao: TarefaSinteticaAtualizada) => void;
  resumoPrevisaoSintetica: ResumoPrevisaoSintetica;
  onSelecionarCenario: (cenario: CenarioPrevisao) => void;
}) {
  const contatosEncaminhados = leadsCriados.filter((lead) => lead.encaminhadoAoFunil);

  return (
    <>
      <CabecalhoPagina
        titulo="Funil de vendas"
        descricao="Visualize o avanço das oportunidades e direcione a equipe para os atendimentos com maior potencial."
        acao={
          <Button
            className="rounded-xl bg-[#123f47]"
            onClick={() => {
              confirmarAcaoSintetica(
                "Gestão de leads aberta",
                "Use Novo contato, escolha um imóvel e depois selecione Enviar ao funil.",
              );
              onAdicionarLead();
            }}
          >
            <Users className="mr-2 size-4" />
            Adicionar lead
          </Button>
        }
      />
      <section
        className="mb-5 rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-50 via-white to-emerald-50 p-4 sm:p-5"
        aria-label="Resumo da previsão do funil"
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-violet-700">
              Previsão compartilhada com o Dashboard
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <strong className="text-2xl tracking-tight">
                {formatarValorCompacto(resumoPrevisaoSintetica.totalPrevisto)}
              </strong>
              <span className="text-xs text-[#587076]">
                {formatadorPercentual.format(resumoPrevisaoSintetica.coberturaMeta)}% da meta no
                cenário {resumoPrevisaoSintetica.cenario.toLocaleLowerCase("pt-BR")}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#587076]">
              Cada etapa combina seu valor potencial com uma chance amigável de fechamento.
            </p>
          </div>
          <SeletorCenarioPrevisao
            cenario={resumoPrevisaoSintetica.cenario}
            onSelecionar={onSelecionarCenario}
          />
        </div>
      </section>
      <div className="grid gap-4 xl:grid-cols-3 2xl:grid-cols-6">
        {etapasDoFunil.map((etapa, indice) => {
          const previsaoEtapa = resumoPrevisaoSintetica.etapas.find(
            (item) => item.nome === etapa.nome,
          );
          const contatosCriadosNaEtapa = contatosEncaminhados.filter((contato) => {
            const etapaDoContato =
              contato.etapa === "Novo contato" ? "Novos contatos" : contato.etapa;
            return etapaDoContato === etapa.nome;
          });
          const contatosDaEtapa = [
            ...contatosCriadosNaEtapa,
            ...(etapa.nome === "Negócio perdido"
              ? []
              : leadsSinteticos.slice(0, Math.max(2, 4 - indice))),
          ];
          return (
            <section key={etapa.nome} className="min-w-0">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <span className={cn("size-2.5 rounded-full", etapa.cor)} />
                  {etapa.nome}
                </span>
                <Badge variant="secondary">
                  {etapa.quantidade + contatosCriadosNaEtapa.length}
                </Badge>
              </div>
              {previsaoEtapa ? (
                <div className="mb-3 rounded-xl border border-[#123f47]/10 bg-white p-3 shadow-sm">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#587076]">
                    Probabilidade de fechamento
                  </p>
                  <div className="mt-1 flex items-end justify-between gap-2">
                    <strong className="text-sm">{previsaoEtapa.leituraAmigavel}</strong>
                    <span className="text-lg font-bold" style={{ color: previsaoEtapa.cor }}>
                      {formatadorPercentual.format(previsaoEtapa.probabilidadeAjustada * 100)}%
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] text-[#587076]">
                    Receita prevista: {formatarValorCompacto(previsaoEtapa.valorPrevisto)}
                  </p>
                </div>
              ) : null}
              <div className="space-y-3">
                {contatosDaEtapa.map((lead, leadIndice) => {
                  const contatoCriado = contatosCriadosNaEtapa.find((contato) => contato === lead);
                  const criadoNestaSessao = Boolean(contatoCriado);
                  return (
                    <Card
                      key={`${etapa.nome}-${lead.nome}-${leadIndice}`}
                      className={cn(
                        "rounded-xl border-[#123f47]/10 transition hover:-translate-y-0.5 hover:shadow-md",
                        criadoNestaSessao && "border-violet-300 bg-violet-50/60",
                      )}
                    >
                      <CardContent className="p-4">
                        {criadoNestaSessao ? (
                          <Badge className="mb-2 bg-violet-100 text-violet-800 hover:bg-violet-100">
                            Jornada sintética
                          </Badge>
                        ) : null}
                        <p className="text-sm font-semibold">
                          {criadoNestaSessao || leadIndice === 0
                            ? lead.nome
                            : (["Fernanda Costa", "André Moura", "Paula Azevedo"][leadIndice - 1] ??
                              lead.nome)}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-[#587076]">{lead.interesse}</p>
                        {contatoCriado?.campanhaOrigem ? (
                          <p className="mt-2 rounded-lg bg-white/80 px-2 py-1.5 text-[10px] font-semibold text-violet-800">
                            Campanha: {contatoCriado.campanhaOrigem} · Página:{" "}
                            {contatoCriado.paginaOrigem}
                          </p>
                        ) : null}
                        {contatoCriado ? (
                          <div className="mt-2 grid gap-1 rounded-lg bg-white/80 px-2 py-1.5 text-[10px] text-[#587076]">
                            <span className="font-semibold text-[#123f47]">
                              Qualificação: {contatoCriado.qualificacao}
                            </span>
                            {contatoCriado.visitaAgendada ? (
                              <span>
                                Visita: {contatoCriado.visitaAgendada.dataExibicao} às{" "}
                                {contatoCriado.visitaAgendada.horario}
                              </span>
                            ) : null}
                            {contatoCriado.proposta ? (
                              <span className="font-semibold text-violet-800">
                                Proposta: {contatoCriado.proposta.valorExibicao} ·{" "}
                                {contatoCriado.proposta.estado}
                              </span>
                            ) : null}
                            {contatoCriado.proposta?.motivoResultado ? (
                              <span>Motivo: {contatoCriado.proposta.motivoResultado}</span>
                            ) : null}
                            <ResumoTarefasSinteticas contato={contatoCriado} />
                            <span>
                              {contatoCriado.historicoAtendimento.length}{" "}
                              {contatoCriado.historicoAtendimento.length === 1
                                ? "registro no histórico"
                                : "registros no histórico"}
                            </span>
                          </div>
                        ) : null}
                        <div className="mt-3 flex items-center justify-between border-t border-[#123f47]/8 pt-3">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#587076]">
                            {lead.origem}
                          </span>
                          <span className="size-6 rounded-full bg-[#e2d7c4] text-center text-[9px] font-bold leading-6">
                            {lead.responsavel
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </span>
                        </div>
                        {contatoCriado ? (
                          <AcoesLeadSintetico
                            contato={contatoCriado}
                            onAcompanharLead={onAcompanharLead}
                            onSalvarProposta={onSalvarProposta}
                            onSalvarTarefa={onSalvarTarefa}
                            className="mt-3"
                          />
                        ) : null}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
              <div className="mt-3 rounded-lg border border-dashed border-[#123f47]/15 p-3 text-center text-xs text-[#587076]">
                {previsaoEtapa ? formatarValorCompacto(previsaoEtapa.valorPotencial) : etapa.valor}{" "}
                em oportunidades
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

function AcoesLeadSintetico({
  contato,
  onAcompanharLead,
  onSalvarProposta,
  onSalvarTarefa,
  className,
}: {
  contato: ContatoSinteticoCriado;
  onAcompanharLead: (acompanhamento: AcompanhamentoSinteticoCriado) => void;
  onSalvarProposta: (atualizacao: PropostaSinteticaAtualizada) => void;
  onSalvarTarefa: (atualizacao: TarefaSinteticaAtualizada) => void;
  className?: string;
}) {
  const propostaDisponivel =
    (contato.etapa === "Visita agendada" && !contato.proposta) ||
    (contato.etapa === "Proposta enviada" && contato.proposta?.estado === "Em negociação");
  const jornadaConcluida =
    contato.etapa === "Negócio fechado" || contato.etapa === "Negócio perdido";

  return (
    <div className={cn("grid gap-2", className)}>
      <AcompanharLeadSinteticoDialog
        contato={contato}
        onConfirmar={onAcompanharLead}
        className="w-full rounded-xl border-violet-300 bg-white text-violet-800 hover:bg-violet-100"
      />
      {propostaDisponivel ? (
        <PropostaEFechamentoSinteticoDialog
          contato={contato}
          onConfirmar={onSalvarProposta}
          className="w-full rounded-xl border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-100"
        />
      ) : null}
      <GerenciarTarefasSinteticasDialog
        contato={contato}
        onConfirmar={onSalvarTarefa}
        className="w-full rounded-xl border-amber-300 bg-white text-amber-800 hover:bg-amber-100"
      />
      {jornadaConcluida ? (
        <Badge
          className={cn(
            "justify-center py-1.5",
            contato.etapa === "Negócio fechado"
              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-100"
              : "bg-rose-100 text-rose-800 hover:bg-rose-100",
          )}
        >
          Jornada concluída: {contato.proposta?.estado}
        </Badge>
      ) : null}
    </div>
  );
}

function ResumoTarefasSinteticas({ contato }: { contato: ContatoSinteticoCriado }) {
  const tarefas = contato.tarefas ?? [];
  if (tarefas.length === 0) return null;
  const pendentes = tarefas.filter((tarefa) => tarefa.estado === "Pendente");
  const concluidas = tarefas.length - pendentes.length;
  const proximaTarefa = [...pendentes].sort((a, b) => a.prazo.localeCompare(b.prazo))[0];

  return (
    <div
      className="mt-1 rounded-lg border border-amber-200 bg-amber-50 px-2 py-1.5 text-[10px] text-amber-950"
      aria-label={`Resumo de tarefas de ${contato.nome}`}
    >
      <strong className="block">
        Tarefas: {pendentes.length} {pendentes.length === 1 ? "pendente" : "pendentes"} ·{" "}
        {concluidas} {concluidas === 1 ? "concluída" : "concluídas"}
      </strong>
      {proximaTarefa ? (
        <span className="mt-1 block">
          Próxima: {proximaTarefa.titulo} · {proximaTarefa.responsavel} · prioridade{" "}
          {proximaTarefa.prioridade.toLocaleLowerCase("pt-BR")} · prazo{" "}
          {proximaTarefa.prazoExibicao} às {proximaTarefa.horario}
        </span>
      ) : (
        <span className="mt-1 block text-emerald-800">Todas as tarefas foram concluídas.</span>
      )}
    </div>
  );
}

function AgendaDaEquipe({ leadsCriados }: { leadsCriados: ContatoSinteticoCriado[] }) {
  const hoje = new Date().toISOString().slice(0, 10);
  const [tipoVisao, setTipoVisao] = useState<"dia" | "semana">("dia");
  const [dataReferencia, setDataReferencia] = useState(hoje);
  const [responsavelSelecionado, setResponsavelSelecionado] = useState("todos");
  const eventos = criarEventosAgendaSintetica(leadsCriados);
  const responsaveis = [...new Set(eventos.map((evento) => evento.responsavel))].sort((a, b) =>
    a.localeCompare(b),
  );
  const primeiraData = tipoVisao === "dia" ? dataReferencia : inicioDaSemana(dataReferencia);
  const datasExibidas = Array.from({ length: tipoVisao === "dia" ? 1 : 7 }, (_, indice) =>
    somarDias(primeiraData, indice),
  );
  const eventosDoPeriodo = eventos
    .filter((evento) => datasExibidas.includes(evento.data))
    .filter(
      (evento) =>
        responsavelSelecionado === "todos" || evento.responsavel === responsavelSelecionado,
    )
    .sort(
      (a, b) =>
        a.data.localeCompare(b.data) ||
        a.horario.localeCompare(b.horario) ||
        a.titulo.localeCompare(b.titulo),
    );
  const conflitos = identificarConflitosAgenda(eventosDoPeriodo);
  const cargaEquipe = calcularCargaEquipeSintetica(eventosDoPeriodo);
  const rotuloPeriodo =
    tipoVisao === "dia"
      ? exibirDataAgenda(primeiraData)
      : `${exibirDataAgenda(primeiraData, "curto")} a ${exibirDataAgenda(datasExibidas[6], "curto")}`;

  return (
    <>
      <CabecalhoPagina
        titulo="Agenda da equipe"
        descricao="Reúna visitas e tarefas em uma visão clara, identifique choques de horário e distribua melhor a carga da equipe."
        acao={
          <Badge className="w-fit border-cyan-200 bg-cyan-50 px-3 py-1.5 text-cyan-800 hover:bg-cyan-50">
            Agenda exclusivamente fictícia
          </Badge>
        }
      />

      <section className="rounded-2xl border border-[#123f47]/10 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[auto_minmax(180px,0.7fr)_minmax(200px,1fr)] lg:items-end">
          <div>
            <p className="mb-1.5 text-sm font-semibold text-[#123f47]">Formato da agenda</p>
            <div
              className="inline-flex rounded-xl border border-[#123f47]/10 bg-[#f6f4ef] p-1"
              aria-label="Escolher visão da agenda"
            >
              <button
                type="button"
                className={cn(
                  "rounded-lg px-3 py-2 text-xs font-semibold transition",
                  tipoVisao === "dia" ? "bg-[#123f47] text-white" : "text-[#587076]",
                )}
                aria-pressed={tipoVisao === "dia"}
                onClick={() => setTipoVisao("dia")}
              >
                Visão diária
              </button>
              <button
                type="button"
                className={cn(
                  "rounded-lg px-3 py-2 text-xs font-semibold transition",
                  tipoVisao === "semana" ? "bg-[#123f47] text-white" : "text-[#587076]",
                )}
                aria-pressed={tipoVisao === "semana"}
                onClick={() => setTipoVisao("semana")}
              >
                Visão semanal
              </button>
            </div>
          </div>
          <label
            htmlFor="agenda-data-referencia"
            className="grid gap-1.5 text-sm font-semibold text-[#123f47]"
          >
            Data de referência
            <Input
              id="agenda-data-referencia"
              type="date"
              value={dataReferencia}
              onChange={(evento) => setDataReferencia(evento.target.value)}
              className="h-11 rounded-xl border-[#123f47]/15 bg-white"
            />
          </label>
          <label
            htmlFor="agenda-responsavel"
            className="grid gap-1.5 text-sm font-semibold text-[#123f47]"
          >
            Responsável
            <select
              id="agenda-responsavel"
              value={responsavelSelecionado}
              onChange={(evento) => setResponsavelSelecionado(evento.target.value)}
              className="h-11 w-full rounded-xl border border-[#123f47]/15 bg-white px-3 text-sm font-normal outline-none"
            >
              <option value="todos">Todos os responsáveis</option>
              {responsaveis.map((responsavel) => (
                <option key={responsavel} value={responsavel}>
                  {responsavel}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-col gap-2 border-t border-[#123f47]/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold capitalize text-[#123f47]">{rotuloPeriodo}</p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="w-fit rounded-xl"
            onClick={() => setDataReferencia(hoje)}
          >
            Voltar para hoje
          </Button>
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.5fr)]">
        <section
          className="min-w-0 rounded-2xl border border-[#123f47]/10 bg-white p-4 shadow-sm sm:p-5"
          aria-label="Compromissos da agenda sintética"
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Compromissos</h2>
              <p className="mt-1 text-xs text-[#587076]">
                {eventosDoPeriodo.length}{" "}
                {eventosDoPeriodo.length === 1 ? "item encontrado" : "itens encontrados"}
              </p>
            </div>
            {conflitos.total > 0 ? (
              <Badge className="bg-rose-100 text-rose-800 hover:bg-rose-100">
                <TriangleAlert className="mr-1.5 size-3.5" /> {conflitos.total}{" "}
                {conflitos.total === 1 ? "conflito de horário" : "conflitos de horário"}
              </Badge>
            ) : (
              <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
                Sem conflitos neste período
              </Badge>
            )}
          </div>

          {eventosDoPeriodo.length > 0 ? (
            <div
              className={cn(
                "mt-4 grid gap-3",
                tipoVisao === "semana" && "md:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-7",
              )}
            >
              {datasExibidas.map((data) => {
                const eventosDaData = eventosDoPeriodo.filter((evento) => evento.data === data);
                if (eventosDaData.length === 0 && tipoVisao === "dia") return null;
                return (
                  <section key={data} className="min-w-0 rounded-xl bg-[#f7f5f0] p-3">
                    <h3 className="text-xs font-bold capitalize text-[#123f47]">
                      {exibirDataAgenda(data)}
                    </h3>
                    {eventosDaData.length > 0 ? (
                      <div className="mt-3 grid gap-2">
                        {eventosDaData.map((evento) => {
                          const possuiConflito = conflitos.ids.has(evento.id);
                          return (
                            <article
                              key={evento.id}
                              className={cn(
                                "rounded-xl border bg-white p-3",
                                possuiConflito ? "border-rose-300" : "border-[#123f47]/10",
                                evento.estado === "Concluída" && "opacity-65",
                              )}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <Badge
                                  className={cn(
                                    "text-[10px]",
                                    evento.tipo === "Visita"
                                      ? "bg-violet-100 text-violet-800 hover:bg-violet-100"
                                      : "bg-orange-100 text-orange-800 hover:bg-orange-100",
                                  )}
                                >
                                  {evento.tipo}
                                </Badge>
                                <span className="flex items-center gap-1 text-xs font-bold text-[#123f47]">
                                  <Clock3 className="size-3.5" /> {evento.horario}
                                </span>
                              </div>
                              <strong className="mt-2 block text-xs leading-5 text-[#123f47]">
                                {evento.titulo}
                              </strong>
                              <p className="mt-1 text-[11px] leading-5 text-[#587076]">
                                {evento.contatoNome} · {evento.responsavel}
                              </p>
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {possuiConflito ? (
                                  <Badge className="bg-rose-100 text-[10px] text-rose-800 hover:bg-rose-100">
                                    Conflito de horário
                                  </Badge>
                                ) : null}
                                {evento.prioridade ? (
                                  <Badge variant="outline" className="text-[10px]">
                                    Prioridade {evento.prioridade.toLocaleLowerCase("pt-BR")}
                                  </Badge>
                                ) : null}
                                {evento.estado === "Concluída" ? (
                                  <Badge className="bg-emerald-100 text-[10px] text-emerald-800 hover:bg-emerald-100">
                                    Concluída
                                  </Badge>
                                ) : null}
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="mt-3 text-[11px] text-[#587076]">Sem compromissos.</p>
                    )}
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-[#123f47]/20 bg-[#f7f5f0] p-6 text-center">
              <CalendarDays className="mx-auto size-7 text-[#9aadaf]" />
              <p className="mt-2 text-sm font-semibold text-[#123f47]">
                Nenhum compromisso encontrado
              </p>
              <p className="mt-1 text-xs leading-5 text-[#587076]">
                Agende uma visita ou crie uma tarefa fictícia para visualizar a agenda.
              </p>
            </div>
          )}
        </section>

        <aside className="rounded-2xl border border-[#123f47]/10 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="text-lg font-semibold">Carga da equipe</h2>
          <p className="mt-1 text-xs leading-5 text-[#587076]">
            Compromissos pendentes no período e no filtro selecionado.
          </p>
          {cargaEquipe.length > 0 ? (
            <div className="mt-4 grid gap-3">
              {cargaEquipe.map((carga, indice) => (
                <div key={carga.responsavel} className="rounded-xl bg-[#f7f5f0] p-3">
                  <div className="flex items-center justify-between gap-3">
                    <strong className="text-xs text-[#123f47]">{carga.responsavel}</strong>
                    <span className="text-xs font-bold text-[#123f47]">{carga.compromissos}</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        ["bg-violet-500", "bg-orange-500", "bg-emerald-500", "bg-sky-500"][
                          indice % 4
                        ],
                      )}
                      style={{ width: `${Math.min(100, carga.compromissos * 25)}%` }}
                    />
                  </div>
                  <p
                    className={cn(
                      "mt-2 text-[11px] font-semibold",
                      carga.classificacao === "Atenção à carga"
                        ? "text-rose-700"
                        : "text-emerald-700",
                    )}
                  >
                    {carga.classificacao}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">
              Nenhuma carga pendente neste período.
            </p>
          )}
          <div className="mt-4 rounded-xl border border-cyan-200 bg-cyan-50 p-3 text-[11px] leading-5 text-cyan-900">
            A carga é calculada somente com visitas e tarefas fictícias ainda pendentes. Nenhuma
            agenda externa é consultada.
          </div>
        </aside>
      </div>
    </>
  );
}

function Imoveis({
  imoveisCriados,
  onCriarImovel,
}: {
  imoveisCriados: ImovelSinteticoCriado[];
  onCriarImovel: (imovel: ImovelSinteticoCriado) => void;
}) {
  const [buscaImovel, setBuscaImovel] = useState("");
  const [estadoImovel, setEstadoImovel] = useState("todos");
  const [ordenacaoImovel, setOrdenacaoImovel] = useState("recentes");
  const termoBuscaImovel = buscaImovel.trim().toLocaleLowerCase("pt-BR");
  const propriedadesDaSessao = [
    ...imoveisCriados.map((imovel, indice) => ({
      ...imovel,
      valor: formatadorMoeda.format(imovel.valorNumerico),
      imagem: property1,
      ordemRecente: indice - imoveisCriados.length,
    })),
    ...propriedades,
  ];
  const propriedadesFiltradas = propriedadesDaSessao
    .filter((imovel) =>
      [imovel.titulo, imovel.bairro, imovel.detalhes, imovel.estado]
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(termoBuscaImovel),
    )
    .filter((imovel) => estadoImovel === "todos" || imovel.estado === estadoImovel)
    .sort((a, b) => {
      if (ordenacaoImovel === "menor-valor") return a.valorNumerico - b.valorNumerico;
      if (ordenacaoImovel === "maior-valor") return b.valorNumerico - a.valorNumerico;
      return a.ordemRecente - b.ordemRecente;
    });

  return (
    <>
      <CabecalhoPagina
        titulo="Catálogo de imóveis"
        descricao="Gerencie disponibilidade, qualidade dos anúncios e distribuição do portfólio em uma única visão."
        acao={
          <NovoImovelSinteticoDialog
            onConfirmar={(imovel) => {
              onCriarImovel(imovel);
              confirmarAcaoSintetica(
                "Imóvel adicionado ao catálogo",
                `${imovel.titulo} ficará visível somente nesta sessão.`,
              );
            }}
          />
        }
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#587076]" />
          <Input
            className="h-11 rounded-xl bg-white pl-10"
            placeholder="Buscar por código, bairro ou característica"
            aria-label="Buscar imóveis"
            value={buscaImovel}
            onChange={(evento) => setBuscaImovel(evento.target.value)}
          />
        </div>
        <label>
          <span className="sr-only">Filtrar imóveis por disponibilidade</span>
          <select
            aria-label="Filtrar imóveis por disponibilidade"
            className="h-11 w-full rounded-xl border border-input bg-white px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            value={estadoImovel}
            onChange={(evento) => setEstadoImovel(evento.target.value)}
          >
            <option value="todos">Todos os estados</option>
            <option value="Disponível">Disponíveis</option>
            <option value="Em negociação">Em negociação</option>
            <option value="Exclusividade">Exclusividade</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Ordenar imóveis</span>
          <select
            aria-label="Ordenar imóveis"
            className="h-11 w-full rounded-xl border border-input bg-white px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            value={ordenacaoImovel}
            onChange={(evento) => setOrdenacaoImovel(evento.target.value)}
          >
            <option value="recentes">Mais recentes</option>
            <option value="menor-valor">Menor valor</option>
            <option value="maior-valor">Maior valor</option>
          </select>
        </label>
      </div>
      <p className="mb-3 text-xs text-[#587076]" aria-live="polite">
        {propriedadesFiltradas.length === 1
          ? "1 imóvel encontrado"
          : `${propriedadesFiltradas.length} imóveis encontrados`}
      </p>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {propriedadesFiltradas.map((imovel, indice) => (
          <Card
            key={`${imovel.titulo}-${imovel.bairro}-${indice}`}
            className="group overflow-hidden rounded-2xl border-[#123f47]/10"
          >
            <div className="relative aspect-[16/10] overflow-hidden">
              <img
                src={imovel.imagem}
                alt={imovel.titulo}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <Badge className="absolute left-4 top-4 bg-white/95 text-[#123f47] hover:bg-white">
                {imovel.estado}
              </Badge>
            </div>
            <CardContent className="p-5">
              <p className="text-xs text-[#587076]">{imovel.bairro}</p>
              <h2 className="mt-1 text-xl font-semibold">{imovel.titulo}</h2>
              <p className="mt-3 text-sm text-[#587076]">{imovel.detalhes}</p>
              <div className="mt-4 flex items-center justify-between border-t border-[#123f47]/8 pt-4">
                <strong>{imovel.valor}</strong>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    confirmarAcaoSintetica(
                      "Detalhes do imóvel",
                      `${imovel.titulo} foi aberto em modo de demonstração.`,
                    )
                  }
                >
                  Ver detalhes <ArrowRight className="ml-1 size-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {propriedadesFiltradas.length === 0 ? (
          <Card className="rounded-2xl border-dashed border-[#123f47]/20 md:col-span-2 xl:col-span-3">
            <CardContent className="p-8 text-center">
              <Search className="mx-auto size-6 text-[#587076]" />
              <h2 className="mt-3 font-semibold">Nenhum imóvel encontrado</h2>
              <p className="mt-1 text-sm text-[#587076]">
                Tente buscar por outro bairro, característica ou estado.
              </p>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </>
  );
}

function Leads({
  leadsCriados,
  imoveisDisponiveis,
  onCriarContato,
  onEncaminharAoFunil,
  onAcompanharLead,
  onSalvarProposta,
  onSalvarTarefa,
}: {
  leadsCriados: ContatoSinteticoCriado[];
  imoveisDisponiveis: Array<Pick<ImovelSinteticoCriado, "titulo" | "bairro">>;
  onCriarContato: (contato: ContatoSinteticoCriado) => void;
  onEncaminharAoFunil: (contato: ContatoSinteticoCriado) => void;
  onAcompanharLead: (acompanhamento: AcompanhamentoSinteticoCriado) => void;
  onSalvarProposta: (atualizacao: PropostaSinteticaAtualizada) => void;
  onSalvarTarefa: (atualizacao: TarefaSinteticaAtualizada) => void;
}) {
  const [buscaLead, setBuscaLead] = useState("");
  const [prioridadeLead, setPrioridadeLead] = useState("todas");
  const termoBuscaLead = buscaLead.trim().toLocaleLowerCase("pt-BR");
  const leadsDaSessao = [...leadsCriados, ...leadsSinteticos];
  const leadsFiltrados = leadsDaSessao
    .filter((lead) =>
      [lead.nome, lead.interesse, lead.origem, lead.responsavel, lead.etapa, lead.temperatura]
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(termoBuscaLead),
    )
    .filter((lead) => prioridadeLead === "todas" || lead.temperatura === prioridadeLead);
  const contatoCriadoDaSessao = (lead: (typeof leadsDaSessao)[number]) =>
    leadsCriados.find((contato) => contato === lead);

  return (
    <>
      <CabecalhoPagina
        titulo="Gestão de leads"
        descricao="Centralize contatos, contexto de interesse, origem da campanha e responsável pelo próximo atendimento."
        acao={
          <NovoContatoSinteticoDialog
            imoveisDisponiveis={imoveisDisponiveis}
            onConfirmar={(contato) => {
              onCriarContato(contato);
              confirmarAcaoSintetica(
                "Contato adicionado ao atendimento",
                `${contato.nome} ficará visível somente nesta sessão.`,
              );
            }}
          />
        }
      />
      <Card className="overflow-hidden rounded-2xl border-[#123f47]/10">
        <div className="flex flex-col gap-3 border-b border-[#123f47]/10 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#587076]" />
            <Input
              className="rounded-xl pl-10"
              placeholder="Buscar por nome, imóvel ou origem"
              aria-label="Buscar leads"
              value={buscaLead}
              onChange={(evento) => setBuscaLead(evento.target.value)}
            />
          </div>
          <label>
            <span className="sr-only">Filtrar contatos por prioridade</span>
            <select
              aria-label="Filtrar contatos por prioridade"
              className="h-10 w-full rounded-xl border border-input bg-white px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:w-auto"
              value={prioridadeLead}
              onChange={(evento) => setPrioridadeLead(evento.target.value)}
            >
              <option value="todas">Todas as prioridades</option>
              <option value="Quente">Prioridade quente</option>
              <option value="Morno">Prioridade morna</option>
              <option value="Novo">Contato novo</option>
            </select>
          </label>
        </div>
        <p
          className="border-b border-[#123f47]/10 px-4 py-2 text-xs text-[#587076]"
          aria-live="polite"
        >
          {leadsFiltrados.length === 1
            ? "1 contato encontrado"
            : `${leadsFiltrados.length} contatos encontrados`}
        </p>
        <div className="grid gap-3 p-4 md:hidden">
          {leadsFiltrados.map((lead, indice) => (
            <article
              key={`${lead.nome}-${lead.origem}-${indice}`}
              className="rounded-xl border border-[#123f47]/10 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold">{lead.nome}</h2>
                  <p className="mt-1 text-xs leading-5 text-[#587076]">{lead.interesse}</p>
                  {contatoCriadoDaSessao(lead)?.imovelSelecionado ? (
                    <p className="mt-1 text-[11px] font-medium text-violet-700">
                      Imóvel vinculado: {contatoCriadoDaSessao(lead)?.imovelSelecionado}
                    </p>
                  ) : null}
                  {contatoCriadoDaSessao(lead)?.campanhaOrigem ? (
                    <p className="mt-1 text-[11px] font-medium text-emerald-700">
                      Campanha de origem: {contatoCriadoDaSessao(lead)?.campanhaOrigem} · Página:{" "}
                      {contatoCriadoDaSessao(lead)?.paginaOrigem}
                    </p>
                  ) : null}
                </div>
                <span
                  className={cn(
                    "inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold",
                    lead.temperatura === "Quente"
                      ? "bg-rose-100 text-rose-800"
                      : lead.temperatura === "Morno"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-sky-100 text-sky-800",
                  )}
                >
                  {lead.temperatura}
                </span>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#123f47]/8 pt-3 text-xs">
                <div>
                  <dt className="text-[#587076]">Origem</dt>
                  <dd className="mt-1 font-medium">{lead.origem}</dd>
                </div>
                <div>
                  <dt className="text-[#587076]">Responsável</dt>
                  <dd className="mt-1 font-medium">{lead.responsavel}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[#587076]">Etapa atual</dt>
                  <dd className="mt-1 font-medium">{lead.etapa}</dd>
                </div>
                {contatoCriadoDaSessao(lead) ? (
                  <div className="col-span-2">
                    <dt className="text-[#587076]">Acompanhamento</dt>
                    <dd className="mt-1 font-medium">
                      {contatoCriadoDaSessao(lead)?.qualificacao} ·{" "}
                      {contatoCriadoDaSessao(lead)?.historicoAtendimento.length} registros
                    </dd>
                    {contatoCriadoDaSessao(lead)?.visitaAgendada ? (
                      <dd className="mt-1 text-emerald-700">
                        Visita em {contatoCriadoDaSessao(lead)?.visitaAgendada?.dataExibicao} às{" "}
                        {contatoCriadoDaSessao(lead)?.visitaAgendada?.horario}
                      </dd>
                    ) : null}
                    {contatoCriadoDaSessao(lead)?.proposta ? (
                      <dd className="mt-1 font-semibold text-violet-700">
                        Proposta: {contatoCriadoDaSessao(lead)?.proposta?.valorExibicao} ·{" "}
                        {contatoCriadoDaSessao(lead)?.proposta?.estado}
                      </dd>
                    ) : null}
                    {contatoCriadoDaSessao(lead)?.proposta?.motivoResultado ? (
                      <dd className="mt-1 text-[#587076]">
                        Motivo: {contatoCriadoDaSessao(lead)?.proposta?.motivoResultado}
                      </dd>
                    ) : null}
                    <ResumoTarefasSinteticas contato={contatoCriadoDaSessao(lead)!} />
                  </div>
                ) : null}
              </dl>
              {contatoCriadoDaSessao(lead)?.encaminhadoAoFunil ? (
                <AcoesLeadSintetico
                  contato={contatoCriadoDaSessao(lead)!}
                  onAcompanharLead={onAcompanharLead}
                  onSalvarProposta={onSalvarProposta}
                  onSalvarTarefa={onSalvarTarefa}
                  className="mt-4"
                />
              ) : contatoCriadoDaSessao(lead) ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-4 w-full rounded-xl"
                  onClick={() => onEncaminharAoFunil(contatoCriadoDaSessao(lead)!)}
                >
                  Enviar ao funil
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              ) : null}
            </article>
          ))}
          {leadsFiltrados.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#123f47]/20 p-6 text-center text-sm text-[#587076]">
              Nenhum contato corresponde à busca. Tente outro nome, imóvel, origem ou prioridade.
            </div>
          ) : null}
        </div>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[780px] text-sm">
            <caption className="sr-only">Leads fictícios para demonstração visual</caption>
            <thead className="bg-[#f7f5f0] text-left text-xs text-[#587076]">
              <tr>
                <th className="px-5 py-3 font-semibold">Nome e interesse</th>
                <th className="px-5 py-3 font-semibold">Origem</th>
                <th className="px-5 py-3 font-semibold">Responsável</th>
                <th className="px-5 py-3 font-semibold">Etapa atual</th>
                <th className="px-5 py-3 font-semibold">Prioridade</th>
                <th className="px-5 py-3 font-semibold">Próxima ação</th>
              </tr>
            </thead>
            <tbody>
              {leadsFiltrados.map((lead, indice) => (
                <tr
                  key={`${lead.nome}-${lead.origem}-${indice}`}
                  className="border-t border-[#123f47]/8 hover:bg-[#faf8f4]"
                >
                  <td className="px-5 py-4">
                    <strong className="block">{lead.nome}</strong>
                    <span className="mt-1 block text-xs text-[#587076]">{lead.interesse}</span>
                    {contatoCriadoDaSessao(lead)?.imovelSelecionado ? (
                      <span className="mt-1 block text-[11px] font-medium text-violet-700">
                        Imóvel vinculado: {contatoCriadoDaSessao(lead)?.imovelSelecionado}
                      </span>
                    ) : null}
                    {contatoCriadoDaSessao(lead)?.campanhaOrigem ? (
                      <span className="mt-1 block text-[11px] font-medium text-emerald-700">
                        Campanha de origem: {contatoCriadoDaSessao(lead)?.campanhaOrigem} · Página:{" "}
                        {contatoCriadoDaSessao(lead)?.paginaOrigem}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-5 py-4">{lead.origem}</td>
                  <td className="px-5 py-4">{lead.responsavel}</td>
                  <td className="px-5 py-4">
                    <Badge variant="outline">{lead.etapa}</Badge>
                    {contatoCriadoDaSessao(lead) ? (
                      <span className="mt-2 block text-[11px] text-[#587076]">
                        {contatoCriadoDaSessao(lead)?.qualificacao} ·{" "}
                        {contatoCriadoDaSessao(lead)?.historicoAtendimento.length} registros
                      </span>
                    ) : null}
                    {contatoCriadoDaSessao(lead)?.visitaAgendada ? (
                      <span className="mt-1 block text-[11px] font-medium text-emerald-700">
                        Visita: {contatoCriadoDaSessao(lead)?.visitaAgendada?.dataExibicao} às{" "}
                        {contatoCriadoDaSessao(lead)?.visitaAgendada?.horario}
                      </span>
                    ) : null}
                    {contatoCriadoDaSessao(lead)?.proposta ? (
                      <span className="mt-1 block text-[11px] font-semibold text-violet-700">
                        Proposta: {contatoCriadoDaSessao(lead)?.proposta?.valorExibicao} ·{" "}
                        {contatoCriadoDaSessao(lead)?.proposta?.estado}
                      </span>
                    ) : null}
                    {contatoCriadoDaSessao(lead)?.proposta?.motivoResultado ? (
                      <span className="mt-1 block text-[11px] text-[#587076]">
                        Motivo: {contatoCriadoDaSessao(lead)?.proposta?.motivoResultado}
                      </span>
                    ) : null}
                    {contatoCriadoDaSessao(lead) ? (
                      <ResumoTarefasSinteticas contato={contatoCriadoDaSessao(lead)!} />
                    ) : null}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                        lead.temperatura === "Quente"
                          ? "bg-rose-100 text-rose-800"
                          : lead.temperatura === "Morno"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-sky-100 text-sky-800",
                      )}
                    >
                      {lead.temperatura}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {contatoCriadoDaSessao(lead)?.encaminhadoAoFunil ? (
                      <AcoesLeadSintetico
                        contato={contatoCriadoDaSessao(lead)!}
                        onAcompanharLead={onAcompanharLead}
                        onSalvarProposta={onSalvarProposta}
                        onSalvarTarefa={onSalvarTarefa}
                      />
                    ) : contatoCriadoDaSessao(lead) ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-xl"
                        onClick={() => onEncaminharAoFunil(contatoCriadoDaSessao(lead)!)}
                      >
                        Enviar ao funil
                      </Button>
                    ) : (
                      <span className="text-xs text-[#587076]">Somente leitura</span>
                    )}
                  </td>
                </tr>
              ))}
              {leadsFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-[#587076]">
                    Nenhum contato corresponde à busca. Tente outro nome, imóvel, origem ou
                    prioridade.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

function Campanhas({
  campanhasCriadas,
  paginasDisponiveis,
  imoveisDisponiveis,
  onCriarCampanha,
  onCaptarLead,
}: {
  campanhasCriadas: CampanhaSinteticaCriada[];
  paginasDisponiveis: Array<Pick<PaginaSinteticaCriada, "titulo" | "caminho">>;
  imoveisDisponiveis: Array<Pick<ImovelSinteticoCriado, "titulo" | "bairro">>;
  onCriarCampanha: (campanha: CampanhaSinteticaCriada) => void;
  onCaptarLead: (captacao: CaptacaoSinteticaCriada) => void;
}) {
  const campanhasDaSessao = [...campanhasCriadas, ...campanhasSinteticas];
  const campanhaCriadaDaSessao = (campanha: (typeof campanhasDaSessao)[number]) =>
    campanhasCriadas.find((item) => item === campanha);

  return (
    <>
      <CabecalhoPagina
        titulo="Campanhas e aquisição"
        descricao="Compare canais, investimento, custo por lead e conversões sem alternar entre diferentes plataformas."
        acao={
          <NovaCampanhaSinteticaDialog
            paginasDisponiveis={paginasDisponiveis}
            onConfirmar={(campanha) => {
              onCriarCampanha(campanha);
              confirmarAcaoSintetica(
                "Rascunho de campanha criado",
                `${campanha.nome} ficará visível somente nesta sessão.`,
              );
            }}
          />
        }
      />
      <div className="grid gap-5 lg:grid-cols-3">
        {campanhasDaSessao.map((campanha, indice) => (
          <Card
            key={`${campanha.nome}-${campanha.canal}-${indice}`}
            className="overflow-hidden rounded-2xl border-[#123f47]/10"
          >
            <div className={cn("h-2 bg-gradient-to-r", campanha.cor)} />
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Badge variant="secondary">{campanha.canal}</Badge>
                  <h2 className="mt-3 text-lg font-semibold">{campanha.nome}</h2>
                </div>
                <span className="size-2.5 rounded-full bg-emerald-500" title={campanha.estado} />
              </div>
              <p className="mt-1 text-xs text-[#587076]">{campanha.estado}</p>
              {campanhaCriadaDaSessao(campanha) ? (
                <div className="mt-4 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-violet-700">
                    Página de destino
                  </p>
                  <p className="mt-1 text-sm font-semibold text-violet-950">
                    {campanhaCriadaDaSessao(campanha)?.paginaTitulo}
                  </p>
                  <p className="mt-0.5 text-xs text-violet-700">
                    {campanhaCriadaDaSessao(campanha)?.paginaDestino}
                  </p>
                </div>
              ) : null}
              <dl className="mt-5 grid grid-cols-2 gap-3">
                <DadoCompacto rotulo="Investimento" valor={campanha.investimento} />
                <DadoCompacto rotulo="Leads" valor={String(campanha.leads)} />
                <DadoCompacto rotulo="Custo por lead" valor={campanha.custo} />
                <DadoCompacto rotulo="Conversão" valor={campanha.conversao} />
              </dl>
              {campanhaCriadaDaSessao(campanha) ? (
                <CapturarLeadSinteticoDialog
                  campanhasDisponiveis={[campanhaCriadaDaSessao(campanha)!]}
                  imoveisDisponiveis={imoveisDisponiveis}
                  onConfirmar={onCaptarLead}
                  rotuloAcao="Simular captação nesta campanha"
                  className="mt-5 w-full rounded-xl bg-emerald-700 hover:bg-emerald-800"
                />
              ) : (
                <Button
                  variant="outline"
                  className="mt-5 w-full rounded-xl"
                  onClick={() =>
                    confirmarAcaoSintetica(
                      "Resultados da campanha",
                      `${campanha.nome} utiliza somente indicadores fictícios.`,
                    )
                  }
                >
                  Analisar resultados
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_340px]">
        <Card className="rounded-2xl border-[#123f47]/10">
          <CardHeader>
            <CardTitle className="text-lg">Leads por canal</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={origemDosLeads} margin={{ left: -18, right: 10 }}>
                  <CartesianGrid vertical={false} stroke="#123f4715" />
                  <XAxis dataKey="nome" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={estiloTooltip} />
                  <Bar dataKey="valor" name="Participação (%)" radius={[8, 8, 0, 0]}>
                    {origemDosLeads.map((item) => (
                      <Cell key={item.nome} fill={item.cor} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-emerald-200 bg-emerald-50">
          <CardContent className="p-6">
            <MousePointerClick className="size-7 text-emerald-700" />
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.15em] text-emerald-800">
              Simulador de captura
            </p>
            <h2 className="mt-2 text-xl font-semibold text-emerald-950">
              Teste a chegada de um lead
            </h2>
            <p className="mt-2 text-sm leading-6 text-emerald-900/70">
              Simule formulário, atribuição de campanha, consentimento e entrada no funil sem enviar
              dados para provedores.
            </p>
            <div className="mt-5">
              <CapturarLeadSinteticoDialog
                campanhasDisponiveis={campanhasCriadas}
                imoveisDisponiveis={imoveisDisponiveis}
                onConfirmar={onCaptarLead}
              />
            </div>
            {campanhasCriadas.length === 0 ? (
              <p className="mt-3 text-center text-xs leading-5 text-emerald-900/70">
                Planeje uma campanha com página associada para habilitar esta simulação.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function DadoCompacto({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="rounded-xl bg-[#f7f5f0] p-3">
      <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#587076]">
        {rotulo}
      </dt>
      <dd className="mt-1 text-base font-bold">{valor}</dd>
    </div>
  );
}

function Analises({
  relatorio,
  insights,
  decisoesComerciais,
  onRegistrarDecisao,
  playbooksComerciais,
  onAlternarEtapaPlaybook,
  resultadosPlaybooks,
  onRegistrarResultadoPlaybook,
  playbooksMelhoriaContinua,
  onReaplicarAprendizado,
  experimentosPlaybooks,
  onCriarExperimento,
  onRegistrarResultadoExperimento,
  onRegistrarDecisaoPortfolio,
  rolloutsExperimentos,
  onAvancarRollout,
  onPausarRollout,
  onRetomarRollout,
  onReverterRollout,
  onRegistrarResultadoEtapaRollout,
  onSimularReaplicacaoAprendizadoRollout,
  onRegistrarDecisaoPoliticaAprendizado,
  onControlarAdocaoPolitica,
  onRegistrarAderenciaPolitica,
  periodo,
  responsavel,
  onSelecionarPeriodo,
  onSelecionarResponsavel,
}: {
  relatorio: RelatorioComercialSintetico;
  insights: ResumoInsightsComerciaisSinteticos;
  decisoesComerciais: DecisoesComerciaisSinteticas;
  onRegistrarDecisao: (
    recomendacao: RecomendacaoComercialSintetica,
    estado: AcaoDecisaoComercial,
  ) => void;
  playbooksComerciais: PlaybooksComerciaisSinteticos;
  onAlternarEtapaPlaybook: (playbook: PlaybookComercialSintetico, etapaId: string) => void;
  resultadosPlaybooks: ResultadosPlaybooksComerciaisSinteticos;
  onRegistrarResultadoPlaybook: RegistrarResultadoPlaybook;
  playbooksMelhoriaContinua: PlaybooksMelhoriaContinuaSinteticos;
  onReaplicarAprendizado: ReaplicarAprendizadoPlaybook;
  experimentosPlaybooks: ExperimentosPlaybooksSinteticos;
  onCriarExperimento: CriarExperimentoPlaybook;
  onRegistrarResultadoExperimento: RegistrarResultadoExperimentoPlaybook;
  onRegistrarDecisaoPortfolio: RegistrarDecisaoPortfolio;
  rolloutsExperimentos: RolloutsExperimentosSinteticos;
  onAvancarRollout: ControlarRollout;
  onPausarRollout: ControlarRollout;
  onRetomarRollout: ControlarRollout;
  onReverterRollout: ControlarRollout;
  onRegistrarResultadoEtapaRollout: RegistrarResultadoEtapaRollout;
  onSimularReaplicacaoAprendizadoRollout: SimularReaplicacaoAprendizadoRollout;
  onRegistrarDecisaoPoliticaAprendizado: RegistrarDecisaoPoliticaAprendizado;
  onControlarAdocaoPolitica: ControlarAdocaoPolitica;
  onRegistrarAderenciaPolitica: RegistrarAderenciaPolitica;
  periodo: PeriodoRelatorioComercial;
  responsavel: FiltroResponsavelRelatorio;
  onSelecionarPeriodo: (periodo: PeriodoRelatorioComercial) => void;
  onSelecionarResponsavel: (responsavel: FiltroResponsavelRelatorio) => void;
}) {
  return (
    <>
      <CabecalhoPagina
        titulo="Análises e desempenho"
        descricao="Compare conversão, resultados e desempenho fictício da equipe com filtros claros e visualizações responsivas."
        acao={
          <Button
            variant="outline"
            className="rounded-xl"
            onClick={() =>
              confirmarAcaoSintetica(
                "Exportação simulada pronta",
                `O relatório de ${periodo.toLocaleLowerCase("pt-BR")} para ${responsavel.toLocaleLowerCase("pt-BR")} foi apenas visualizado; nenhum arquivo foi gerado.`,
              )
            }
          >
            <FileText className="mr-2 size-4" />
            Simular exportação
          </Button>
        }
      />

      <Card className="rounded-2xl border-[#123f47]/10 bg-gradient-to-r from-orange-50 via-white to-violet-50">
        <CardContent className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_0.9fr] lg:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-orange-700">
              Relatório comercial sintético
            </p>
            <h2 className="mt-1 text-lg font-semibold">Filtros do desempenho</h2>
            <p className="mt-1 text-xs leading-5 text-[#587076]">
              A seleção acompanha o Dashboard nesta sessão e nunca consulta dados reais.
            </p>
          </div>
          <FiltrosRelatorioComercial
            periodo={periodo}
            responsavel={responsavel}
            onSelecionarPeriodo={onSelecionarPeriodo}
            onSelecionarResponsavel={onSelecionarResponsavel}
            contexto="analises"
          />
        </CardContent>
      </Card>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CartaoMetrica
          rotulo="Leads analisados"
          valor={String(relatorio.totais.leads)}
          variacao={`${relatorio.totais.visitas} visitas no recorte`}
          icone={Users}
          tom="violeta"
        />
        <CartaoMetrica
          rotulo="Conversão em ganhos"
          valor={`${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(relatorio.totais.taxaConversao)}%`}
          variacao={`${relatorio.totais.ganhos} ganhos e ${relatorio.totais.perdidos} perdas`}
          icone={TrendingUp}
          tom="esmeralda"
        />
        <CartaoMetrica
          rotulo="Receita realizada"
          valor={formatarValorCompacto(relatorio.totais.realizado)}
          variacao={`Meta de ${formatarValorCompacto(relatorio.totais.meta)}`}
          icone={CircleDollarSign}
          tom="dourado"
        />
        <CartaoMetrica
          rotulo="Receita prevista"
          valor={formatarValorCompacto(relatorio.totais.previsto)}
          variacao="Projeção do cenário selecionado"
          icone={Target}
          tom="coral"
        />
      </div>

      <Card className="mt-5 rounded-2xl border-[#123f47]/10">
        <CardContent className="p-5 sm:p-6">
          <PainelInsightsExplicaveis
            resumo={insights}
            modo="detalhado"
            decisoesComerciais={decisoesComerciais}
            onRegistrarDecisao={onRegistrarDecisao}
            playbooksComerciais={playbooksComerciais}
            onAlternarEtapaPlaybook={onAlternarEtapaPlaybook}
            resultadosPlaybooks={resultadosPlaybooks}
            onRegistrarResultadoPlaybook={onRegistrarResultadoPlaybook}
            playbooksMelhoriaContinua={playbooksMelhoriaContinua}
            onReaplicarAprendizado={onReaplicarAprendizado}
            experimentosPlaybooks={experimentosPlaybooks}
            onCriarExperimento={onCriarExperimento}
            onRegistrarResultadoExperimento={onRegistrarResultadoExperimento}
            onRegistrarDecisaoPortfolio={onRegistrarDecisaoPortfolio}
          />
        </CardContent>
      </Card>

      <CentralGovernancaRolloutsSinteticos
        modo="detalhado"
        rollouts={rolloutsExperimentos}
        onAvancar={onAvancarRollout}
        onPausar={onPausarRollout}
        onRetomar={onRetomarRollout}
        onReverter={onReverterRollout}
        onRegistrarResultado={onRegistrarResultadoEtapaRollout}
        onSimularReaplicacao={onSimularReaplicacaoAprendizadoRollout}
        onRegistrarDecisaoPolitica={onRegistrarDecisaoPoliticaAprendizado}
        onControlarAdocao={onControlarAdocaoPolitica}
        onRegistrarAderencia={onRegistrarAderenciaPolitica}
      />

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card className="min-w-0 rounded-2xl border-[#123f47]/10">
          <CardHeader>
            <CardTitle className="text-lg">Conversão por etapa</CardTitle>
            <p className="text-xs text-[#587076]">
              Percentual de avanço em relação aos novos contatos do período
            </p>
          </CardHeader>
          <CardContent>
            <div
              className="h-[360px]"
              role="img"
              aria-label="Gráfico da taxa de conversão por etapa comercial"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={relatorio.conversaoEtapas}
                  layout="vertical"
                  margin={{ left: 18, right: 18 }}
                >
                  <CartesianGrid horizontal={false} stroke="#123f4715" />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tickFormatter={(valor) => `${valor}%`}
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="etapa"
                    width={118}
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={estiloTooltip}
                    formatter={(valor, _nome, item) => [
                      `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(Number(valor))}% (${item.payload.quantidade} oportunidades)`,
                      "Taxa de conversão",
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }} />
                  <Bar dataKey="taxa" name="Taxa de conversão (%)" radius={[0, 8, 8, 0]}>
                    {relatorio.conversaoEtapas.map((etapa) => (
                      <Cell key={etapa.etapa} fill={etapa.cor} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0 rounded-2xl border-[#123f47]/10">
          <CardHeader>
            <CardTitle className="text-lg">Meta, realizado e previsto</CardTitle>
            <p className="text-xs text-[#587076]">
              Comparação financeira por responsável no cenário atual
            </p>
          </CardHeader>
          <CardContent>
            <div
              className="h-[360px]"
              role="img"
              aria-label="Gráfico comparativo de meta, realizado e previsto por responsável"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={relatorio.desempenho} margin={{ top: 10, right: 8, left: -8 }}>
                  <CartesianGrid vertical={false} stroke="#123f4715" strokeDasharray="4 6" />
                  <XAxis
                    dataKey="responsavel"
                    tick={{ fontSize: 10 }}
                    tickFormatter={(valor) => String(valor).split(" ")[0]}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10 }}
                    tickFormatter={(valor) => `${Math.round(Number(valor) / 1_000_000)} mi`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={estiloTooltip}
                    formatter={(valor) => formatarValorCompacto(Number(valor))}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }} />
                  <Bar
                    dataKey="meta"
                    name="Meta"
                    fill={PALETA_GRAFICOS.dourado}
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="realizado"
                    name="Realizado"
                    fill={PALETA_GRAFICOS.esmeralda}
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="previsto"
                    name="Previsto"
                    fill={PALETA_GRAFICOS.violeta}
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-5 overflow-hidden rounded-2xl border-[#123f47]/10">
        <CardHeader>
          <CardTitle className="text-lg">Desempenho fictício por responsável</CardTitle>
          <p className="text-xs text-[#587076]">
            Volumes, resultados e atingimento da meta no período escolhido
          </p>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-xs">
              <thead className="bg-[#f6f4ef] text-[#587076]">
                <tr>
                  {[
                    "Responsável",
                    "Leads",
                    "Visitas",
                    "Propostas",
                    "Ganhos",
                    "Meta",
                    "Realizado",
                    "Previsto",
                    "Atingimento",
                  ].map((rotulo) => (
                    <th key={rotulo} scope="col" className="px-4 py-3 font-semibold">
                      {rotulo}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {relatorio.desempenho.map((item) => (
                  <tr key={item.responsavel} className="border-t border-[#123f47]/10 bg-white">
                    <th scope="row" className="whitespace-nowrap px-4 py-3 font-semibold">
                      <span
                        className="mr-2 inline-block size-2 rounded-full"
                        style={{ backgroundColor: item.cor }}
                      />
                      {item.responsavel}
                    </th>
                    <td className="px-4 py-3">{item.leads}</td>
                    <td className="px-4 py-3">{item.visitas}</td>
                    <td className="px-4 py-3">{item.propostas}</td>
                    <td className="px-4 py-3">{item.ganhos}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {formatarValorCompacto(item.meta)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-emerald-700">
                      {formatarValorCompacto(item.realizado)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-violet-700">
                      {formatarValorCompacto(item.previsto)}
                    </td>
                    <td className="px-4 py-3">{formatadorPercentual.format(item.atingimento)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <CartaoAnalise
          titulo="Velocidade de atendimento"
          valor="7 min"
          detalhe="Tempo médio sintético até o primeiro contato"
          tom="bg-violet-600"
        />
        <CartaoAnalise
          titulo="Retorno sobre mídia"
          valor="6,2×"
          detalhe="Receita potencial fictícia sobre investimento"
          tom="bg-orange-500"
        />
        <CartaoAnalise
          titulo="Qualidade dos dados"
          valor="92%"
          detalhe="Leads sintéticos com cadastro completo"
          tom="bg-emerald-600"
        />
      </div>
    </>
  );
}

function CartaoAnalise({
  titulo,
  valor,
  detalhe,
  tom,
}: {
  titulo: string;
  valor: string;
  detalhe: string;
  tom: string;
}) {
  return (
    <Card className="overflow-hidden rounded-2xl border-[#123f47]/10">
      <CardContent className="flex items-center gap-4 p-5">
        <span className={cn("h-16 w-2 shrink-0 rounded-full", tom)} />
        <div>
          <p className="text-xs font-semibold text-[#587076]">{titulo}</p>
          <strong className="mt-1 block text-3xl">{valor}</strong>
          <p className="mt-1 text-xs text-[#587076]">{detalhe}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function InteligenciaArtificial({
  insights,
  decisoesComerciais,
  onRegistrarDecisao,
  playbooksComerciais,
  onAlternarEtapaPlaybook,
  resultadosPlaybooks,
  onRegistrarResultadoPlaybook,
  playbooksMelhoriaContinua,
  onReaplicarAprendizado,
  experimentosPlaybooks,
  onCriarExperimento,
  onRegistrarResultadoExperimento,
  onRegistrarDecisaoPortfolio,
  rolloutsExperimentos,
  onAvancarRollout,
  onPausarRollout,
  onRetomarRollout,
  onReverterRollout,
  onRegistrarResultadoEtapaRollout,
  onSimularReaplicacaoAprendizadoRollout,
  onRegistrarDecisaoPoliticaAprendizado,
  onControlarAdocaoPolitica,
  onRegistrarAderenciaPolitica,
  periodo,
  responsavel,
  onSelecionarPeriodo,
  onSelecionarResponsavel,
}: {
  insights: ResumoInsightsComerciaisSinteticos;
  decisoesComerciais: DecisoesComerciaisSinteticas;
  onRegistrarDecisao: (
    recomendacao: RecomendacaoComercialSintetica,
    estado: AcaoDecisaoComercial,
  ) => void;
  playbooksComerciais: PlaybooksComerciaisSinteticos;
  onAlternarEtapaPlaybook: (playbook: PlaybookComercialSintetico, etapaId: string) => void;
  resultadosPlaybooks: ResultadosPlaybooksComerciaisSinteticos;
  onRegistrarResultadoPlaybook: RegistrarResultadoPlaybook;
  playbooksMelhoriaContinua: PlaybooksMelhoriaContinuaSinteticos;
  onReaplicarAprendizado: ReaplicarAprendizadoPlaybook;
  experimentosPlaybooks: ExperimentosPlaybooksSinteticos;
  onCriarExperimento: CriarExperimentoPlaybook;
  onRegistrarResultadoExperimento: RegistrarResultadoExperimentoPlaybook;
  onRegistrarDecisaoPortfolio: RegistrarDecisaoPortfolio;
  rolloutsExperimentos: RolloutsExperimentosSinteticos;
  onAvancarRollout: ControlarRollout;
  onPausarRollout: ControlarRollout;
  onRetomarRollout: ControlarRollout;
  onReverterRollout: ControlarRollout;
  onRegistrarResultadoEtapaRollout: RegistrarResultadoEtapaRollout;
  onSimularReaplicacaoAprendizadoRollout: SimularReaplicacaoAprendizadoRollout;
  onRegistrarDecisaoPoliticaAprendizado: RegistrarDecisaoPoliticaAprendizado;
  onControlarAdocaoPolitica: ControlarAdocaoPolitica;
  onRegistrarAderenciaPolitica: RegistrarAderenciaPolitica;
  periodo: PeriodoRelatorioComercial;
  responsavel: FiltroResponsavelRelatorio;
  onSelecionarPeriodo: (periodo: PeriodoRelatorioComercial) => void;
  onSelecionarResponsavel: (responsavel: FiltroResponsavelRelatorio) => void;
}) {
  const leituraPrincipal = insights.insights[0];
  return (
    <>
      <CabecalhoPagina
        titulo="Inteligência artificial"
        descricao="Entenda por que cada prioridade comercial foi sugerida e simule a próxima ação — sempre com confirmação humana."
      />
      <Card className="rounded-2xl border-[#123f47]/10 bg-gradient-to-r from-violet-50 via-white to-orange-50">
        <CardContent className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_0.9fr] lg:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-700">
              Recomendações comerciais explicáveis
            </p>
            <h2 className="mt-1 text-lg font-semibold">Escolha o contexto da análise</h2>
            <p className="mt-1 text-xs leading-5 text-[#587076]">
              Filtros compartilhados com Dashboard e Análises; nenhum dado real é consultado.
            </p>
          </div>
          <FiltrosRelatorioComercial
            periodo={periodo}
            responsavel={responsavel}
            onSelecionarPeriodo={onSelecionarPeriodo}
            onSelecionarResponsavel={onSelecionarResponsavel}
            contexto="ia"
          />
        </CardContent>
      </Card>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <CentralDecisoesComerciais
          resumo={insights}
          modo="detalhado"
          decisoesComerciais={decisoesComerciais}
          onRegistrarDecisao={onRegistrarDecisao}
          playbooksComerciais={playbooksComerciais}
          onAlternarEtapaPlaybook={onAlternarEtapaPlaybook}
          resultadosPlaybooks={resultadosPlaybooks}
          onRegistrarResultadoPlaybook={onRegistrarResultadoPlaybook}
          playbooksMelhoriaContinua={playbooksMelhoriaContinua}
          onReaplicarAprendizado={onReaplicarAprendizado}
          experimentosPlaybooks={experimentosPlaybooks}
          onCriarExperimento={onCriarExperimento}
          onRegistrarResultadoExperimento={onRegistrarResultadoExperimento}
          onRegistrarDecisaoPortfolio={onRegistrarDecisaoPortfolio}
        />

        <Card className="flex min-h-[560px] flex-col overflow-hidden rounded-2xl border-violet-200 bg-white xl:sticky xl:top-5 xl:self-start">
          <div className="flex items-center gap-3 border-b border-violet-100 bg-gradient-to-r from-violet-50 to-white p-5">
            <span className="flex size-11 items-center justify-center rounded-xl bg-violet-600 text-white">
              <Bot className="size-5" />
            </span>
            <div>
              <h2 className="font-semibold">Assistente Real One</h2>
              <p className="text-xs text-[#587076]">Dados fictícios da {CONTEXTO_DEMONSTRACAO.tenant.nome}</p>
            </div>
            <Badge className="ml-auto bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
              Disponível
            </Badge>
          </div>
          <div className="flex-1 space-y-4 p-5">
            <div className="max-w-[88%] rounded-2xl rounded-tl-md bg-[#f4f0fa] p-4 text-sm leading-6">
              <strong className="mb-1 block text-violet-800">Leitura do recorte</strong>
              {leituraPrincipal.titulo}: {leituraPrincipal.leitura}
            </div>
            <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-md bg-[#123f47] p-4 text-sm leading-6 text-white">
              Como a IA chegou a esta leitura?
            </div>
            <div className="max-w-[88%] rounded-2xl rounded-tl-md bg-[#f4f0fa] p-4 text-sm leading-6">
              <strong className="mb-1 block text-violet-800">Explicação do cálculo</strong>
              {leituraPrincipal.explicacao}
              <span className="mt-3 block rounded-xl border border-violet-200 bg-white p-3 text-xs text-[#587076]">
                <strong className="block text-[#123f47]">Evidência sintética</strong>
                {leituraPrincipal.evidencia}
              </span>
            </div>
            <div className="rounded-2xl border border-orange-200 bg-orange-50 p-4 text-xs leading-5 text-orange-950">
              <strong className="block">Controle humano obrigatório</strong>
              Nenhuma ação será executada automaticamente. Os botões apenas exibem uma confirmação
              visual nesta sessão.
            </div>
          </div>
          <div className="border-t border-[#123f47]/10 p-4">
            <div className="flex gap-2">
              <Input
                className="h-11 rounded-xl"
                placeholder="Pergunte sobre este recorte comercial"
                aria-label="Mensagem para o assistente"
              />
              <Button
                size="icon"
                className="size-11 shrink-0 rounded-xl bg-violet-600 hover:bg-violet-700"
                aria-label="Enviar mensagem"
                onClick={() =>
                  confirmarAcaoSintetica(
                    "Resposta sintética preparada",
                    "O assistente não recebeu nem armazenou uma mensagem real.",
                  )
                }
              >
                <Send className="size-4" />
              </Button>
            </div>
            <p className="mt-2 text-center text-[10px] text-[#587076]">
              Conteúdo fictício e explicável. Confirme informações antes de agir.
            </p>
          </div>
        </Card>
      </div>

      <CentralGovernancaRolloutsSinteticos
        modo="detalhado"
        rollouts={rolloutsExperimentos}
        onAvancar={onAvancarRollout}
        onPausar={onPausarRollout}
        onRetomar={onRetomarRollout}
        onReverter={onReverterRollout}
        onRegistrarResultado={onRegistrarResultadoEtapaRollout}
        onSimularReaplicacao={onSimularReaplicacaoAprendizadoRollout}
        onRegistrarDecisaoPolitica={onRegistrarDecisaoPoliticaAprendizado}
        onControlarAdocao={onControlarAdocaoPolitica}
        onRegistrarAderencia={onRegistrarAderenciaPolitica}
      />
    </>
  );
}

function SitesEPaginas({
  paginasCriadas,
  campanhasCriadas,
  onCriarPagina,
}: {
  paginasCriadas: PaginaSinteticaCriada[];
  campanhasCriadas: CampanhaSinteticaCriada[];
  onCriarPagina: (pagina: PaginaSinteticaCriada) => void;
}) {
  return (
    <>
      <CabecalhoPagina
        titulo="Sites e páginas"
        descricao="Edite conteúdo, organize páginas de captura e acompanhe a qualidade da presença digital de cada empresa."
        acao={
          <NovaPaginaSinteticaDialog
            onConfirmar={(pagina) => {
              onCriarPagina(pagina);
              confirmarAcaoSintetica(
                "Rascunho de página criado",
                `${pagina.titulo} ficará visível somente nesta sessão.`,
              );
            }}
          />
        }
      />
      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <Card className="overflow-hidden rounded-2xl border-[#123f47]/10">
          <div className="flex items-center gap-2 border-b border-[#123f47]/10 bg-[#f0ede6] px-4 py-3">
            <span className="size-2.5 rounded-full bg-rose-400" />
            <span className="size-2.5 rounded-full bg-amber-400" />
            <span className="size-2.5 rounded-full bg-emerald-400" />
            <div className="ml-3 flex-1 rounded-lg bg-white px-3 py-1.5 text-center text-[11px] text-[#587076]">
              {CONTEXTO_DEMONSTRACAO.tenant.dominio}/imoveis
            </div>
          </div>
          <div className="relative min-h-[430px] overflow-hidden bg-[#123f47] p-7 text-white sm:p-10">
            <div className="absolute right-[-8%] top-[-20%] size-72 rounded-full bg-[#9dd7d2]/15 blur-2xl" />
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#9dd7d2]">
              Seleção Horizonte
            </p>
            <h2 className="mt-5 max-w-lg text-4xl leading-tight sm:text-5xl">
              Imóveis extraordinários para histórias únicas.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-6 text-white/65">
              Curadoria imobiliária, tecnologia e atendimento consultivo em uma experiência
              integrada.
            </p>
            <Button
              className="mt-7 rounded-xl bg-[#d6a84b] text-[#123f47] hover:bg-[#e1b75b]"
              onClick={() =>
                confirmarAcaoSintetica(
                  "Vitrine sintética aberta",
                  "A navegação permanece dentro da prévia da empresa fictícia.",
                )
              }
            >
              Explorar imóveis
            </Button>
            <div className="mt-10 grid grid-cols-3 gap-3">
              {propriedades.map((imovel) => (
                <div key={imovel.titulo} className="overflow-hidden rounded-xl bg-white/10">
                  <img src={imovel.imagem} alt="" className="aspect-[4/3] w-full object-cover" />
                  <p className="truncate px-3 py-2 text-[10px] text-white/80">
                    {imovel.bairro.split(" · ")[0]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Card>
        <div className="space-y-4">
          <Card className="rounded-2xl border-[#123f47]/10">
            <CardContent className="p-5">
              <p className="text-xs font-semibold text-[#587076]">Qualidade da página</p>
              <strong className="mt-2 block text-3xl">94/100</strong>
              <Progress value={94} className="mt-4" />
              <ul className="mt-4 space-y-2 text-xs text-[#587076]">
                <li className="flex gap-2">
                  <CheckCircle2 className="size-4 text-emerald-600" />
                  Responsiva em celular e computador
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="size-4 text-emerald-600" />
                  Título e descrição configurados
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="size-4 text-emerald-600" />
                  Formulário conectado ao funil
                </li>
              </ul>
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-[#123f47]/10">
            <CardContent className="p-5">
              <WandSparkles className="size-6 text-violet-600" />
              <h3 className="mt-4 font-semibold">Assistente de conteúdo</h3>
              <p className="mt-2 text-sm leading-6 text-[#587076]">
                Gere títulos, descrições, textos para redes sociais e informações para mecanismos de
                busca.
              </p>
              <Button
                variant="outline"
                className="mt-4 w-full rounded-xl"
                onClick={() =>
                  confirmarAcaoSintetica(
                    "Conteúdo de exemplo criado",
                    "A inteligência artificial gerou apenas uma simulação visual.",
                  )
                }
              >
                Criar conteúdo com IA
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      <Card className="mt-5 rounded-2xl border-[#123f47]/10">
        <CardHeader className="flex-row items-start justify-between gap-3">
          <div>
            <CardTitle className="text-lg">Rascunhos criados nesta sessão</CardTitle>
            <p className="mt-1 text-xs text-[#587076]">
              Prévia local para revisão; nenhuma página será publicada.
            </p>
          </div>
          <Badge variant="secondary">{paginasCriadas.length}</Badge>
        </CardHeader>
        <CardContent>
          {paginasCriadas.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#123f47]/15 p-6 text-center">
              <FileText className="mx-auto size-6 text-[#587076]" />
              <p className="mt-2 text-sm font-semibold">Nenhum rascunho criado</p>
              <p className="mt-1 text-xs text-[#587076]">
                Use “Criar página” para testar a jornada completa.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {paginasCriadas.map((pagina) => (
                <article
                  key={pagina.caminho}
                  className="rounded-xl border border-[#123f47]/10 bg-[#faf8f4] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-semibold">{pagina.titulo}</h2>
                      <p className="mt-1 text-xs font-medium text-violet-700">{pagina.caminho}</p>
                    </div>
                    <Badge variant="outline">Rascunho</Badge>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[#587076]">{pagina.objetivo}</p>
                  <div className="mt-4 rounded-lg bg-white px-3 py-2 text-xs">
                    Botão principal: <strong>{pagina.chamada}</strong>
                  </div>
                  <p className="mt-3 text-xs font-medium text-[#587076]">
                    {campanhasCriadas.filter(
                      (campanha) => campanha.paginaDestino === pagina.caminho,
                    ).length === 1
                      ? "Associada a 1 campanha sintética"
                      : `Associada a ${
                          campanhasCriadas.filter(
                            (campanha) => campanha.paginaDestino === pagina.caminho,
                          ).length
                        } campanhas sintéticas`}
                  </p>
                </article>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

function Integracoes() {
  return (
    <>
      <CabecalhoPagina
        titulo="Central de integrações"
        descricao="Entenda o papel de cada canal, sua situação atual e o que será necessário antes de conectá-lo com credenciais reais."
        acao={
          <Button
            variant="outline"
            className="rounded-xl"
            onClick={() =>
              confirmarAcaoSintetica(
                "Preferências de integração",
                "Nenhum token, conta ou provedor foi acessado.",
              )
            }
          >
            <Settings2 className="mr-2 size-4" />
            Preferências
          </Button>
        }
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {integracoesSinteticas.map((integracao) => (
          <Card
            key={integracao.nome}
            className="group rounded-2xl border-[#123f47]/10 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <span
                  className={cn(
                    "flex size-11 items-center justify-center rounded-xl text-white",
                    integracao.cor,
                  )}
                >
                  <Network className="size-5" />
                </span>
                <Badge
                  variant="outline"
                  className="max-w-[150px] whitespace-normal text-right text-[10px] leading-4"
                >
                  {integracao.estado}
                </Badge>
              </div>
              <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8a6a35]">
                {integracao.grupo}
              </p>
              <h2 className="mt-1 text-lg font-semibold">{integracao.nome}</h2>
              <p className="mt-2 min-h-16 text-sm leading-5 text-[#587076]">
                {integracao.descricao}
              </p>
              <Button
                variant="ghost"
                className="mt-3 w-full justify-between rounded-xl px-0 hover:bg-transparent"
                onClick={() =>
                  confirmarAcaoSintetica(
                    `Configuração de ${integracao.nome}`,
                    "A jornada foi aberta como contrato visual, sem credenciais reais.",
                  )
                }
              >
                Ver configuração{" "}
                <ArrowRight className="size-4 transition group-hover:translate-x-1" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="mt-5 rounded-2xl border-sky-200 bg-gradient-to-r from-sky-50 to-white">
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white">
            <MessageCircle className="size-5" />
          </span>
          <div className="flex-1">
            <h2 className="font-semibold text-sky-950">Conexões reais permanecem protegidas</h2>
            <p className="mt-1 text-sm leading-6 text-sky-900/65">
              Esta demonstração apresenta jornadas e contratos. Tokens, campanhas, contas e leads
              reais só serão conectados em uma etapa autorizada.
            </p>
          </div>
          <Button
            variant="outline"
            className="rounded-xl border-sky-300 bg-white text-sky-900"
            onClick={() =>
              confirmarAcaoSintetica(
                "Plano de conexão protegido",
                "A ativação real permanece fora desta homologação.",
              )
            }
          >
            Ver plano de conexão <ExternalLink className="ml-2 size-4" />
          </Button>
        </CardContent>
      </Card>
    </>
  );
}
