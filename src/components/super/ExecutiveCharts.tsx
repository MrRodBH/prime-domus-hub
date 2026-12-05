import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Lightbulb, Loader2, Sparkles, Target, TrendingUp } from "lucide-react";
import { Area, AreaChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { generateSuperAiInsights, getSuperFinanceUsage, getSuperLeadTrend } from "@/lib/api/super-control-plane.functions";

const PALETTE = ["#0f766e", "#c9a227", "#475569", "#c2410c", "#16a34a", "#7c3aed"];
const TIPO = {
  churn: { icon: <AlertTriangle className="size-4" />, color: PALETTE[3], label: "Risco de churn" },
  upgrade: { icon: <TrendingUp className="size-4" />, color: PALETTE[1], label: "Oportunidade de upgrade" },
  acao: { icon: <Target className="size-4" />, color: PALETTE[0], label: "Ação operacional" },
} as const;

export function ExecutiveCharts() {
  const trend = useQuery({ queryKey: ["super-lead-trend"], queryFn: () => getSuperLeadTrend(), staleTime: 60_000 });
  const usage = useQuery({ queryKey: ["super-finance-usage"], queryFn: () => getSuperFinanceUsage(), staleTime: 30_000 });
  const ai = useMutation({ mutationFn: useServerFn(generateSuperAiInsights) });
  const tenants = usage.data?.tenants ?? [];
  const HEALTH = { saudavel: { label: "Saudável", color: PALETTE[4] }, atencao: { label: "Atenção", color: PALETTE[1] }, risco: { label: "Risco", color: PALETTE[3] } } as const;
  const healthData = (Object.keys(HEALTH) as (keyof typeof HEALTH)[]).map((k) => ({ name: HEALTH[k].label, value: tenants.filter((t) => t.health.nivel === k).length, color: HEALTH[k].color }));
  const prioridade = [...tenants].filter((t) => t.health.nivel !== "saudavel" || t.health.upgrade.length).sort((a, b) => (b.health.diasSemAcesso ?? 9999) - (a.health.diasSemAcesso ?? 9999)).slice(0, 10);
  const plans = Object.entries(tenants.reduce<Record<string, number>>((a, t) => { const k = t.planName ?? t.planCode ?? "Sem plano"; a[k] = (a[k] ?? 0) + 1; return a; }, {})).map(([name, value]) => ({ name, value }));
  const trendData = (trend.data ?? []).map((d) => ({ ...d, label: d.dia.slice(8, 10) + "/" + d.dia.slice(5, 7) }));

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden border-primary/30">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-primary/5 p-5">
          <div className="flex items-center gap-2"><Sparkles className="size-5 text-primary" /><div><h2 className="font-semibold">Insights da IA</h2><p className="text-xs text-muted-foreground">Saúde dos clientes: assinatura, acesso à plataforma e limites do plano.</p></div></div>
          <Button onClick={() => ai.mutate(undefined)} disabled={ai.isPending}>{ai.isPending ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Sparkles className="mr-2 size-4" />}Atualizar análise inteligente</Button>
        </div>
        <div className="p-5">
          {ai.isError ? <p className="text-sm text-destructive">{ai.error instanceof Error ? ai.error.message : "Falha na análise."}</p>
            : !ai.data ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Lightbulb className="size-4" />Clique em "Atualizar análise inteligente" para gerar o diagnóstico.</p>
            : <div className="space-y-4">
                <p className="text-sm">{ai.data.resumo}</p>
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{ai.data.insights.map((i, n) => { const t = TIPO[i.tipo]; return (
                  <div key={n} className="rounded-lg border-l-4 bg-muted/30 p-4" style={{ borderLeftColor: t.color }}>
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-medium" style={{ color: t.color }}>{t.icon}{t.label}</div>
                    <p className="font-medium">{i.titulo}</p><p className="mt-1 text-sm text-muted-foreground">{i.detalhe}</p>
                  </div>); })}</div>
                <p className="text-xs text-muted-foreground">Gerado em {new Date(ai.data.geradoEm).toLocaleString("pt-BR")}</p>
              </div>}
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Card className="p-5"><h2 className="mb-3 font-semibold">Evolução de leads — 30 dias</h2>
          <div className="h-64"><ResponsiveContainer><AreaChart data={trendData}><defs><linearGradient id="gLeads" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={PALETTE[0]} stopOpacity={0.5} /><stop offset="100%" stopColor={PALETTE[0]} stopOpacity={0.02} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="label" interval={4} fontSize={11} /><YAxis allowDecimals={false} fontSize={11} /><Tooltip /><Area type="monotone" dataKey="leads" name="Leads" stroke={PALETTE[0]} strokeWidth={2} fill="url(#gLeads)" /></AreaChart></ResponsiveContainer></div>
        </Card>
        <Card className="p-5"><h2 className="mb-3 font-semibold">Empresas por plano</h2>
          <div className="h-64"><ResponsiveContainer><PieChart><Pie data={plans} dataKey="value" nameKey="name" innerRadius={55} outerRadius={88} paddingAngle={3}>{plans.map((_, i) => <Cell key={i} fill={PALETTE[(i + 1) % PALETTE.length]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></div>
        </Card>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1fr_1.6fr]">
        <Card className="p-5"><h2 className="mb-3 font-semibold">Saúde dos clientes</h2>
          <div className="h-64"><ResponsiveContainer><PieChart><Pie data={healthData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={88} paddingAngle={3}>{healthData.map((d, i) => <Cell key={i} fill={d.color} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></div>
        </Card>
        <Card className="overflow-x-auto p-5"><h2 className="mb-3 font-semibold">Prioridades — acesso, pagamento e limites</h2>
          {prioridade.length ? <table className="w-full min-w-[560px] text-sm"><thead className="text-left text-xs uppercase text-muted-foreground"><tr className="border-b"><th className="py-2">Empresa</th><th>Último acesso</th><th>Situação</th><th>Motivo</th></tr></thead>
            <tbody>{prioridade.map((t) => <tr key={t.id} className="border-b last:border-0"><td className="py-3 font-medium">{t.nome}</td><td>{t.lastAccessAt ? new Date(t.lastAccessAt).toLocaleDateString("pt-BR") : "Nunca"}</td><td><span className="font-medium" style={{ color: HEALTH[t.health.nivel].color }}>{HEALTH[t.health.nivel].label}</span></td><td className="text-muted-foreground">{[...t.health.motivos, ...t.health.upgrade.map((u) => "Upgrade: " + u)].join(" · ")}</td></tr>)}</tbody></table>
            : <p className="text-sm text-muted-foreground">Todas as empresas estão em dia, acessando a plataforma e dentro dos limites.</p>}
        </Card>
      </div>
    </div>
  );
}
