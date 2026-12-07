import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { LoaderCircle, MessageCircle, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { askPlatformFaq } from "@/lib/api/platform-faq.functions";
import { PLATFORM_FAQ, faqQuestionSchema } from "@/lib/platform-faq";
import { PLATFORM_WHATSAPP_URL } from "@/lib/platform-contact";

export function PlatformFaq() {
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
    <section aria-labelledby="faq-heading" className="mt-16 border-t border-border pt-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="faq-heading" className="text-2xl font-bold">Dúvidas antes de contratar</h2>
        <Button asChild variant="outline">
          <a href={PLATFORM_WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden="true" className="size-4" />Falar pelo WhatsApp
          </a>
        </Button>
      </div>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="divide-y divide-border">
          {PLATFORM_FAQ.map((item) => (
            <details key={item.question} className="py-4 first:pt-0">
              <summary className="cursor-pointer text-sm font-semibold leading-relaxed">{item.question}</summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-lg font-semibold"><Sparkles aria-hidden="true" className="size-5 text-primary" />Assistente Real One</h3>
          <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-3">
            <Label htmlFor="faq-question">Sua dúvida sobre os planos ou a contratação</Label>
            <Textarea id="faq-question" value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={500} rows={4} disabled={pending} placeholder="Posso usar o domínio da minha imobiliária?" aria-describedby="faq-privacy" />
            <p id="faq-privacy" className="text-xs text-muted-foreground">Não informe senhas, documentos ou dados pessoais.</p>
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
                <p className="mt-3 text-xs text-muted-foreground">Resposta gerada por IA. As condições válidas são as do plano e do contrato apresentado na contratação.</p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}