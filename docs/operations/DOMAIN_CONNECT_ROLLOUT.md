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

1. Done (owner, 2026-12-09): the verification record is `_realone.<site address>` and its value starts with `realone-domain-verification=`; both live only in `src/lib/domains/site-address.ts`. Challenges already issued keep the name stored with them until rotated.
2. Done (owner, 2026-12-09): the site address is `www.<domain>` (`resolveSiteAddress`, enforced in the server functions for the main address); the root is redirected to it with the DNS provider's own redirect, shown in the panel as a guided step. The template must carry that redirect as `REDIR301` so providers that support it write it too; the platform itself does not answer for the root unless the customer registers it as an alternative address.
3. Generate the signing key pair; private key as a server secret, public key as TXT records on the platform zone (`syncPubKeyDomain`).
4. Write the template `<platform-domain>.website.json` (TXT proof + CNAME, variables for proof value and target), test it in the Domain Connect online editor and lint it.
5. Owner opens the pull request at github.com/Domain-Connect/Templates (Lovable does not execute GitHub operations) and requests onboarding at each target provider.
6. Build discovery + signed apply URL + return route, wired to the existing `requestTenantDomain` flow; the button appears only when the provider confirms the template.
7. Homologate with a real domain on an accepted provider.

Smallest remaining gap: step 3 (signing key pair); no one-click button is shown until step 6.
