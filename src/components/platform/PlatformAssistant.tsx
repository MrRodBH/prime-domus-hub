import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { LoaderCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { askPlatformFaq } from "@/lib/api/platform-faq.functions";
import { faqQuestionSchema } from "@/lib/platform-faq";

/** Pergunta ao assistente comercial do Real One. `planosCta` mostra o atalho para a contratação após a resposta. */
export function PlatformAssistant({ id, rotulo, placeholder, rows = 4, planosCta = false }: { id: string; rotulo: string; placeholder: string; rows?: number; planosCta?: boolean }) {
  const ask = useServerFn(askPlatformFaq);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<{ question: string; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    const parsed = faqQuestionSchema.safeParse({ question });
    if (!parsed.success) {
      setError("Escreva uma pergunta entre 3 e 500 caracteres.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const result = await ask({ data: parsed.data });
      if (result.ok) setAnswer({ question: parsed.data.question, text: result.answer });
      else setError(result.error);
    } catch {
      setError("Não foi possível responder agora. Tente novamente mais tarde.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <form onSubmit={(event) => void submit(event)} className="space-y-3">
        <Label htmlFor={id}>{rotulo}</Label>
        <Textarea id={id} value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={500} rows={rows} disabled={pending} placeholder={placeholder} aria-describedby={`${id}-privacy`} />
        <p id={`${id}-privacy`} className="text-xs text-muted-foreground">Não informe senhas, documentos ou dados pessoais.</p>
        <Button type="submit" disabled={pending || question.trim().length < 3}>
          {pending ? <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" /> : <Send aria-hidden="true" className="size-4" />}
          {pending ? "Consultando…" : "Enviar pergunta"}
        </Button>
      </form>
      <div role="status" aria-live="polite" className="mt-5">
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        {answer ? (
          <div className="border-l-2 border-primary pl-4">
            <p className="break-words text-sm font-semibold">{answer.question}</p>
            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed">{answer.text}</p>
            {planosCta ? <Button asChild size="sm" className="mt-3"><Link to="/planos">Ver planos e contratar</Link></Button> : null}
            <p className="mt-3 text-xs text-muted-foreground">Resposta gerada por IA. As condições válidas são as do plano e do contrato apresentado na contratação.</p>
          </div>
        ) : null}
      </div>
    </>
  );
}
