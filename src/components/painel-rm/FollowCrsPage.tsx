import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

import { PainelLayout } from "@/components/painel-rm/PainelLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CORES,
  CORES_FUNIL,
  DialogDetalheClientes,
  Indicador,
  METRICAS,
  filtrarEtapa,
  formatarData,
  formatarValor,
  moeda,
  montarFunil,
  primeiroNome,
  type DetalheClientes,
  type Metrica,
} from "@/components/painel-rm/follow-comum";
import { useRmCrmPapel } from "@/components/painel-rm/useRmCrmPapel";
import {
  agregarPorCorretor,
  calcularIndicadores,
  ehQuente,
  lerPlanilhaFollow,
  temOferta,
  type LinhaAgregada,
} from "@/lib/follow-planilha";
import {
  excluirSemanaFollow,
  importarPlanilhaFollow,
  listarRegistrosFollow,
  listarSemanasFollow,
  type LinhaFollow,
  type RegistroFollow,
} from "@/lib/api/rm-follow.functions";

export function FollowCrsPage() {
  const { ehAdminOuGestor } = useRmCrmPapel(); const papel = ehAdminOuGestor ? "admin" : null;
  const queryClient = useQueryClient();
  const inputArquivo = useRef<HTMLInputElement>(null);

  const [dataSemana, setDataSemana] = useState(() => new Date().toISOString().slice(0, 10));
  const [previa, setPrevia] = useState<{ nome: string; linhas: LinhaFollow[] } | null>(null);
  const [semanaSel, setSemanaSel] = useState<string>("");
  const [metrica, setMetrica] = useState<Metrica>("clientes");
  const [corretorEvolucao, setCorretorEvolucao] = useState("todos");
  const [comparar, setComparar] = useState<string[]>([]);
  const [detalhe, setDetalhe] = useState<DetalheClientes | null>(null);

  const { data: semanas = [], isLoading: carregandoSemanas } = useQuery({
    queryKey: ["follow", "semanas"],
    queryFn: () => listarSemanasFollow(),
    enabled: papel === "admin",
  });

  const ultimas12 = useMemo(() => semanas.slice(0, 12), [semanas]);
  const idsHistorico = useMemo(() => ultimas12.map((s) => s.id), [ultimas12]);

  const { data: registros = [], isLoading: carregandoRegistros } = useQuery({
    queryKey: ["follow", "registros", idsHistorico],
    queryFn: () => listarRegistrosFollow({ data: { semanas: idsHistorico } }),
    enabled: papel === "admin" && idsHistorico.length > 0,
  });

  const semanaAtiva = semanaSel || ultimas12[0]?.id || "";
  const porSemana = useMemo(() => {
    const mapa = new Map<string, RegistroFollow[]>();
    for (const registro of registros) {
      const atual = mapa.get(registro.semana_id);
      if (atual) atual.push(registro);
      else mapa.set(registro.semana_id, [registro]);
    }
    return mapa;
  }, [registros]);

  const registrosSemana = porSemana.get(semanaAtiva) ?? [];
  const indiceAtiva = ultimas12.findIndex((s) => s.id === semanaAtiva);
  const anteriorId = indiceAtiva >= 0 ? ultimas12[indiceAtiva + 1]?.id : undefined;
  const registrosAnterior = anteriorId ? (porSemana.get(anteriorId) ?? []) : [];

  const kpis = useMemo(() => calcularIndicadores(registrosSemana), [registrosSemana]);
  const kpisAnterior = useMemo(() => calcularIndicadores(registrosAnterior), [registrosAnterior]);
  const conversaoCcvOs = kpis.ofertas > 0 ? (kpis.conversoes / kpis.ofertas) * 100 : 0;
  const conversaoCcvOsAnterior = kpisAnterior.ofertas > 0 ? (kpisAnterior.conversoes / kpisAnterior.ofertas) * 100 : 0;
  const ranking = useMemo(() => agregarPorCorretor(registrosSemana), [registrosSemana]);
  const rankingAnterior = useMemo(() => agregarPorCorretor(registrosAnterior), [registrosAnterior]);

  const funil = useMemo(() => montarFunil(registrosSemana), [registrosSemana]);

  const alertas = useMemo(() => {
    const vencidos = registrosSemana.filter((r) => r.dias_expirar !== null && r.dias_expirar < 0);
    const aVencer = registrosSemana.filter((r) => r.dias_expirar !== null && r.dias_expirar >= 0 && r.dias_expirar <= 7);
    const quentesSemOferta = registrosSemana.filter((r) => ehQuente(r) && !temOferta(r));
    const ticketAltoParado = registrosSemana
      .filter((r) => r.ticket >= 800_000 && r.visitas_confirmadas === 0)
      .sort((a, b) => b.ticket - a.ticket)
      .slice(0, 8);
    return { vencidos, aVencer, quentesSemOferta, ticketAltoParado };
  }, [registrosSemana]);

  const corretores = useMemo(
    () => [...new Set(registros.map((r) => r.corretor_nome))].sort((a, b) => a.localeCompare(b)),
    [registros],
  );

  const evolucao = useMemo(() => {
    return [...ultimas12]
      .reverse()
      .map((semana) => {
        const linhas = (porSemana.get(semana.id) ?? []).filter(
          (r) => corretorEvolucao === "todos" || r.corretor_nome === corretorEvolucao,
        );
        const i = calcularIndicadores(linhas);
        return { semana: formatarData(semana.data_referencia).slice(0, 5), ...i };
      });
  }, [ultimas12, porSemana, corretorEvolucao]);

  const comparacao = useMemo(() => {
    const ids = comparar.length >= 2 ? comparar : ultimas12.slice(0, 2).map((s) => s.id);
    const semanasSel = ultimas12.filter((s) => ids.includes(s.id));
    const nomes = [...new Set(registros.filter((r) => ids.includes(r.semana_id)).map((r) => r.corretor_nome))].sort();
    const linhas = nomes.map((nome) => ({
      corretor: nome,
      valores: semanasSel.map((s) => {
        const dados = agregarPorCorretor(porSemana.get(s.id) ?? []).find((l) => l.corretor === nome);
        return dados ? (dados[metrica] as number) : 0;
      }),
    }));
    return { semanasSel, linhas };
  }, [comparar, ultimas12, registros, porSemana, metrica]);

  const insights = useMemo(() => {
    if (registrosSemana.length === 0) return [];
    const lista: string[] = [];
    const porMetrica = (chave: keyof LinhaAgregada) =>
      [...ranking].sort((a, b) => (b[chave] as number) - (a[chave] as number))[0];
    const topConversao = porMetrica("conversoes");
    const topTicket = porMetrica("ticketMedio");
    const topClientes = porMetrica("clientes");
    if (topClientes) lista.push(`${topClientes.corretor} tem a maior esteira: ${topClientes.clientes} clientes.`);
    if (topConversao && topConversao.conversoes > 0)
      lista.push(`${topConversao.corretor} lidera em conversões: ${topConversao.conversoes} na semana.`);
    if (topTicket) lista.push(`Maior ticket médio: ${topTicket.corretor}, ${moeda.format(topTicket.ticketMedio)}.`);
    const gargalo = [...funil].sort((a, b) => b.total - a.total)[0];
    if (gargalo) lista.push(`Maior concentração no funil: ${gargalo.etapa} (${gargalo.total} clientes).`);
    if (rankingAnterior.length > 0) {
      const variacoes = ranking.map((linha) => {
        const antes = rankingAnterior.find((l) => l.corretor === linha.corretor);
        return { corretor: linha.corretor, delta: linha.clientes - (antes?.clientes ?? 0) };
      });
      const melhor = [...variacoes].sort((a, b) => b.delta - a.delta)[0];
      const pior = [...variacoes].sort((a, b) => a.delta - b.delta)[0];
      if (melhor && melhor.delta > 0) lista.push(`Quem mais cresceu: ${melhor.corretor} (+${melhor.delta} clientes).`);
      if (pior && pior.delta < 0) lista.push(`Maior queda: ${pior.corretor} (${pior.delta} clientes).`);
    }
    if (alertas.vencidos.length > 0) lista.push(`${alertas.vencidos.length} clientes com prazo já vencido.`);
    if (alertas.quentesSemOferta.length > 0)
      lista.push(`${alertas.quentesSemOferta.length} clientes quentes ainda sem oferta — prioridade da semana.`);
    return lista;
  }, [registrosSemana, ranking, rankingAnterior, funil, alertas]);

  const importar = useMutation({
    mutationFn: async () => {
      if (!previa) throw new Error("Escolha a planilha.");
      return importarPlanilhaFollow({
        data: { data_referencia: dataSemana, arquivo_nome: previa.nome, linhas: previa.linhas },
      });
    },
    onSuccess: (resultado) => {
      toast.success(`Planilha importada: ${resultado.total} clientes.`);
      setPrevia(null);
      setSemanaSel(resultado.semana_id);
      if (inputArquivo.current) inputArquivo.current.value = "";
      void queryClient.invalidateQueries({ queryKey: ["follow"] });
    },
    onError: (erro: Error) => toast.error(erro.message),
  });

  const excluir = useMutation({
    mutationFn: (id: string) => excluirSemanaFollow({ data: { id } }),
    onSuccess: () => {
      toast.success("Semana excluída.");
      setSemanaSel("");
      void queryClient.invalidateQueries({ queryKey: ["follow"] });
    },
    onError: (erro: Error) => toast.error(erro.message),
  });

  async function aoEscolherArquivo(arquivo: File | undefined) {
    if (!arquivo) return;
    try {
      const linhas = await lerPlanilhaFollow(arquivo);
      setPrevia({ nome: arquivo.name, linhas });
      toast.success(`Planilha lida: ${linhas.length} clientes.`);
    } catch (erro) {
      setPrevia(null);
      toast.error(erro instanceof Error ? erro.message : "Não consegui ler a planilha.");
    }
  }

  if (papel !== "admin") {
    return (
      <PainelLayout titulo="Follow CRs">
        <Card>
          <CardHeader>
            <CardTitle>Acesso restrito</CardTitle>
            <CardDescription>Esta área de acompanhamento é exclusiva do administrador.</CardDescription>
          </CardHeader>
        </Card>
      </PainelLayout>
    );
  }

  return (
    <PainelLayout
      titulo="Follow CRs"
      descricao="Gestão à vista da performance semanal dos corretores, a partir da planilha recebida."
    >
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Enviar planilha da semana</CardTitle>
            <CardDescription>Informe a data da semana e escolha o arquivo. Reenviar a mesma data substitui os dados.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-[180px_1fr_auto] sm:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="follow-data">Data da semana</Label>
              <Input id="follow-data" type="date" value={dataSemana} onChange={(e) => setDataSemana(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="follow-arquivo">Planilha (.xlsx)</Label>
              <Input
                id="follow-arquivo"
                ref={inputArquivo}
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) => void aoEscolherArquivo(e.target.files?.[0])}
              />
            </div>
            <Button onClick={() => importar.mutate()} disabled={!previa || importar.isPending}>
              {importar.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
              Importar
            </Button>
            {previa && (
              <p className="text-sm text-muted-foreground sm:col-span-3">
                Prévia: <strong>{previa.linhas.length}</strong> clientes ·{" "}
                {[...new Set(previa.linhas.map((l) => l.corretor_nome))].length} corretores · {previa.nome}
              </p>
            )}
          </CardContent>
        </Card>

        {carregandoSemanas || carregandoRegistros ? (
          <p className="text-sm text-muted-foreground">Carregando dados…</p>
        ) : semanas.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              Nenhuma planilha enviada ainda. Envie a primeira semana para ver o painel.
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="semana">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="semana">Semana</TabsTrigger>
              <TabsTrigger value="evolucao">Evolução</TabsTrigger>
              <TabsTrigger value="comparar">Comparar</TabsTrigger>
            </TabsList>

            <TabsContent value="semana" className="space-y-6 pt-4">
              <div className="flex flex-wrap items-end gap-3">
                <div className="min-w-[220px] space-y-1.5">
                  <Label>Semana</Label>
                  <Select value={semanaAtiva} onValueChange={setSemanaSel}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {semanas.map((semana) => (
                        <SelectItem key={semana.id} value={semana.id}>
                          {formatarData(semana.data_referencia)} · {semana.total} clientes
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="min-w-[200px] space-y-1.5">
                  <Label>Indicador do gráfico</Label>
                  <Select value={metrica} onValueChange={(v) => setMetrica(v as Metrica)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {METRICAS.map((m) => (
                        <SelectItem key={m.valor} value={m.valor}>
                          {m.rotulo}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (confirm("Excluir os dados desta semana?")) excluir.mutate(semanaAtiva);
                  }}
                  disabled={excluir.isPending}
                >
                  <Trash2 className="mr-2 h-4 w-4" /> Excluir semana
                </Button>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 xl:flex xl:gap-2">
                <Indicador titulo="BP" valor={kpis.clientes} anterior={kpisAnterior.clientes} />
                <Indicador titulo="VC" valor={kpis.visitas} anterior={kpisAnterior.visitas} />
                <Indicador titulo="OS" valor={kpis.ofertas} anterior={kpisAnterior.ofertas} />
                <Indicador titulo="CCV" valor={kpis.conversoes} anterior={kpisAnterior.conversoes} />
                <Indicador
                  titulo="OS2CCV"
                  valor={conversaoCcvOs}
                  anterior={conversaoCcvOsAnterior}
                  formato="percentual"
                />
                <Indicador titulo="Clientes quentes" valor={kpis.quentes} anterior={kpisAnterior.quentes} />
                <Indicador titulo="TKM" valor={kpis.ticketMedio} anterior={kpisAnterior.ticketMedio} formato="moeda" />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      {METRICAS.find((m) => m.valor === metrica)?.rotulo} por corretor
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={ranking.map((l) => ({ nome: primeiroNome(l.corretor), corretor: l.corretor, valor: l[metrica] }))}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="nome" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={60} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Bar
                          dataKey="valor"
                          radius={[4, 4, 0, 0]}
                          cursor="pointer"
                          onClick={(dados: { payload?: { corretor?: string } }) => {
                            const nome = dados?.payload?.corretor;
                            if (!nome) return;
                            setDetalhe({
                              titulo: nome,
                              linhas: registrosSemana.filter((r) => r.corretor_nome === nome),
                            });
                          }}
                        >
                          <LabelList
                            dataKey="valor"
                            position="top"
                            formatter={(v: number) => formatarValor(metrica, v)}
                            style={{ fontSize: 11, fontWeight: 600, fill: "#333" }}
                          />
                          {ranking.map((_, i) => (
                            <Cell key={i} fill={CORES[i % CORES.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Funil da semana</CardTitle>
                  </CardHeader>
                  <CardContent className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={funil} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" tick={{ fontSize: 11 }} />
                        <YAxis type="category" dataKey="etapa" tick={{ fontSize: 11 }} width={90} />
                        <Bar
                          dataKey="total"
                          radius={[0, 4, 4, 0]}
                          cursor="pointer"
                          onClick={(dados: { payload?: { etapa?: string } }) => {
                            const etapa = dados?.payload?.etapa;
                            if (!etapa) return;
                            setDetalhe({ titulo: etapa, linhas: filtrarEtapa(registrosSemana, etapa) });
                          }}
                        >
                          <LabelList
                            dataKey="total"
                            position="right"
                            style={{ fontSize: 11, fontWeight: 600, fill: "#333" }}
                          />
                          {funil.map((item) => (
                            <Cell key={item.etapa} fill={CORES_FUNIL[item.etapa] ?? "#0b4a54"} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Ranking dos corretores</CardTitle>
                  <CardDescription>Todos os indicadores da semana selecionada.</CardDescription>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-sm">
                    <thead>
                      <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                        <th className="py-2 pr-3">Corretor</th>
                        <th className="py-2 pr-3">Clientes</th>
                        <th className="py-2 pr-3">Visitas</th>
                        <th className="py-2 pr-3">Quentes</th>
                        <th className="py-2 pr-3">Ofertas</th>
                        <th className="py-2 pr-3">Conversões</th>
                        <th className="py-2 pr-3">Ticket total</th>
                        <th className="py-2 pr-3">Ticket médio</th>
                        <th className="py-2">Conversão</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ranking.map((linha) => (
                        <tr key={linha.corretor} className="border-b last:border-0">
                          <td className="py-2 pr-3 font-medium">{linha.corretor}</td>
                          <td className="py-2 pr-3">{linha.clientes}</td>
                          <td className="py-2 pr-3">{linha.visitas}</td>
                          <td className="py-2 pr-3">{linha.quentes}</td>
                          <td className="py-2 pr-3">{linha.ofertas}</td>
                          <td className="py-2 pr-3">{linha.conversoes}</td>
                          <td className="py-2 pr-3">{moeda.format(linha.ticketTotal)}</td>
                          <td className="py-2 pr-3">{moeda.format(linha.ticketMedio)}</td>
                          <td className="py-2">{linha.conversao.toFixed(1)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>

              <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <AlertTriangle className="h-4 w-4 text-destructive" /> Alertas da semana
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="destructive">{alertas.vencidos.length}</Badge> clientes com prazo vencido ·
                      <Badge variant="secondary">{alertas.aVencer.length}</Badge> vencem em até 7 dias
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">{alertas.quentesSemOferta.length}</Badge> clientes quentes sem oferta
                    </div>
                    {alertas.ticketAltoParado.length > 0 && (
                      <div>
                        <p className="mb-1 font-medium">Tickets altos sem visita</p>
                        <ul className="space-y-1 text-muted-foreground">
                          {alertas.ticketAltoParado.map((r) => (
                            <li key={r.id}>
                              {r.cliente} — {moeda.format(r.ticket)} · {primeiroNome(r.corretor_nome)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Leitura rápida</CardTitle>
                    <CardDescription>Pontos para abrir a reunião com a equipe.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc space-y-1.5 pl-4 text-sm">
                      {insights.map((texto) => (
                        <li key={texto}>{texto}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="evolucao" className="space-y-4 pt-4">
              <div className="min-w-[220px] max-w-xs space-y-1.5">
                <Label>Corretor</Label>
                <Select value={corretorEvolucao} onValueChange={setCorretorEvolucao}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Equipe inteira</SelectItem>
                    {corretores.map((nome) => (
                      <SelectItem key={nome} value={nome}>
                        {nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Últimas {ultimas12.length} semanas</CardTitle>
                  <CardDescription>Clientes, visitas, ofertas e conversões semana a semana.</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={evolucao}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="semana" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="clientes" name="Clientes" stroke="#0b4a54" strokeWidth={2} />
                      <Line type="monotone" dataKey="visitas" name="Visitas" stroke="#c9a227" strokeWidth={2} />
                      <Line type="monotone" dataKey="ofertas" name="Ofertas" stroke="#2f7d8c" strokeWidth={2} />
                      <Line type="monotone" dataKey="conversoes" name="Conversões" stroke="#b08b2e" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Ticket médio por semana</CardTitle>
                </CardHeader>
                <CardContent className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={evolucao}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="semana" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => moeda.format(v)} width={90} />
                      <Tooltip formatter={(v: number) => moeda.format(v)} />
                      <Line type="monotone" dataKey="ticketMedio" name="Ticket médio" stroke="#0b4a54" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="comparar" className="space-y-4 pt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Escolha as semanas</CardTitle>
                  <CardDescription>Selecione duas ou mais semanas para comparar corretor a corretor.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-4">
                  {ultimas12.map((semana) => (
                    <label key={semana.id} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={comparar.includes(semana.id)}
                        onCheckedChange={(marcado) =>
                          setComparar((atual) =>
                            marcado ? [...atual, semana.id] : atual.filter((id) => id !== semana.id),
                          )
                        }
                      />
                      {formatarData(semana.data_referencia)}
                    </label>
                  ))}
                </CardContent>
              </Card>

              <div className="min-w-[220px] max-w-xs space-y-1.5">
                <Label>Indicador comparado</Label>
                <Select value={metrica} onValueChange={(v) => setMetrica(v as Metrica)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {METRICAS.map((m) => (
                      <SelectItem key={m.valor} value={m.valor}>
                        {m.rotulo}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    {METRICAS.find((m) => m.valor === metrica)?.rotulo} — comparação
                  </CardTitle>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-sm">
                    <thead>
                      <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                        <th className="py-2 pr-3">Corretor</th>
                        {comparacao.semanasSel.map((s) => (
                          <th key={s.id} className="py-2 pr-3">
                            {formatarData(s.data_referencia)}
                          </th>
                        ))}
                        <th className="py-2">Variação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparacao.linhas.map((linha) => {
                        const primeiro = linha.valores[0] ?? 0;
                        const ultimo = linha.valores[linha.valores.length - 1] ?? 0;
                        const delta = ultimo - primeiro;
                        return (
                          <tr key={linha.corretor} className="border-b last:border-0">
                            <td className="py-2 pr-3 font-medium">{linha.corretor}</td>
                            {linha.valores.map((valor, i) => (
                              <td key={i} className="py-2 pr-3">
                                {formatarValor(metrica, valor)}
                              </td>
                            ))}
                            <td
                              className={`py-2 font-medium ${
                                delta > 0 ? "text-emerald-600" : delta < 0 ? "text-destructive" : "text-muted-foreground"
                              }`}
                            >
                              {delta > 0 ? "+" : ""}
                              {formatarValor(metrica, delta)}
                              {primeiro > 0 && ` (${((delta / primeiro) * 100).toFixed(1)}%)`}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}

        <DialogDetalheClientes detalhe={detalhe} aoFechar={() => setDetalhe(null)} />
      </div>
    </PainelLayout>
  );
}

