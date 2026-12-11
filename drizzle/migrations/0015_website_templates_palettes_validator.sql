DO $mig$
DECLARE
  d text;
  o text;
BEGIN
  SELECT pg_get_functiondef(p.oid) INTO d
  FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public' AND p.proname = 'validate_tenant_configuration_snapshot';
  IF d IS NULL THEN RAISE EXCEPTION 'validator_not_found'; END IF;

  o := d;
  d := replace(d, $a$'website_selected_pages','website_preview_viewport'
  ];$a$, $a$'website_selected_pages','website_preview_viewport','website_palette','hero_image'
  ];$a$);
  IF d = o THEN RAISE EXCEPTION 'allowed_keys_patch_failed'; END IF;

  o := d;
  d := replace(d, $a$'default_social_image','watermark','default_og_image'
  ];$a$, $a$'default_social_image','watermark','default_og_image','hero_image'
  ];$a$);
  IF d = o THEN RAISE EXCEPTION 'media_keys_patch_failed'; END IF;

  o := d;
  d := replace(d, $a$NOT IN ('prime_classic','prime_minimal','prime_editorial')$a$,
                  $a$NOT IN ('minimalista','exclusive','urbano','busca','editorial','classico')$a$);
  IF d = o THEN RAISE EXCEPTION 'theme_patch_failed'; END IF;

  o := d;
  d := replace(d, $a$  IF _snapshot ? 'logo_alignment' AND ($a$, $a$  IF _snapshot ? 'website_palette' AND (
    jsonb_typeof(_snapshot->'website_palette') <> 'string'
    OR (_snapshot->>'website_palette') NOT IN ('petroleo','noir','oceano','terracota','floresta','grafite')
  ) THEN
    RAISE EXCEPTION 'configuration_invalid_website_palette' USING ERRCODE = '22023';
  END IF;

  IF _snapshot ? 'logo_alignment' AND ($a$);
  IF d = o THEN RAISE EXCEPTION 'palette_patch_failed'; END IF;

  EXECUTE d;
END
$mig$;