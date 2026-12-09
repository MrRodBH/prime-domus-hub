import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, ChevronDown, Globe2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { TenantDomainWorkspace } from "@/components/domains/TenantDomainWorkspace";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { identificarProvedorDominio, type ProvedorDominioDto } from "@/lib/api/tenant-domain-provider.functions";
import { obterEnderecoPronto, reservarEnderecoPronto, verificarEnderecoPronto, type DisponibilidadeDto } from "@/lib/api/tenant-platform-address.functions";
import { PRIMEIROS_PASSOS_KEY } from "./PrimeirosPassosPage";

const ENDERECO_KEY = ["painel-endereco-pronto"] as const;

/** Configurações › Domínio: endereço pronto (sem configurar nada) ou domínio próprio. */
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
  const identificar = useServerFn(identificarProvedorDominio);
  const [dominio, setDominio] = useState("");
  const [provedor, setProvedor] = useState<ProvedorDominioDto | null>(null);
  const identificacao = useMutation({
    mutationFn: (valor: string) => identificar({ data: { dominio: valor } }),
    onSuccess: (r) => { setProvedor(r); setDominioAberto(false); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Não foi possível consultar o domínio. Tente novamente."),
  });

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
        <p className="text-sm text-muted-foreground">Escolha como as pessoas vão encontrar o seu site. Você pode começar com um endereço pronto e conectar um domínio próprio depois.</p>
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

      <Card className="space-y-4 p-6">
        <div className="flex items-start gap-3">
          <Globe2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold">Já tenho um domínio</h2>
            <p className="text-sm text-muted-foreground">Use o seu próprio endereço (ex.: suaimobiliaria.com.br). Digite o domínio e o painel descobre onde ele está hospedado.</p>
          </div>
        </div>
        {data.ehAdmin ? (
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (dominio.trim().length >= 4) identificacao.mutate(dominio); }}>
            <div className="space-y-2">
              <Label htmlFor="dominio-proprio">Seu domínio</Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input id="dominio-proprio" value={dominio} maxLength={253} placeholder="suaimobiliaria.com.br" autoCapitalize="none" spellCheck={false} onChange={(e) => { setDominio(e.target.value); setProvedor(null); }} />
                <Button type="submit" disabled={identificacao.isPending || dominio.trim().length < 4} className="shrink-0">{identificacao.isPending ? "Consultando…" : "Identificar meu domínio"}</Button>
              </div>
            </div>
            {provedor ? (
              <div className="rounded-md border border-border bg-muted/40 p-4 text-sm" role="status">
                {provedor.situacao === "identificado" && provedor.provedor ? (
                  <p><span className="break-all font-mono">{provedor.dominio}</span> está hospedado na <strong>{provedor.provedor.nome}</strong>.</p>
                ) : provedor.situacao === "desconhecido" ? (
                  <p>Encontramos <span className="break-all font-mono">{provedor.dominio}</span>, mas não reconhecemos a empresa onde ele está hospedado. Você pode continuar mesmo assim.</p>
                ) : (
                  <>
                    <p>Não encontramos <span className="break-all font-mono">{provedor.dominio}</span> na internet. Confira se digitou certo.</p>
                    <p className="mt-1 text-muted-foreground">Ainda não tem um domínio? Use o endereço pronto acima — ele funciona na hora.</p>
                  </>
                )}
                {provedor.situacao !== "sem-dns" ? (
                  <>
                    <p className="mt-3">O endereço do seu site será <span className="break-all font-mono">{provedor.enderecoSite}</span>.</p>
                    <h3 className="mt-4 font-semibold">{provedor.provedor ? `Como conectar pela ${provedor.provedor.nome}` : "Como conectar"}</h3>
                    <ol className="mt-2 list-decimal space-y-2 pl-5">
                      <li>Clique em “Continuar com este domínio”. O painel gera os registros do seu site.</li>
                      <li>{provedor.provedor
                        ? <>Entre na sua conta da {provedor.provedor.nome}{provedor.provedor.areaDns ? <> e {provedor.provedor.areaDns}</> : <> e abra a área de DNS (zona DNS) do domínio</>}.</>
                        : <>Entre no site onde o domínio foi registrado e abra a área de DNS (zona DNS) do domínio.</>}</li>
                      <li>Copie para lá os registros que o painel mostrar: um TXT que comprova que o domínio é seu e um CNAME para o endereço com www. Não apague os registros de e-mail.</li>
                      {provedor.raiz ? <li>Crie o redirecionamento de <span className="break-all font-mono">{provedor.raiz}</span> (sem www) para o endereço do site, com os dados que o painel mostrar.</li> : null}
                      <li>Pronto: o painel confere os registros sozinho e avisa quando o site estiver no ar. Pode levar de alguns minutos a algumas horas.</li>
                    </ol>
                  </>
                ) : null}
                {provedor.situacao !== "sem-dns" ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button type="button" size="sm" onClick={() => setDominioAberto(true)}>Continuar com este domínio</Button>
                    {provedor.provedor ? <Button asChild type="button" size="sm" variant="outline"><a href={provedor.provedor.login} target="_blank" rel="noreferrer">Abrir a {provedor.provedor.nome}</a></Button> : null}
                  </div>
                ) : null}
              </div>
            ) : null}
          </form>
        ) : null}
        <Button variant="outline" aria-expanded={dominioAberto} onClick={() => setDominioAberto((v) => !v)}>
          {dominioAberto ? "Fechar" : "Acompanhar um domínio já cadastrado"}
          <ChevronDown className={`ml-2 size-4 transition-transform ${dominioAberto ? "rotate-180" : ""}`} aria-hidden />
        </Button>
      </Card>

      {dominioAberto ? <TenantDomainWorkspace key={provedor?.dominio ?? ""} dominioInicial={provedor && provedor.situacao !== "sem-dns" ? provedor.enderecoSite : ""} provedor={provedor?.provedor ?? null} /> : null}
    </div>
  );
}
