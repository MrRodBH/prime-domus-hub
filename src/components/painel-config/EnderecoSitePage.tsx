import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link, useParams } from "@tanstack/react-router";
import { CheckCircle2, ChevronDown, Globe2, Lock, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { TenantDomainWorkspace } from "@/components/domains/TenantDomainWorkspace";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { enviarChamadoSuporte } from "@/lib/api/tenant-support.functions";
import { resolveSiteAddress } from "@/lib/domains/site-address";
import { OWN_DOMAIN_EXAMPLE } from "@/lib/plan-site-address";
import { PLATFORM_PLANS_URL } from "@/lib/platform-contact";
import { obterEnderecoPronto, reservarEnderecoPronto, verificarEnderecoPronto, type DisponibilidadeDto } from "@/lib/api/tenant-platform-address.functions";
import { PRIMEIROS_PASSOS_KEY } from "./PrimeirosPassosPage";

const ENDERECO_KEY = ["painel-endereco-pronto"] as const;

function enderecoDoSite(valor: string): string | null {
  try { return resolveSiteAddress(valor).siteHostname; } catch { return null; }
}

/** Configurações › Domínio: endereço pronto em todo plano; domínio próprio só nos planos que o incluem, configurado pelo suporte. */
export function EnderecoSitePage() {
  const buscar = useServerFn(obterEnderecoPronto);
  const verificar = useServerFn(verificarEnderecoPronto);
  const reservar = useServerFn(reservarEnderecoPronto);
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: ENDERECO_KEY, queryFn: () => buscar() });
  const [nome, setNome] = useState<string | null>(null);
  const [resultado, setResultado] = useState<DisponibilidadeDto | null>(null);
  const [trocando, setTrocando] = useState(false);
  const [dominioAberto, setDominioAberto] = useState(false);
  const { tenantSlug } = useParams({ strict: false });
  const chamado = useServerFn(enviarChamadoSuporte);
  const [dominio, setDominio] = useState("");
  const [pedidoEnviado, setPedidoEnviado] = useState<string | null>(null);
  // Domínio próprio é configurado pelo suporte: o cliente só informa o domínio e o pedido segue como chamado.
  const pedido = useMutation({
    mutationFn: async (valor: string) => {
      const endereco = enderecoDoSite(valor);
      if (!endereco) throw new Error("Confira o domínio digitado. Exemplo: suaimobiliaria.com.br");
      const r = await chamado({ data: { assunto: "dominio", mensagem: `Pedido de conexão de domínio próprio.\nDomínio informado: ${valor.trim()}\nEndereço do site: ${endereco}` } });
      if (!r.ok) throw new Error(r.erro ?? "Não foi possível enviar o pedido agora. Tente novamente em alguns minutos.");
      return endereco;
    },
    onSuccess: setPedidoEnviado,
    onError: (e) => toast.error(e instanceof Error ? e.message : "Não foi possível enviar o pedido. Tente novamente."),
  });
  const enderecoTecnico = enderecoDoSite(dominio) ?? "";

  const consulta = useMutation({
    mutationFn: (valor: string) => verificar({ data: { nome: valor } }),
    onSuccess: setResultado,
    onError: (e) => toast.error(e instanceof Error ? e.message : "Não foi possível consultar. Tente novamente."),
  });
  const reserva = useMutation({
    mutationFn: (valor: string) => reservar({ data: { nome: valor } }),
    onSuccess: () => {
      toast.success("Endereço definido.");
      setResultado(null); setTrocando(false);
      void queryClient.invalidateQueries({ queryKey: ENDERECO_KEY });
      void queryClient.invalidateQueries({ queryKey: PRIMEIROS_PASSOS_KEY });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Não foi possível salvar. Tente novamente."),
  });

  if (isLoading) return <p className="text-sm text-muted-foreground" role="status">Carregando o endereço do site…</p>;
  if (isError || !data) return <p className="text-sm text-destructive" role="alert">Não foi possível carregar o endereço do site. Atualize a página.</p>;

  const valor = nome ?? data.sugestao;
  const ocupado = consulta.isPending || reserva.isPending;
  const mostrarBusca = !data.atual || trocando;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Endereço do seu site</h1>
        <p className="text-sm text-muted-foreground">Escolha como as pessoas vão encontrar o seu site. O endereço pronto funciona na hora, sem configurar nada.</p>
      </header>

      <Card className="space-y-4 p-6">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <div>
            <h2 className="font-semibold">Quero um endereço pronto</h2>
            <p className="text-sm text-muted-foreground">Não precisa ter domínio nem configurar nada. Digite seu nome comercial e veja na hora se está disponível.</p>
          </div>
        </div>

        {data.atual ? (
          <div className="rounded-md border border-primary/30 bg-primary/5 p-4">
            <p className="flex items-center gap-2 text-sm font-medium"><CheckCircle2 className="size-4 text-primary" aria-hidden />Seu endereço</p>
            <p className="mt-1 break-all font-mono text-lg">{data.atual}.{data.base}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {data.noAr
                ? "Seu site abre neste endereço assim que for publicado no Construtor de site."
                : "Endereço reservado para a sua empresa. Ele começa a abrir assim que a Real One concluir a ativação dos endereços prontos — você não precisa fazer nada."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {data.noAr ? <Button asChild size="sm"><a href={`https://${data.atual}.${data.base}`} target="_blank" rel="noreferrer">Abrir meu site</a></Button> : null}
              {data.ehAdmin && !trocando ? <Button size="sm" variant="outline" onClick={() => setTrocando(true)}>Trocar o nome</Button> : null}
            </div>
          </div>
        ) : null}

        {mostrarBusca && data.ehAdmin ? (
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (valor.trim().length >= 2) consulta.mutate(valor); }}>
            <div className="space-y-2">
              <Label htmlFor="endereco-nome">Nome comercial</Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input id="endereco-nome" value={valor} maxLength={80} placeholder="Ex.: Maria Souza Imóveis" onChange={(e) => { setNome(e.target.value); setResultado(null); }} />
                <Button type="submit" disabled={ocupado || valor.trim().length < 2} className="shrink-0">Ver disponibilidade</Button>
              </div>
            </div>
            {resultado?.disponivel ? (
              <div className="rounded-md border border-primary/30 bg-primary/5 p-4" role="status">
                <p className="text-sm">Está disponível! Seu endereço será:</p>
                <p className="mt-1 break-all font-mono text-lg">{resultado.nome}.{data.base}</p>
                <Button type="button" className="mt-3" disabled={ocupado} onClick={() => reserva.mutate(resultado.nome)}>Usar este endereço</Button>
              </div>
            ) : null}
            {resultado && !resultado.disponivel ? (
              <div className="rounded-md border border-border bg-muted/40 p-4" role="status">
                <p className="text-sm">Que pena, <span className="font-mono">{resultado.nome}.{data.base}</span> não está disponível.{resultado.alternativas.length > 0 ? " Que tal um destes?" : " Tente outro nome."}</p>
                <div className="mt-3 flex flex-col gap-2">
                  {resultado.alternativas.map((alternativa) => (
                    <div key={alternativa} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                      <span className="truncate font-mono text-sm">{alternativa}.{data.base}</span>
                      <Button type="button" size="sm" variant="outline" disabled={ocupado} onClick={() => reserva.mutate(alternativa)}>Usar este</Button>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </form>
        ) : null}
        {!data.atual && !data.ehAdmin ? <p className="text-sm text-muted-foreground">Somente o administrador da empresa pode definir o endereço do site.</p> : null}
      </Card>

      {data.dominioProprio.incluido ? (
        <Card className="space-y-4 p-6">
          <div className="flex items-start gap-3">
            <Globe2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            <div className="min-w-0 flex-1">
              <h2 className="font-semibold">Quero usar meu domínio próprio</h2>
              <p className="text-sm text-muted-foreground">Seu plano{data.dominioProprio.plano ? ` (${data.dominioProprio.plano})` : ""} inclui domínio próprio, e a nossa equipe faz toda a configuração. Informe o domínio e pronto: você não precisa mexer em DNS. Enquanto isso, seu site funciona no endereço pronto.</p>
            </div>
          </div>
          {pedidoEnviado ? (
            <div className="rounded-md border border-primary/30 bg-primary/5 p-4 text-sm" role="status">
              <p className="flex items-center gap-2 font-medium"><CheckCircle2 className="size-4 text-primary" aria-hidden />Pedido enviado ao suporte</p>
              <p className="mt-1">Recebemos o pedido para conectar <span className="break-all font-mono">{pedidoEnviado}</span>. Nossa equipe entra em contato pelo e-mail da sua conta para concluir a configuração.</p>
            </div>
          ) : data.ehAdmin ? (
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); pedido.mutate(dominio); }}>
              <div className="space-y-2">
                <Label htmlFor="dominio-proprio">Seu domínio</Label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input id="dominio-proprio" value={dominio} maxLength={253} placeholder="suaimobiliaria.com.br" autoCapitalize="none" spellCheck={false} onChange={(e) => setDominio(e.target.value)} />
                  <Button type="submit" disabled={pedido.isPending || dominio.trim().length < 4} className="shrink-0">{pedido.isPending ? "Enviando…" : "Pedir a conexão ao suporte"}</Button>
                </div>
                <p className="text-xs text-muted-foreground">Ainda não tem um domínio? Registre em um site como o Registro.br e volte aqui, ou continue com o endereço pronto.</p>
              </div>
            </form>
          ) : <p className="text-sm text-muted-foreground">Somente o administrador da empresa pode pedir a conexão do domínio.</p>}
          <Button variant="outline" aria-expanded={dominioAberto} onClick={() => setDominioAberto((v) => !v)}>
            {dominioAberto ? "Fechar" : "Acompanhar a conexão (área técnica do suporte)"}
            <ChevronDown className={`ml-2 size-4 transition-transform ${dominioAberto ? "rotate-180" : ""}`} aria-hidden />
          </Button>
        </Card>
      ) : (
        <Card className="space-y-4 p-6">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
            <div className="min-w-0 flex-1">
              <h2 className="font-semibold">Domínio próprio</h2>
              <p className="text-sm text-muted-foreground">Seu plano{data.dominioProprio.plano ? ` (${data.dominioProprio.plano})` : ""} inclui o endereço pronto acima. Usar um domínio próprio (ex.: {OWN_DOMAIN_EXAMPLE}) faz parte dos planos superiores — e, neles, a nossa equipe faz toda a configuração para você.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm"><a href={PLATFORM_PLANS_URL} target="_blank" rel="noreferrer">Ver planos com domínio próprio</a></Button>
            {tenantSlug ? <Button asChild size="sm" variant="outline"><Link to="/$tenantSlug/admin/suporte" params={{ tenantSlug }}>Falar com o suporte</Link></Button> : null}
          </div>
          {data.dominioProprio.cadastrados > 0 ? (
            <div className="space-y-2 border-t border-border pt-4">
              <p className="text-sm text-muted-foreground">Há um domínio cadastrado antes desta regra. Você pode acompanhar ou remover; novos domínios dependem de um plano com domínio próprio.</p>
              <Button variant="outline" aria-expanded={dominioAberto} onClick={() => setDominioAberto((v) => !v)}>
                {dominioAberto ? "Fechar" : "Acompanhar um domínio já cadastrado"}
                <ChevronDown className={`ml-2 size-4 transition-transform ${dominioAberto ? "rotate-180" : ""}`} aria-hidden />
              </Button>
            </div>
          ) : null}
        </Card>
      )}

      {dominioAberto ? <TenantDomainWorkspace key={enderecoTecnico} dominioInicial={data.dominioProprio.incluido ? enderecoTecnico : ""} /> : null}
    </div>
  );
}
