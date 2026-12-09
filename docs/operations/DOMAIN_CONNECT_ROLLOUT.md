# Own-domain one-click connection — Domain Connect rollout

Owner decision 2026-12-09: use the open Domain Connect protocol (free), not Entri (paid; the service Lovable itself uses). Consulted AGENTS.md, DOMAIN_AUTOMATION_SUPABASE.md, DOMAIN_AUTOMATION_ROLLOUT.md and the tenant domain state machine. Nothing here replaces ownership proof, the single domain processor or signed routing activation: Domain Connect only writes, in the customer's DNS and with the customer's login, the same records the panel shows today.

## How it works

1. Customer types the domain. Server reads its name servers (`identificarProvedorDominio`, already built) and the `_domainconnect.<domain>` TXT record.
2. If the provider answers `GET https://<host>/v2/<domain>/settings` and reports our template, the panel shows "Conectar automaticamente". Otherwise it shows the guided copy steps (current behaviour).
3. The button opens the provider's own login/consent page (`urlSyncUX/v2/domainTemplates/providers/<provider>/services/<service>/apply?...`), signed by the platform. The customer signs in and approves; the provider writes the records.
4. The provider returns to the panel; the existing verification and activation jobs continue unchanged.

## Coverage (must be stated to customers truthfully)

- Supported in principle: providers that implement Domain Connect and have accepted our template (e.g. Cloudflare, GoDaddy, IONOS). Each one onboards service providers separately; acceptance is theirs.
- Not supported: Registro.br, HostGator, Locaweb, Hostinger, UOL Host, KingHost — guided copy steps remain.
- Customers without a domain use the ready address.

## Steps, in order (each blocks the next)

1. Decide the verification record prefix. The template fixes record names; today the prefix is the legacy `_rm-prime`. Change to the platform's own prefix before submitting (touches `domain-repository-command.server.ts`, SQL and tests).
2. Decide the DNS shape for the root domain. The current plan is a CNAME; outside Cloudflare a root CNAME is not accepted, so the template needs `www` as the site address plus a root redirect, or root A records to a stable address (the ADR forbids relying on the hosting IP).
3. Generate the signing key pair; private key as a server secret, public key as TXT records on the platform zone (`syncPubKeyDomain`).
4. Write the template `<platform-domain>.website.json` (TXT proof + CNAME, variables for proof value and target), test it in the Domain Connect online editor and lint it.
5. Owner opens the pull request at github.com/Domain-Connect/Templates (Lovable does not execute GitHub operations) and requests onboarding at each target provider.
6. Build discovery + signed apply URL + return route, wired to the existing `requestTenantDomain` flow; the button appears only when the provider confirms the template.
7. Homologate with a real domain on an accepted provider.

Smallest remaining gap: steps 1 and 2 are owner decisions; no one-click button is shown until step 6.
