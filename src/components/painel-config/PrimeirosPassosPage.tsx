import { Link, useParams } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { confirmarEtapaEquipe, obterPrimeirosPassos } from "@/lib/api/tenant-onboarding.functions";
import { resumirPrimeirosPassos } from "@/lib/onboarding";
import { PrimeirosPassosView } from "./PrimeirosPassosView";

export const PRIMEIROS_PASSOS_KEY = ["painel-primeiros-passos"] as const;
export const DESTINO_PASSO = {
  "/dados-cadastrais": "/$tenantSlug/admin/dados-cadastrais",
  "/domains": "/$tenantSlug/admin/domains",
  "/memberships": "/$tenantSlug/admin/memberships",
  "/site": "/$tenantSlug/admin/site",
  "/imoveis/novo": "/$tenantSlug/admin/imoveis/novo",
} as const;

export function PrimeirosPassosPage() {
  const { tenantSlug } = useParams({ from: "/_authenticated/$tenantSlug/admin/configuracoes" });
  const buscar = useServerFn(obterPrimeirosPassos);
  const confirmar = useServerFn(confirmarEtapaEquipe);
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: PRIMEIROS_PASSOS_KEY, queryFn: () => buscar(), staleTime: 30_000 });
  const concluirEquipe = useMutation({
    mutationFn: () => confirmar(),
    onSuccess: () => { toast.success("Etapa de usuários e permissões concluída."); void queryClient.invalidateQueries({ queryKey: PRIMEIROS_PASSOS_KEY }); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Não foi possível salvar."),
  });

  if (isLoading) return <p className="text-sm text-muted-foreground" role="status">Carregando as configurações…</p>;
  if (isError || !data) return <p className="text-sm text-destructive" role="alert">Não foi possível carregar as configurações. Atualize a página.</p>;
  const resumo = resumirPrimeirosPassos(data);
  return (
    <PrimeirosPassosView
      empresa={data.empresa}
      passos={resumo.passos}
      completo={resumo.completo}
      semImoveis={data.imoveis === 0}
      renderAcao={(passo) => (
        <Button asChild variant={passo.estado === "concluido" ? "outline" : "default"}>
          <Link to={DESTINO_PASSO[passo.destino]} params={{ tenantSlug }}>{passo.estado === "concluido" ? "Revisar" : passo.acao}</Link>
        </Button>
      )}
      extraEquipe={data.ehAdmin ? <Button variant="ghost" disabled={concluirEquipe.isPending} onClick={() => concluirEquipe.mutate()}>Atuo sozinho</Button> : null}
      acaoImovel={<Button asChild><Link to="/$tenantSlug/admin/imoveis/novo" params={{ tenantSlug }}>Cadastrar imóvel</Link></Button>}
    />
  );
}
