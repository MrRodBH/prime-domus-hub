-- Hosting-edge takeover: where the provider object is moved/deleted, accept only the
-- signed-routing-proof marker written by reconciliation. All other predicates are unchanged.
do $mig$
declare
  _item record;
  _def text;
  _new text;
  _pattern text := $p$and b\.provider_status = 'active'\s+and b\.ssl_status = 'active'$p$;
begin
  for _item in
    select * from (values
      ('public.activate_authoritative_domain_resolution(bigint, uuid, text)'::regprocedure, 'd'),
      ('public.activate_domain_replacement(uuid, uuid, uuid, bigint, bigint, uuid, text, jsonb)'::regprocedure, 'candidate_alias')
    ) as v(fn, alias)
  loop
    _def := pg_get_functiondef(_item.fn);
    if (select count(*) from regexp_matches(_def, _pattern, 'g')) <> 1 then
      raise exception 'domain_hosting_edge_evidence: unexpected definition for %', _item.fn;
    end if;
    _new := regexp_replace(_def, _pattern, format(
      $r$and (
                (b.provider_status = 'active' and b.ssl_status = 'active')
                or (
                  b.binding_state = 'bound'
                  and (b.provider_status in ('moved', 'deleted') or b.ssl_status = 'deleted')
                  and %1$s.metadata ->> 'edge_routing_authority' = 'hosting_platform'
                  and coalesce((%1$s.metadata ->> 'routing_verified_generation')::bigint, 0) = %1$s.generation
                )
              )$r$, _item.alias));
    execute _new;
  end loop;
end
$mig$;