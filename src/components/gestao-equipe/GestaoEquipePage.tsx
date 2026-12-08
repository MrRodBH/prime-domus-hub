import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useRmCrmPapel } from "@/components/painel-rm/useRmCrmPapel";
import { PainelLayout } from "@/components/painel-rm/PainelLayout";
import { obterGestaoEquipe } from "@/lib/api/rm-gestao-equipe.functions";
import { getTenantDomainState } from "@/lib/api/tenant-domain.functions";
import { GestaoEquipeView } from "./GestaoEquipeView";

export function GestaoEquipePage() {
  const buscar = useServerFn(obterGestaoEquipe);
  const dominiosFn = useServerFn(getTenantDomainState);
  const { ehAdminOuGestor } = useRmCrmPapel();
  const { data, isLoading, isError } = useQuery({ queryKey: ["gestao-equipe"], queryFn: () => buscar(), staleTime: 60_000 });
  const { data: dominios } = useQuery({ queryKey: ["gestao-equipe-site"], queryFn: () => dominiosFn(), staleTime: 5 * 60_000, retry: false, enabled: ehAdminOuGestor });
  const ativo = dominios?.domains.find((d) => d.enabled && d.status === "active" && d.hostnameKind === "canonical") ?? dominios?.domains.find((d) => d.enabled && d.status === "active");
  const agora = useMemo(() => new Date(), []);
  return (
    <PainelLayout descricao={ehAdminOuGestor ? "Desempenho da equipe calculado a partir dos clientes, atendimentos e visitas do CRM." : "Desempenho da sua carteira, calculado a partir do CRM."}>
      {isLoading ? <p className="text-sm text-muted-foreground" role="status">Carregando os dados da equipe…</p> : null}
      {isError ? <p className="text-sm text-destructive" role="alert">Não foi possível carregar os dados da equipe. Atualize a página.</p> : null}
      {data ? <GestaoEquipeView clientes={data} verEquipe={ehAdminOuGestor} siteUrl={ativo ? `https://${ativo.normalizedHostname}` : null} agora={agora} /> : null}
    </PainelLayout>
  );
}
