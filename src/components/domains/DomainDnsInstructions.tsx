import { ProofRow } from "./ProofRow";

export type DomainInstructionProvider = {
  id: string;
  nome: string;
  login: string;
  areaDns?: string;
} | null;

type DomainDnsInstructionsProps = {
  hostname: string;
  targetHostname: string;
  rootHostname: string | null;
  provider: DomainInstructionProvider;
};

/** Instruções de DNS específicas do provedor já identificado, com alternativa genérica. */
export function DomainDnsInstructions({ hostname, targetHostname, rootHostname, provider }: DomainDnsInstructionsProps) {
  const cloudflare = provider?.id === "cloudflare";

  return (
    <section aria-label="Registros para conectar o domínio" className="mt-4 space-y-4 rounded-lg border p-4">
      <div className="space-y-3">
        <h3 className="font-semibold">{cloudflare ? "1. Configure o endereço com www na Cloudflare" : "Configure este registro no seu provedor DNS"}</h3>
        {cloudflare ? (
          <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
            <li>Na Cloudflare, selecione o domínio e abra <strong className="font-medium text-foreground">DNS › Records</strong>.</li>
            <li>Clique em <strong className="font-medium text-foreground">Add record</strong>, copie os três valores abaixo e salve.</li>
          </ol>
        ) : null}
        <ProofRow label="Tipo" value="CNAME" />
        <ProofRow label="Nome DNS" value={hostname} />
        <ProofRow label="Destino" value={targetHostname} />
        <p className="text-sm text-muted-foreground">
          {cloudflare
            ? "Em Proxy status, escolha DNS only (nuvem cinza); em TTL, deixe Auto. Substitua somente o A, AAAA ou CNAME existente deste endereço com www. Não altere MX, SPF, DKIM ou DMARC, que cuidam do seu e-mail."
            : "Use DNS only (nuvem cinza) e TTL automático. Substitua somente o A/AAAA ou CNAME deste endereço após conferir o destino; preserve MX, SPF, DKIM e DMARC."} O certificado será acompanhado automaticamente.
        </p>
      </div>

      {rootHostname ? (
        cloudflare ? <CloudflareRootRedirect rootHostname={rootHostname} hostname={hostname} /> : (
          <div className="space-y-3 border-t pt-4">
            <h3 className="font-semibold">Endereço sem www</h3>
            <p className="text-sm text-muted-foreground">No seu provedor, use a opção de redirecionamento de domínio para levar quem digita o endereço sem www ao seu site:</p>
            <ProofRow label="De" value={rootHostname} />
            <ProofRow label="Para" value={`https://${hostname}`} />
            <p className="text-sm text-muted-foreground">Não crie CNAME no endereço sem www: a maioria dos provedores recusa e isso pode interromper os e-mails do domínio.</p>
          </div>
        )
      ) : null}
    </section>
  );
}

function CloudflareRootRedirect({ rootHostname, hostname }: { rootHostname: string; hostname: string }) {
  return (
    <div className="space-y-4 border-t pt-4">
      <div>
        <h3 className="font-semibold">2. Faça o endereço sem www abrir o site</h3>
        <p className="mt-1 text-sm text-muted-foreground">Na Cloudflare, isso exige um registro A temporário e uma regra de redirecionamento. Não crie outro CNAME.</p>
      </div>

      <div className="space-y-3 rounded-md bg-muted/40 p-3">
        <h4 className="text-sm font-semibold">Etapa A — ative o endereço sem www na Cloudflare</h4>
        <p className="text-sm text-muted-foreground">Ainda em <strong className="font-medium text-foreground">DNS › Records</strong>, clique em <strong className="font-medium text-foreground">Add record</strong> e preencha:</p>
        <ProofRow label="Tipo" value="A" />
        <ProofRow label="Nome" value="@" />
        <ProofRow label="IPv4" value="192.0.2.1" />
        <ProofRow label="Proxy" value="Proxied (nuvem laranja)" />
        <ProofRow label="TTL" value="Auto" />
        <p className="text-sm text-muted-foreground">O número 192.0.2.1 é um endereço reservado, usado apenas para a Cloudflare executar o redirecionamento. Ele não será o destino do seu site. Salve o registro.</p>
      </div>

      <div className="space-y-3 rounded-md bg-muted/40 p-3">
        <h4 className="text-sm font-semibold">Etapa B — crie a regra de redirecionamento</h4>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
          <li>Abra <strong className="font-medium text-foreground">Rules › Overview</strong>, clique em <strong className="font-medium text-foreground">Create rule</strong> e escolha <strong className="font-medium text-foreground">Redirect Rules</strong>.</li>
          <li>Dê o nome <strong className="font-medium text-foreground">Redirecionar sem www para o site</strong>.</li>
          <li>Em <strong className="font-medium text-foreground">When incoming requests match</strong>, escolha <strong className="font-medium text-foreground">Wildcard pattern</strong> e copie os valores abaixo.</li>
        </ol>
        <ProofRow label="Request URL" value={`http*://${rootHostname}/*`} />
        <ProofRow label="Target URL" value={`https://${hostname}/\${2}`} />
        <ProofRow label="Status" value="301" />
        <ProofRow label="Query string" value="Preserve query string (ativado)" />
        <p className="text-sm text-muted-foreground">Clique em <strong className="font-medium text-foreground">Deploy</strong>. Assim, tanto http quanto https, sem www, levam ao endereço certo sem perder a página ou os parâmetros digitados.</p>
      </div>
    </div>
  );
}
