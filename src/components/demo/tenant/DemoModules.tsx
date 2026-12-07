// Telas da demonstração pública: mesmo desenho das telas do painel da empresa, com dados fictícios e sem gravação.
import { useMemo, useState, type ReactNode } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Building2, CheckCircle2, ExternalLink, Images, Pencil, Plus, Power, Search, Star, Trash2, Upload, UserCheck, UserX } from "lucide-react";
import { PainelLayout } from "@/components/painel-rm/PainelLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { simularFinanciamento } from "@/lib/rm-financiamento/financiamento";
import { DEMO_CAMPANHAS, DEMO_EQUIPE, DEMO_ETAPA, DEMO_FOLLOW, DEMO_IMOVEIS, DEMO_LANDING_PAGES, DEMO_MCMV, DEMO_PIXELS, DEMO_POSTS, DEMO_SITE, DEMO_TAXAS, type DemoLead } from "./demo-tenant-data";

type Acao = { bloquear: () => void };
const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const ETAPAS = Object.values(DEMO_ETAPA);
const th = "px-4 py-3 font-medium";
const cabecalho = "bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground";
const selo = (ativo: boolean) => (ativo ? "rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground" : "rounded-md bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground");

function Novo({ rotulo, bloquear }: Acao & { rotulo: string }) {
  return <Button onClick={bloquear}><Plus className="mr-2 h-4 w-4" />{rotulo}</Button>;
}
function Icones({ bloquear, extra }: Acao & { extra?: ReactNode }) {
  return (
    <div className="flex justify-end gap-1">
      {extra}
      <Button variant="ghost" size="icon" aria-label="Editar" onClick={bloquear}><Pencil className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" aria-label="Excluir" onClick={bloquear}><Trash2 className="h-4 w-4" /></Button>
    </div>
  );
}

export function DemoCrm({ leads, bloquear }: Acao & { leads: DemoLead[] }) {
  const [busca, setBusca] = useState("");
  const [origem, setOrigem] = useState("");
  const origens = useMemo(() => [...new Set(leads.map((l) => l.origemRotulo))].sort(), [leads]);
  const visiveis = leads.filter((l) => (!origem || l.origemRotulo === origem) && `${l.nome} ${l.telefone}`.toLowerCase().includes(busca.trim().toLowerCase()));
  const novos7 = leads.filter((l) => Date.now() - new Date(l.created_at).getTime() <= 7 * 86_400_000).length;
  const negociacao = leads.filter((l) => ["conversando", "visita", "proposta"].includes(l.status)).length;
  const conversao = Math.round((leads.filter((l) => l.status === "ganho").length / leads.length) * 100);
  return (
    <PainelLayout descricao="Acompanhe os leads no funil de vendas e registre cada interação." acoes={<Novo rotulo="Novo lead" bloquear={bloquear} />}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[["Leads visíveis", String(leads.length)], ["Novos nos últimos 7 dias", String(novos7)], ["Em negociação", String(negociacao)], ["Conversão em fechamento", `${conversao}%`]].map(([rotulo, valor]) => (
          <div key={rotulo} className="superficie-cartao p-5">
            <p className="font-heading text-2xl font-bold">{valor}</p>
            <p className="mt-1 text-sm text-muted-foreground">{rotulo}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome, telefone ou e-mail" className="pl-9" aria-label="Buscar leads" />
        </div>
        <select value={origem} onChange={(e) => setOrigem(e.target.value)} className="h-10 max-w-52 rounded-md border border-input bg-background px-3 text-sm" aria-label="Filtrar por origem">
          <option value="">Todas as origens</option>
          {origens.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
      <p className="mt-6 text-xs text-muted-foreground">Arraste um lead e solte em outra coluna para mudar a etapa, ou clique para abrir o histórico.</p>
      <div className="crm-kanban mt-3 grid min-h-72 auto-cols-[minmax(260px,300px)] grid-flow-col gap-4 overflow-x-auto pb-4">
        {ETAPAS.map((etapa) => {
          const itens = visiveis.filter((l) => l.etapa === etapa);
          return (
            <section key={etapa} className="min-h-72 rounded-lg border border-border bg-muted/40 p-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">{etapa}</h2>
                <Badge variant="secondary">{itens.length}</Badge>
              </div>
              <div className="mt-3 flex flex-col gap-3">
                {itens.length === 0 ? <p className="text-xs text-muted-foreground">Nenhum lead</p> : itens.map((item) => (
                  <button key={item.id} type="button" onClick={bloquear} data-etapa={item.etapa} className="crm-card flex h-48 w-full cursor-pointer flex-col rounded-lg border p-3 text-left shadow-[var(--shadow-cartao)] hover:ring-2 hover:ring-ring/35">
                    <span className="block w-full truncate text-sm font-medium">{item.nome}</span>
                    <span className="block w-full truncate text-sm font-medium">{item.telefone}</span>
                    <span className={`mt-0.5 block h-4 text-[11px] font-medium ${item.status === "novo" && !item.corretor_nome ? "text-destructive" : "text-crm-proposta"}`}>
                      {item.status === "novo" && !item.corretor_nome ? "Sem atendimento" : item.status === "proposta" ? "Em proposta" : ""}
                    </span>
                    <span className="mt-0.5 block h-4 w-full truncate text-[11px] text-muted-foreground">{item.proximaAcao ?? ""}</span>
                    <span className="mt-1 flex h-4 w-full items-center gap-1 truncate text-xs text-muted-foreground"><Building2 className="h-3 w-3 shrink-0" /><span className="truncate">{item.imovel}</span></span>
                    <span className="mt-auto block w-full space-y-0.5 border-t border-border pt-1.5">
                      <span className="block truncate text-[11px] text-muted-foreground">Origem: {item.origemRotulo}</span>
                      <span className="block truncate text-[11px] text-muted-foreground">Corretor: {item.corretor_nome ?? "não atribuído"}</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </PainelLayout>
  );
}

export function DemoImoveis({ bloquear }: Acao) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState("Disponível");
  const itens = DEMO_IMOVEIS.filter((i) => (filtro === "todos" || i.status === filtro) && i.titulo.toLowerCase().includes(busca.trim().toLowerCase()));
  return (
    <PainelLayout descricao="Cadastre, edite e organize os imóveis exibidos no site." acoes={<Novo rotulo="Novo imóvel" bloquear={bloquear} />}>
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative w-full max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar imóvel" className="pl-9" /></div>
        <select aria-label="Filtrar por status" value={filtro} onChange={(e) => setFiltro(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="Disponível">Disponíveis</option><option value="Vendido">Vendidos</option><option value="todos">Todos</option></select>
      </div>
      {itens.length === 0 ? (
        <div className="superficie-cartao p-10 text-center"><Building2 className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-3 font-medium">Nenhum imóvel encontrado para este filtro.</p></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {itens.map((imovel) => (
            <article key={imovel.id} className="superficie-cartao overflow-hidden">
              <div className="relative aspect-[16/9] bg-muted">
                <img src={imovel.foto} alt="" loading="lazy" className="h-full w-full object-cover" />
                {imovel.destaque ? <Badge className="absolute left-3 top-3"><Star className="mr-1 h-3 w-3" />Destaque na home</Badge> : null}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div><h2 className="font-heading font-semibold">{imovel.titulo}</h2><p className="mt-1 text-sm text-muted-foreground">{moeda.format(imovel.preco)}</p></div>
                  <Badge variant={imovel.status === "Disponível" ? "default" : "secondary"}>{imovel.status}</Badge>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" size="sm" onClick={bloquear}><Pencil className="mr-2 h-4 w-4" />Editar</Button>
                  <Button variant="ghost" size="icon" aria-label="Excluir imóvel" onClick={bloquear}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </PainelLayout>
  );
}

export function DemoBlog({ bloquear }: Acao) {
  return (
    <PainelLayout descricao="Escreva e gerencie os artigos publicados no site." acoes={<Novo rotulo="Novo post" bloquear={bloquear} />}>
      <div className="overflow-hidden rounded-md border">
        <table className="w-full text-sm">
          <thead className={cabecalho}><tr><th className={th}>Título</th><th className={`hidden md:table-cell ${th}`}>Criado em</th><th className={th}>Situação</th><th className={`text-right ${th}`}>Ações</th></tr></thead>
          <tbody className="divide-y">
            {DEMO_POSTS.map((p) => (
              <tr key={p.titulo}>
                <td className="px-4 py-3">{p.titulo}</td>
                <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">{p.data}</td>
                <td className="px-4 py-3"><span className={selo(p.publicado)}>{p.publicado ? "Publicado" : "Rascunho"}</span></td>
                <td className="px-4 py-3"><Icones bloquear={bloquear} extra={p.publicado ? <Button variant="ghost" size="icon" aria-label="Abrir no site" onClick={bloquear}><ExternalLink className="h-4 w-4" /></Button> : null} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PainelLayout>
  );
}

export function DemoCampanhas({ bloquear }: Acao) {
  return (
    <PainelLayout descricao="Imóveis disponíveis para campanha e suas configurações.">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {DEMO_CAMPANHAS.map((grupo) => {
          const imovel = DEMO_IMOVEIS[grupo.imovel];
          return (
            <article key={imovel.id} className="superficie-cartao flex flex-col overflow-hidden">
              <div className="aspect-[16/9] bg-muted"><img src={imovel.foto} alt="" loading="lazy" className="h-full w-full object-cover" /></div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div><h2 className="font-heading font-semibold">{imovel.titulo}</h2><p className="text-sm text-muted-foreground">{moeda.format(imovel.preco)}</p></div>
                  <Badge>ativo</Badge>
                </div>
                <ul className="space-y-1.5">
                  {grupo.itens.map((c) => (
                    <li key={c.codigo} className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm">
                      <span><strong>{c.codigo}</strong> · {c.destino} · {c.formato}<span className="block text-xs text-muted-foreground">{c.finalidade}</span></span>
                      <span className="flex items-center">
                        {c.aprovada ? <Badge className="mr-1">Aprovada</Badge> : null}
                        <Button variant="ghost" size="icon" aria-label={`Criativos ${c.codigo}`} onClick={bloquear}><Images className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" aria-label={`Editar ${c.codigo}`} onClick={bloquear}><Pencil className="h-4 w-4" /></Button>
                      </span>
                    </li>
                  ))}
                </ul>
                <Button className="mt-auto" onClick={bloquear}><Plus className="mr-2 h-4 w-4" /> Nova campanha</Button>
              </div>
            </article>
          );
        })}
      </div>
    </PainelLayout>
  );
}

export function DemoLandingPages({ bloquear }: Acao) {
  return (
    <PainelLayout descricao="Páginas de captura por imóvel, para campanhas e anúncios." acoes={<Novo rotulo="Nova landing page" bloquear={bloquear} />}>
      <div className="overflow-hidden rounded-md border">
        <table className="w-full text-sm">
          <thead className={cabecalho}><tr><th className={th}>Endereço</th><th className={`hidden md:table-cell ${th}`}>Imóvel</th><th className={th}>Situação</th><th className={`text-right ${th}`}>Ações</th></tr></thead>
          <tbody className="divide-y">
            {DEMO_LANDING_PAGES.map((lp) => (
              <tr key={lp.endereco}>
                <td className="px-4 py-3 font-mono text-xs">{lp.endereco}</td>
                <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">{DEMO_IMOVEIS[lp.imovel].titulo}</td>
                <td className="px-4 py-3"><span className={selo(lp.publicada)}>{lp.publicada ? "Publicada" : "Rascunho"}</span></td>
                <td className="px-4 py-3"><Icones bloquear={bloquear} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PainelLayout>
  );
}

export function DemoSite({ bloquear }: Acao) {
  return (
    <PainelLayout descricao="Edite as páginas, a identidade e o domínio do site da imobiliária.">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {DEMO_SITE.map((s) => (
          <Card key={s.titulo}>
            <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
              <div><CardTitle className="text-base">{s.titulo}</CardTitle><CardDescription>{s.texto}</CardDescription></div>
              <Badge variant={s.situacao === "Rascunho" ? "secondary" : "default"}>{s.situacao}</Badge>
            </CardHeader>
            <CardContent><Button variant="outline" size="sm" onClick={bloquear}><Pencil className="mr-2 h-4 w-4" />Editar</Button></CardContent>
          </Card>
        ))}
      </div>
    </PainelLayout>
  );
}

export function DemoTaxas({ bloquear }: Acao) {
  const [valor, setValor] = useState(890_000);
  const [entrada, setEntrada] = useState(178_000);
  const [anos, setAnos] = useState(30);
  const [taxa, setTaxa] = useState<number>(DEMO_TAXAS[0].taxa);
  const base = { valorFinanciado: Math.max(0, valor - entrada), meses: anos * 12, taxaAa: taxa, taxaAdmMensal: 25, seguroMensalPct: 0.03 };
  const sac = simularFinanciamento({ ...base, sistema: "SAC" });
  const price = simularFinanciamento({ ...base, sistema: "PRICE" });
  const campo = (id: string, rotulo: string, v: number, set: (n: number) => void) => (
    <div className="space-y-1.5"><Label htmlFor={id}>{rotulo}</Label><Input id={id} type="number" min={0} value={v} onChange={(e) => set(Number(e.target.value) || 0)} /></div>
  );
  return (
    <PainelLayout descricao="Consulte as taxas do Banco Central e do MCMV, simule com o cliente e envie o PDF do CET." acoes={<Button variant="secondary" onClick={bloquear}>Atualizar taxas</Button>}>
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Simulação rápida</CardTitle><CardDescription>Altere os valores para ver as parcelas.</CardDescription></CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {campo("sim-valor", "Valor do imóvel (R$)", valor, setValor)}
              {campo("sim-entrada", "Entrada (R$)", entrada, setEntrada)}
              {campo("sim-anos", "Prazo (anos)", anos, setAnos)}
              <div className="space-y-1.5"><Label htmlFor="sim-taxa">Banco e taxa ao ano</Label>
                <select id="sim-taxa" value={taxa} onChange={(e) => setTaxa(Number(e.target.value))} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                  {DEMO_TAXAS.map((t) => <option key={t.banco} value={t.taxa}>{t.banco} — {t.taxa.toFixed(2).replace(".", ",")}%</option>)}
                </select>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {[["SAC", sac], ["Price", price]].map(([nome, r]) => typeof r === "object" && r ? (
                <div key={String(nome)} className="rounded-md border border-border p-4 text-sm">
                  <p className="font-heading font-semibold">Sistema {String(nome)}</p>
                  <dl className="mt-3 grid grid-cols-2 gap-y-2">
                    <dt className="text-muted-foreground">Primeira parcela</dt><dd className="text-right font-medium">{moeda.format(r.primeira)}</dd>
                    <dt className="text-muted-foreground">Última parcela</dt><dd className="text-right font-medium">{moeda.format(r.ultima)}</dd>
                    <dt className="text-muted-foreground">Total pago</dt><dd className="text-right font-medium">{moeda.format(r.totalPago)}</dd>
                    <dt className="text-muted-foreground">CET ao ano</dt><dd className="text-right font-medium">{r.cetAnual.toFixed(2).replace(".", ",")}%</dd>
                  </dl>
                </div>
              ) : <p key={String(nome)} className="text-sm text-muted-foreground">Informe valores válidos para simular.</p>)}
            </div>
            <div className="flex flex-wrap gap-2"><Button onClick={bloquear}>Baixar PDF resumido</Button><Button variant="secondary" onClick={bloquear}>Baixar PDF completo</Button></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Taxas cadastradas</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Banco</TableHead><TableHead>Modalidade</TableHead><TableHead>Sistema</TableHead><TableHead>Taxa ao ano</TableHead></TableRow></TableHeader>
              <TableBody>{DEMO_TAXAS.map((t) => <TableRow key={t.banco}><TableCell>{t.banco}</TableCell><TableCell>{t.modalidade}</TableCell><TableCell>{t.sistema}</TableCell><TableCell>{t.taxa.toFixed(2).replace(".", ",")}%</TableCell></TableRow>)}</TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Faixas do Minha Casa Minha Vida</CardTitle><CardDescription>Valores ilustrativos da demonstração.</CardDescription></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Faixa</TableHead><TableHead>Renda familiar</TableHead><TableHead>Teto do imóvel</TableHead><TableHead>Taxa ao ano</TableHead><TableHead>Prazo máx.</TableHead></TableRow></TableHeader>
              <TableBody>{DEMO_MCMV.map((f) => <TableRow key={f.faixa}><TableCell>{f.faixa}</TableCell><TableCell>{f.renda}</TableCell><TableCell>{f.teto}</TableCell><TableCell>{f.taxa}</TableCell><TableCell>{f.prazo}</TableCell></TableRow>)}</TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </PainelLayout>
  );
}

export function DemoMarketing({ bloquear }: Acao) {
  return (
    <PainelLayout descricao="Configure os pixels e tags de rastreamento do site. As alterações valem para todas as páginas públicas.">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {DEMO_PIXELS.map((p, i) => (
          <Card key={p.titulo}>
            <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
              <div><CardTitle className="text-base">{p.titulo}</CardTitle><CardDescription>{p.ajuda}</CardDescription></div>
              {p.ativo ? <Badge className="bg-primary text-primary-foreground"><CheckCircle2 className="mr-1 h-3 w-3" />Ativo</Badge> : <Badge variant="secondary">Inativo</Badge>}
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5"><Label htmlFor={`demo-px-${i}`}>Código</Label><Input id={`demo-px-${i}`} defaultValue={p.codigo} readOnly /></div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={bloquear}>Salvar e ativar</Button>
                {p.ativo ? <Button variant="outline" onClick={bloquear}><Power className="mr-2 h-4 w-4" />Desativar</Button> : null}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="mt-6 text-xs text-muted-foreground">Os pixels só disparam depois que o visitante aceita os cookies de marketing ou análise no site.</p>
    </PainelLayout>
  );
}

export function DemoFollow({ bloquear }: Acao) {
  return (
    <PainelLayout descricao="Gestão à vista da performance semanal dos corretores, a partir da planilha recebida.">
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Enviar planilha da semana</CardTitle><CardDescription>Semana exibida: {DEMO_FOLLOW.semana}</CardDescription></CardHeader>
          <CardContent><Button variant="outline" onClick={bloquear}><Upload className="mr-2 h-4 w-4" />Selecionar planilha</Button></CardContent>
        </Card>
        <div className="flex flex-wrap gap-3">
          {DEMO_FOLLOW.indicadores.map((k) => (
            <Card key={k.titulo} className="min-w-fit flex-1">
              <CardContent className="p-2.5">
                <p className="flex items-baseline gap-0.5 whitespace-nowrap"><span className="text-sm font-bold uppercase text-primary">{k.titulo}</span><span className="text-sm font-bold">=</span><span className="text-xs font-bold leading-none">{k.valor}</span></p>
                <p className={`mt-1 text-[11px] font-medium ${k.variacao >= 0 ? "text-success" : "text-destructive"}`}>{k.variacao >= 0 ? "▲" : "▼"} {Math.abs(k.variacao)}% vs. semana anterior</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-6 xl:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="text-base">Clientes e visitas por corretor</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[...DEMO_FOLLOW.ranking]} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="corretor" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                  <Tooltip contentStyle={{ border: "1px solid var(--border)", borderRadius: 6, background: "var(--popover)", fontSize: 12 }} />
                  <Bar dataKey="clientes" name="Clientes" fill="var(--chart-3)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="visitas" name="Visitas" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Ranking dos corretores</CardTitle></CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted-foreground"><tr>{["Corretor", "Clientes", "Visitas", "Quentes", "Ofertas", "Conversões", "Ticket total"].map((c) => <th key={c} className="py-2 pr-3">{c}</th>)}</tr></thead>
                <tbody className="divide-y divide-border">
                  {DEMO_FOLLOW.ranking.map((r) => <tr key={r.corretor}><td className="py-2 pr-3 font-medium">{r.corretor}</td><td className="py-2 pr-3">{r.clientes}</td><td className="py-2 pr-3">{r.visitas}</td><td className="py-2 pr-3">{r.quentes}</td><td className="py-2 pr-3">{r.ofertas}</td><td className="py-2 pr-3">{r.conversoes}</td><td className="py-2 pr-3">{moeda.format(r.ticket)}</td></tr>)}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      </div>
    </PainelLayout>
  );
}

export function DemoUsuarios({ bloquear }: Acao) {
  return (
    <PainelLayout descricao="Controle quem acessa o painel e o nível de permissão." acoes={<Novo rotulo="Novo usuário" bloquear={bloquear} />}>
      <div className="overflow-hidden rounded-md border border-border bg-card">
        <div className="divide-y divide-border">
          {DEMO_EQUIPE.map((u) => {
            const ativo = u.situacao === "Ativo";
            return (
              <div key={u.email} className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  {ativo ? <UserCheck className="h-5 w-5 shrink-0 text-primary" /> : <UserX className="h-5 w-5 shrink-0 text-muted-foreground" />}
                  <div className="min-w-0"><p className="truncate font-medium">{u.nome}</p><p className="truncate text-sm text-muted-foreground">{u.email}</p></div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="secondary">{u.papel}</Badge>
                  <Badge variant={ativo ? "default" : "outline"}>{u.situacao}</Badge>
                  <Button variant="outline" size="sm" onClick={bloquear}>Editar</Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </PainelLayout>
  );
}
