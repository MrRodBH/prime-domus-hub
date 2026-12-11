// Tela Configurações › Primeiros passos: as quatro etapas na ordem definida pelo owner. Usada pelo painel e pela demonstração.
import type { ReactNode } from "react";
import { CheckCircle2, Circle, Clock, Mail } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Passo } from "@/lib/onboarding";

const ESTADO = {
  concluido: { rotulo: "Concluído", Icone: CheckCircle2, cor: "text-emerald-600" },
  andamento: { rotulo: "Em andamento", Icone: Clock, cor: "text-amber-600" },
  pendente: { rotulo: "Pendente", Icone: Circle, cor: "text-muted-foreground" },
} as const;

export function PrimeirosPassosView({ empresa, passos, completo, semImoveis, renderAcao, extraEquipe, acaoImovel }: {
  empresa: string;
  passos: Passo[];
  completo: boolean;
  semImoveis: boolean;
  renderAcao: (passo: Passo) => ReactNode;
  /** Ação extra da etapa de equipe (ex.: "Atuo sozinho"). */
  extraEquipe?: ReactNode;
  acaoImovel: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h2 className="font-heading text-lg font-semibold">{completo ? `Tudo pronto, ${empresa}!` : `Seja bem-vindo, ${empresa}!`}</h2>
        <p className="text-sm text-muted-foreground">
          {completo ? "As quatro configurações essenciais estão concluídas. Você pode revê-las quando quiser." : "Siga as quatro etapas abaixo, nesta ordem, para colocar sua imobiliária no ar."}
        </p>
      </div>
      <ol className="space-y-3">
        {passos.map((passo) => {
          const estado = ESTADO[passo.estado];
          return (
            <li key={passo.id}>
              <Card>
                <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{passo.ordem}</span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{passo.titulo}</h3>
                        <Badge variant="outline" className={`gap-1 ${estado.cor}`}><estado.Icone className="h-3.5 w-3.5" /> {estado.rotulo}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{passo.descricao}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {passo.id === "equipe" && passo.estado !== "concluido" ? extraEquipe : null}
                    {renderAcao(passo)}
                  </div>
                </CardContent>
              </Card>
            </li>
          );
        })}
      </ol>
      {completo && semImoveis ? (
        <Card className="border-primary">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <h3 className="font-semibold">Cadastre seu primeiro imóvel</h3>
              <p className="text-sm text-muted-foreground">Com as configurações concluídas, o próximo passo é publicar seu primeiro imóvel.</p>
            </div>
            {acaoImovel}
          </CardContent>
        </Card>
      ) : null}
      <p className="flex gap-2 rounded-md border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        <Mail className="mt-0.5 h-4 w-4 shrink-0" />
        <span>A plataforma não fornece contas de e-mail. Os e-mails do seu domínio continuam no serviço que você já usa (ou em um de sua escolha, como Google Workspace, Microsoft 365 ou Zoho) e não são alterados pela conexão do site.</span>
      </p>
    </div>
  );
}
