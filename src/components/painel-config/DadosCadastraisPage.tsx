import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { obterCadastroEmpresa, salvarCadastroEmpresa } from "@/lib/api/tenant-cadastro.functions";
import type { CadastroEmpresa } from "@/lib/cadastro-empresa";
import { DadosCadastraisForm } from "./DadosCadastraisForm";
import { PRIMEIROS_PASSOS_KEY } from "./PrimeirosPassosPage";

const CADASTRO_KEY = ["painel-cadastro-empresa"] as const;

export function DadosCadastraisPage() {
  const buscar = useServerFn(obterCadastroEmpresa);
  const salvar = useServerFn(salvarCadastroEmpresa);
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: CADASTRO_KEY, queryFn: () => buscar() });
  const gravar = useMutation({
    mutationFn: (cadastro: CadastroEmpresa) => salvar({ data: cadastro }),
    onSuccess: () => {
      toast.success("Dados cadastrais salvos.");
      void queryClient.invalidateQueries({ queryKey: CADASTRO_KEY });
      void queryClient.invalidateQueries({ queryKey: PRIMEIROS_PASSOS_KEY });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Não foi possível salvar."),
  });

  if (isLoading) return <p className="text-sm text-muted-foreground" role="status">Carregando os dados cadastrais…</p>;
  if (isError || !data) return <p className="text-sm text-destructive" role="alert">Não foi possível carregar os dados cadastrais. Atualize a página.</p>;
  return (
    <div className="space-y-4">
      {!data.salvo && data.ehAdmin ? <p className="mx-auto max-w-3xl rounded-md border border-primary/30 bg-primary/5 p-4 text-sm">Trouxemos o que você informou na contratação. Confira, complete e salve para concluir esta etapa.</p> : null}
      <DadosCadastraisForm inicial={data.cadastro} podeEditar={data.ehAdmin} salvando={gravar.isPending} onSalvar={(c) => gravar.mutate(c)} />
    </div>
  );
}
