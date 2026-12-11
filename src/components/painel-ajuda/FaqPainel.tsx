// FAQ do painel: busca livre por associação e tópicos que abrem a resposta ao clicar. Usado no painel e na demonstração.
import { useMemo, useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { FAQ_PAINEL, buscarFaq } from "@/lib/painel-faq";

export function FaqPainel({ ajuda }: { ajuda: ReactNode }) {
  const [busca, setBusca] = useState("");
  const [aberto, setAberto] = useState("");
  const resultados = useMemo(() => buscarFaq(busca), [busca]);
  const filtrando = busca.trim().length >= 2;
  const categorias = useMemo(() => [...new Set(resultados.map((t) => t.categoria))], [resultados]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Digite sua dúvida. Ex.: domínio, fotos, convite, pixel…" className="h-12 pl-10 text-base" aria-label="Buscar no FAQ" />
      </div>
      <p className="text-sm text-muted-foreground" role="status">
        {filtrando ? `${resultados.length} tópico(s) relacionado(s) a “${busca.trim()}”.` : `${FAQ_PAINEL.length} tópicos. Clique em um tópico para ver a resposta.`}
      </p>
      {resultados.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-6 text-center">
          <p className="font-medium">Não encontramos um tópico para essa busca.</p>
          <p className="mt-1 text-sm text-muted-foreground">Tente outras palavras ou envie sua dúvida ao suporte.</p>
          <div className="mt-4">{ajuda}</div>
        </div>
      ) : (
        <Accordion type="single" collapsible value={aberto} onValueChange={setAberto} className="space-y-6">
          {(filtrando ? ["Resultados"] : categorias).map((categoria) => (
            <section key={categoria} aria-label={categoria}>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{categoria}</h2>
              <div className="rounded-lg border border-border bg-card px-4">
                {resultados.filter((t) => filtrando || t.categoria === categoria).map((topico) => (
                  <AccordionItem key={topico.id} value={topico.id} className="last:border-b-0">
                    <AccordionTrigger className="text-left text-sm font-medium">{topico.pergunta}</AccordionTrigger>
                    <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                      {filtrando ? <span className="mb-1 block text-xs font-semibold uppercase tracking-wide">{topico.categoria}</span> : null}
                      {topico.resposta}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </div>
            </section>
          ))}
        </Accordion>
      )}
      {resultados.length > 0 ? <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 p-4"><p className="text-sm text-muted-foreground">Não encontrou o que procurava?</p>{ajuda}</div> : null}
    </div>
  );
}
