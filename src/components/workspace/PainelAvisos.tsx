// Sininho do painel: mostra o que falta configurar e, com tudo pronto, o convite para cadastrar o primeiro imóvel.
import type { ReactNode } from "react";
import { Bell, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { AvisoPainel } from "@/lib/onboarding";

export function PainelAvisos({ avisos, renderAviso }: {
  avisos: AvisoPainel[];
  /** Envolve o conteúdo do aviso no link correto (painel real ou demonstração). */
  renderAviso: (aviso: AvisoPainel, conteudo: ReactNode, fechar?: () => void) => ReactNode;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" className="relative" aria-label={avisos.length ? `Avisos: ${avisos.length} pendente(s)` : "Avisos: nenhum pendente"}>
          <Bell className="h-5 w-5" />
          {avisos.length ? (
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-bold text-destructive-foreground">{avisos.length}</span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="rm-painel w-80 p-0">
        <p className="border-b border-border px-4 py-3 text-sm font-semibold">Avisos</p>
        {avisos.length === 0 ? (
          <p className="px-4 py-6 text-sm text-muted-foreground">Nenhum aviso no momento.</p>
        ) : (
          <ul className="divide-y divide-border">
            {avisos.map((aviso) => (
              <li key={aviso.id}>
                {renderAviso(aviso, (
                  <span className="flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-muted">
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">{aviso.titulo}</span>
                      <span className="block text-xs text-muted-foreground">{aviso.descricao}</span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                  </span>
                ))}
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
