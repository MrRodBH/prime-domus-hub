// Gestão Equipe: visão analítica do CRM por corretor e por equipe. Apresentação única para o painel e a demonstração.
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ExternalLink, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { resumirEquipe, type ClienteEquipe, type Temperatura } from "@/lib/gestao-equipe";

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const dataCurta = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("pt-BR") : "—");
const COR: Record<Temperatura, string> = { quente: "#c0392b", morno: "#e0b100", frio: "#2b6cb0" };
const ROTULO: Record<Temperatura, string> = { quente: "Quente", morno: "Morno", frio: "Frio" };
const PERIODOS = [{ valor: "7", rotulo: "Últimos 7 dias" }, { valor: "30", rotulo: "Últimos 30 dias" }, { valor: "90", rotulo: "Últimos 90 dias" }, { valor: "tudo", rotulo: "Todo o período" }] as const;
const SITUACOES = [{ valor: "todas", rotulo: "Todas as situações" }, { valor: "quente", rotulo: "Quentes" }, { valor: "morno", rotulo: "Mornos" }, { valor: "frio", rotulo: "Frios" }, { valor: "nao", rotulo: "Sem temperatura" }, { valor: "sem", rotulo: "Sem atendimento" }] as const;
const TODOS = "__todos__";

function Indicador({ titulo, valor, detalhe, cor }: { titulo: string; valor: string | number; detalhe?: string; cor?: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {cor ? <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: cor }} /> : null}{titulo}
        </p>
        <p className="mt-1 font-heading text-2xl font-bold">{valor}</p>
        {detalhe ? <p className="text-xs text-muted-foreground">{detalhe}</p> : null}
      </CardContent>
    </Card>
  );
}

export function GestaoEquipeView({ clientes, verEquipe, siteUrl, agora }: {
  clientes: ClienteEquipe[];
  /** Administrador/gerente: vê todos os corretores e a comparação da equipe. Corretor: só a própria carteira. */
  verEquipe: boolean;
  /** Endereço público do site da empresa, para o link do imóvel; sem site no ar o imóvel aparece só pelo nome. */
  siteUrl: string | null;
  agora: Date;
}) {
  const [corretor, setCorretor] = useState(TODOS);
  const [periodo, setPeriodo] = useState<(typeof PERIODOS)[number]["valor"]>("30");
  const [situacao, setSituacao] = useState<(typeof SITUACOES)[number]["valor"]>("todas");
  const [busca, setBusca] = useState("");

  const corretores = useMemo(() => [...new Set(clientes.map((c) => c.corretor ?? "Sem corretor"))].sort((a, b) => a.localeCompare(b)), [clientes]);
  const resumo = useMemo(() => resumirEquipe(clientes, {
    corretor: corretor === TODOS ? null : corretor,
    inicio: periodo === "tudo" ? null : new Date(agora.getTime() - Number(periodo) * 86_400_000),
    fim: null, agora,
  }), [clientes, corretor, periodo, agora]);
  const termo = busca.trim().toLowerCase();
  const linhas = resumo.linhas.filter((l) =>
    (situacao === "todas" || (situacao === "sem" ? l.semAtendimento : situacao === "nao" ? l.ativo && l.temperatura === null : l.temperatura === situacao)) &&
    (termo === "" || l.cliente.nome.toLowerCase().includes(termo) || l.cliente.telefone.includes(termo) || l.corretor.toLowerCase().includes(termo)));
  const t = resumo.totais;
  const parado = (temp: Temperatura) => (t.mediaParado[temp] === null ? "sem atendimento registrado" : `${t.mediaParado[temp]} dia(s) em média sem contato`);
  const pizza = (["quente", "morno", "frio"] as const).map((k) => ({ nome: ROTULO[k], valor: k === "quente" ? t.quentes : k === "morno" ? t.mornos : t.frios, cor: COR[k] }));

  if (clientes.length === 0) {
    return (
      <Card><CardContent className="p-10 text-center">
        <p className="font-semibold">Ainda não há clientes no CRM.</p>
        <p className="mt-1 text-sm text-muted-foreground">Os indicadores da equipe são calculados a partir dos clientes, atendimentos e visitas registrados no CRM.</p>
      </CardContent></Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        {verEquipe ? (
          <Select value={corretor} onValueChange={setCorretor}>
            <SelectTrigger className="w-56" aria-label="Corretor"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value={TODOS}>Todos os corretores</SelectItem>{corretores.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        ) : null}
        <Select value={periodo} onValueChange={(v) => setPeriodo(v as typeof periodo)}>
          <SelectTrigger className="w-48" aria-label="Período"><SelectValue /></SelectTrigger>
          <SelectContent>{PERIODOS.map((p) => <SelectItem key={p.valor} value={p.valor}>{p.rotulo}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={situacao} onValueChange={(v) => setSituacao(v as typeof situacao)}>
          <SelectTrigger className="w-52" aria-label="Situação"><SelectValue /></SelectTrigger>
          <SelectContent>{SITUACOES.map((s) => <SelectItem key={s.valor} value={s.valor}>{s.rotulo}</SelectItem>)}</SelectContent>
        </Select>
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar cliente, telefone ou corretor" className="pl-9" aria-label="Buscar" />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Indicador titulo="Quentes" cor={COR.quente} valor={t.quentes} detalhe={`VGV ${moeda.format(t.vgvQuente)} · ${parado("quente")}`} />
        <Indicador titulo="Mornos" cor={COR.morno} valor={t.mornos} detalhe={parado("morno")} />
        <Indicador titulo="Frios" cor={COR.frio} valor={t.frios} detalhe={parado("frio")} />
        <Indicador titulo="Sem atendimento" valor={t.semAtendimento} detalhe="clientes ativos sem nenhum contato registrado" />
        <Indicador titulo="Clientes atendidos" valor={t.atendidos} detalhe={`de ${t.clientes} na carteira, no período`} />
        <Indicador titulo="Visitas realizadas" valor={t.visitas} detalhe="no período selecionado" />
        <Indicador titulo="Próxima ação" valor={t.comAcao} detalhe={`com ação agendada · ${t.semAcao} sem ação`} />
        <Indicador titulo="Negócios fechados" valor={t.fechados} detalhe={`${t.encerrados} perdido(s) ou descartado(s)`} />
      </div>
      <p className="text-xs text-muted-foreground">
        A temperatura é a que o corretor marca na ficha de cada cliente, no CRM. {t.semTemperatura > 0 ? `${t.semTemperatura} cliente(s) ativo(s) ainda sem temperatura marcada.` : "Todos os clientes ativos têm temperatura marcada."}
      </p>

      <Card>
        <CardHeader><CardTitle className="text-base">Carteira de clientes</CardTitle><CardDescription>{linhas.length} cliente(s) com os filtros atuais.</CardDescription></CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[1120px] text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>{["Cliente", "Corretor", "Etapa", "Temperatura", "Visitas", "Último atendimento", "Última visita", "Imóvel da última visita", "VGV"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {linhas.length === 0 ? <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">Nenhum cliente encontrado com esses filtros.</td></tr> : null}
              {linhas.slice(0, 200).map((l) => (
                <tr key={l.cliente.id}>
                  <td className="px-4 py-3 whitespace-nowrap"><p className="font-medium">{l.cliente.nome}</p><p className="text-xs text-muted-foreground">{l.cliente.telefone || "sem telefone"}</p></td>
                  <td className="px-4 py-3 whitespace-nowrap">{l.corretor}</td>
                  <td className="px-4 py-3">{l.cliente.etapa}</td>
                  <td className="px-4 py-3">
                    {l.temperatura ? <Badge variant="outline" className="gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: COR[l.temperatura] }} />{ROTULO[l.temperatura]}</Badge> : <span className="text-muted-foreground">{l.ativo ? "Não marcada" : "Encerrado"}</span>}
                  </td>
                  <td className="px-4 py-3">{l.visitasPeriodo}</td>
                  <td className="px-4 py-3">{l.semAtendimento ? <span className="font-medium text-destructive">Sem atendimento</span> : dataCurta(l.ultimoAtendimento)}</td>
                  <td className="px-4 py-3">{dataCurta(l.ultimaVisita)}</td>
                  <td className="px-4 py-3">
                    {l.ultimaVisita && l.cliente.imovel ? (
                      siteUrl ? <a href={`${siteUrl}/imovel/${l.cliente.imovel.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary underline-offset-2 hover:underline">{l.cliente.imovel.titulo}<ExternalLink className="h-3.5 w-3.5" /></a> : l.cliente.imovel.titulo
                    ) : "—"}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{l.cliente.valor > 0 ? moeda.format(l.cliente.valor) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {linhas.length > 200 ? <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">Mostrando os 200 primeiros. Use os filtros para refinar.</p> : null}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">{verEquipe ? "Temperatura da carteira por corretor" : "Temperatura da minha carteira"}</CardTitle><CardDescription>Clientes ativos quentes, mornos e frios.</CardDescription></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={resumo.porCorretor} margin={{ left: -16 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="corretor" tick={{ fontSize: 12 }} /><YAxis allowDecimals={false} tick={{ fontSize: 12 }} /><Tooltip /><Legend />
                <Bar isAnimationActive={false} dataKey="quentes" name="Quentes" stackId="t" fill={COR.quente} />
                <Bar isAnimationActive={false} dataKey="mornos" name="Mornos" stackId="t" fill={COR.morno} />
                <Bar isAnimationActive={false} dataKey="frios" name="Frios" stackId="t" fill={COR.frio} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">{verEquipe ? "Atendimentos e visitas por corretor" : "Meus atendimentos e visitas"}</CardTitle><CardDescription>Clientes atendidos e visitas realizadas no período.</CardDescription></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={resumo.porCorretor} margin={{ left: -16 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="corretor" tick={{ fontSize: 12 }} /><YAxis allowDecimals={false} tick={{ fontSize: 12 }} /><Tooltip /><Legend />
                <Bar isAnimationActive={false} dataKey="atendidos" name="Clientes atendidos" fill="#0b4a54" radius={[4, 4, 0, 0]} />
                <Bar isAnimationActive={false} dataKey="visitas" name="Visitas" fill="#c9a227" radius={[4, 4, 0, 0]} />
                <Bar isAnimationActive={false} dataKey="semAtendimento" name="Sem atendimento" fill="#a0344a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">{verEquipe ? "Temperatura da equipe" : "Distribuição da minha carteira"}</CardTitle><CardDescription>Participação de cada temperatura nos clientes ativos.</CardDescription></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie isAnimationActive={false} data={pizza} dataKey="valor" nameKey="nome" innerRadius={55} outerRadius={95} paddingAngle={2}>{pizza.map((p) => <Cell key={p.nome} fill={p.cor} />)}</Pie>
                <Tooltip /><Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">{verEquipe ? "Resumo por corretor" : "Resumo da minha carteira"}</CardTitle><CardDescription>VGV considera apenas os clientes quentes.</CardDescription></CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground"><tr>{["Corretor", "Clientes", "Atendidos", "Visitas", "Quentes", "Sem atend.", "VGV quentes"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-border">
                {resumo.porCorretor.map((g) => <tr key={g.corretor}><td className="px-4 py-3 font-medium">{g.corretor}</td><td className="px-4 py-3">{g.clientes}</td><td className="px-4 py-3">{g.atendidos}</td><td className="px-4 py-3">{g.visitas}</td><td className="px-4 py-3">{g.quentes}</td><td className="px-4 py-3">{g.semAtendimento}</td><td className="px-4 py-3 whitespace-nowrap">{moeda.format(g.vgvQuente)}</td></tr>)}
                {verEquipe && resumo.porCorretor.length > 1 ? <tr className="bg-muted/40 font-semibold"><td className="px-4 py-3">Equipe</td><td className="px-4 py-3">{t.clientes}</td><td className="px-4 py-3">{t.atendidos}</td><td className="px-4 py-3">{t.visitas}</td><td className="px-4 py-3">{t.quentes}</td><td className="px-4 py-3">{t.semAtendimento}</td><td className="px-4 py-3 whitespace-nowrap">{moeda.format(t.vgvQuente)}</td></tr> : null}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
