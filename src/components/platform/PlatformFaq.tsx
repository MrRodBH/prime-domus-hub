import { MessageCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlatformAssistant } from "@/components/platform/PlatformAssistant";
import { PLATFORM_FAQ } from "@/lib/platform-faq";
import { PLATFORM_WHATSAPP_URL } from "@/lib/platform-contact";

export function PlatformFaq() {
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
          <div className="mt-5"><PlatformAssistant id="faq-question" rotulo="Sua dúvida sobre os planos ou a contratação" placeholder="Posso usar o domínio da minha imobiliária?" /></div>
        </div>
      </div>
    </section>
  );
}