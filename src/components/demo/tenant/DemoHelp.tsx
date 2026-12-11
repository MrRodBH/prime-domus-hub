// Tira-dúvidas da demonstração: assistente com IA, WhatsApp comercial (contato manual) e atalho para os planos.
import { Link } from "@tanstack/react-router";
import { MessageCircle, MessageCircleQuestion, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PlatformAssistant } from "@/components/platform/PlatformAssistant";
import { PLATFORM_DEMO_WHATSAPP_URL } from "@/lib/platform-contact";

export function DemoHelp() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="lg" className="fixed bottom-5 right-5 z-40 rounded-full shadow-lg">
          <MessageCircleQuestion aria-hidden="true" className="size-5" />Tire suas dúvidas
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" side="top" sideOffset={12} className="max-h-[75dvh] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto p-5">
        <h2 className="flex items-center gap-2 text-base font-semibold"><Sparkles aria-hidden="true" className="size-5 text-primary" />Assistente Real One</h2>
        <p className="mt-1 text-sm text-muted-foreground">Pergunte sobre os recursos que você está vendo, os planos ou a contratação.</p>
        <div className="mt-4"><PlatformAssistant id="demo-question" rotulo="Sua dúvida" placeholder="Quantos usuários posso cadastrar?" rows={3} planosCta /></div>
        <div className="mt-5 grid gap-2 border-t border-border pt-4">
          <Button asChild variant="outline">
            <a href={PLATFORM_DEMO_WHATSAPP_URL} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" className="size-4" />Falar pelo WhatsApp</a>
          </Button>
          <Button asChild><Link to="/planos">Escolher plano</Link></Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
