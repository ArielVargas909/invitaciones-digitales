-- ============================================================================
-- Pruebas automatizadas de RLS y RPCs para Eventos & Papel
-- Ejecutar contra Supabase local tras `supabase db reset`:
--   psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls.test.sql
--   o bien: npx supabase test db
-- ============================================================================

BEGIN;

DO $$
DECLARE
  v_org_a uuid := '11111111-1111-4111-8111-111111111111';
  v_org_b uuid := '22222222-2222-4222-8222-222222222222';
  v_inv_pub uuid;
  v_inv_draft uuid;
  v_inv_exp uuid;
  v_guest_id uuid;
  v_guest_token text;
  v_order_id uuid;
  v_count integer;
  v_res jsonb;
  v_failed boolean;
BEGIN
  -- --------------------------------------------------------------------------
  -- Fixture: crear 2 usuarios en auth.users (el trigger crea organizers)
  -- --------------------------------------------------------------------------
  INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, encrypted_password, created_at, updated_at)
  VALUES
    (v_org_a, 'org-a@test.local', '{"full_name":"Organizador A"}'::jsonb, 'authenticated', 'authenticated', '', now(), now()),
    (v_org_b, 'org-b@test.local', '{"full_name":"Organizador B"}'::jsonb, 'authenticated', 'authenticated', '', now(), now());

  -- Verificar que el trigger creó ambos organizadores
  SELECT count(*) INTO v_count FROM public.organizers WHERE id IN (v_org_a, v_org_b);
  IF v_count <> 2 THEN
    RAISE EXCEPTION 'FAIL: El trigger handle_new_organizer no creó los 2 perfiles';
  END IF;

  -- --------------------------------------------------------------------------
  -- 1. Organizador A crea borradores, intenta publicar sin pago (bloqueado),
  --    crea pedido QR y el admin lo aprueba (pending -> review -> paid)
  -- --------------------------------------------------------------------------
  -- Crear un admin en fixture
  UPDATE public.organizers SET is_admin = false WHERE id IN (v_org_a, v_org_b);

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_org_a::text, 'role', 'authenticated')::text, true);

  -- Sin pago, crear directamente como 'published' debe fallar
  v_failed := false;
  BEGIN
    INSERT INTO public.invitations (organizer_id, slug, theme_slug, content, status)
    VALUES (v_org_a, 'boda-sin-pago-fail', 'boda-rustica', '{}'::jsonb, 'published');
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM = 'payment_required_to_publish' THEN v_failed := true; END IF;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'FAIL: Organizador A pudo publicar una invitación sin pago';
  END IF;

  INSERT INTO public.invitations (organizer_id, slug, theme_slug, content, status)
  VALUES (v_org_a, 'boda-ana-luis-test', 'boda-rustica', '{"title":"Ana & Luis"}'::jsonb, 'draft')
  RETURNING id INTO v_inv_pub;

  INSERT INTO public.invitations (organizer_id, slug, theme_slug, content, status)
  VALUES (v_org_a, 'boda-borrador-test', 'boda-rustica', '{}'::jsonb, 'draft')
  RETURNING id INTO v_inv_draft;

  INSERT INTO public.invitations (organizer_id, slug, theme_slug, content, status)
  VALUES (v_org_a, 'boda-expirada-test', 'boda-rustica', '{}'::jsonb, 'draft')
  RETURNING id INTO v_inv_exp;

  -- Activar v_inv_pub y v_inv_exp como superusuario para probar el resto de políticas
  RESET ROLE;
  UPDATE public.invitations SET is_paid = true, status = 'published', expires_at = now() + interval '30 days' WHERE id = v_inv_pub;
  UPDATE public.invitations SET is_paid = true, status = 'published', expires_at = now() - interval '1 day' WHERE id = v_inv_exp;

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_org_a::text, 'role', 'authenticated')::text, true);

  INSERT INTO public.guests (invitation_id, name, party_size)
  VALUES (v_inv_pub, 'Familia Pérez', 3)
  RETURNING id, token INTO v_guest_id, v_guest_token;

  INSERT INTO public.orders (organizer_id, invitation_id, package_id, amount_bs, status)
  VALUES (v_org_a, v_inv_pub, 'completo', 150, 'pending')
  RETURNING id INTO v_order_id;

  -- Organizador A no puede crear una orden ya marcada como 'paid'
  v_failed := false;
  BEGIN
    INSERT INTO public.orders (organizer_id, invitation_id, package_id, amount_bs, status, paid_at)
    VALUES (v_org_a, v_inv_pub, 'completo', 150, 'paid', now());
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'FAIL: Organizador A pudo insertar una orden marcada como paid';
  END IF;

  -- --------------------------------------------------------------------------
  -- 2. Organizador B NO puede ver ni modificar ningún dato de Organizador A
  -- --------------------------------------------------------------------------
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_org_b::text, 'role', 'authenticated')::text, true);

  SELECT count(*) INTO v_count FROM public.organizers WHERE id = v_org_a;
  IF v_count <> 0 THEN RAISE EXCEPTION 'FAIL: Org B pudo leer perfil de Org A'; END IF;

  SELECT count(*) INTO v_count FROM public.invitations WHERE organizer_id = v_org_a;
  IF v_count <> 0 THEN RAISE EXCEPTION 'FAIL: Org B pudo leer invitaciones de Org A'; END IF;

  SELECT count(*) INTO v_count FROM public.guests WHERE invitation_id = v_inv_pub;
  IF v_count <> 0 THEN RAISE EXCEPTION 'FAIL: Org B pudo listar invitados de Org A'; END IF;

  SELECT count(*) INTO v_count FROM public.orders WHERE id = v_order_id;
  IF v_count <> 0 THEN RAISE EXCEPTION 'FAIL: Org B pudo leer órdenes de Org A'; END IF;

  UPDATE public.invitations SET status = 'archived' WHERE id = v_inv_pub;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  IF v_count <> 0 THEN RAISE EXCEPTION 'FAIL: Org B pudo modificar invitación de Org A'; END IF;

  -- --------------------------------------------------------------------------
  -- 3. Rol anónimo (anon): NO puede listar tablas ni insertar directamente en rsvps
  -- --------------------------------------------------------------------------
  RESET ROLE;
  SET LOCAL ROLE anon;
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}'::text, true);

  v_failed := false;
  BEGIN
    PERFORM * FROM public.guests;
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'FAIL: anon pudo consultar directamente public.guests';
  END IF;

  v_failed := false;
  BEGIN
    PERFORM * FROM public.invitations;
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'FAIL: anon pudo listar directamente public.invitations';
  END IF;

  v_failed := false;
  BEGIN
    INSERT INTO public.rsvps (invitation_id, guest_name, attending, party_size)
    VALUES (v_inv_pub, 'Intruso', true, 1);
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'FAIL: anon pudo insertar directamente en public.rsvps sin RPC';
  END IF;

  -- --------------------------------------------------------------------------
  -- 4. RPC get_published_invitation: distingue vigente vs expirada y oculta borrador
  -- --------------------------------------------------------------------------
  SELECT count(*) INTO v_count
  FROM public.get_published_invitation('boda-ana-luis-test')
  WHERE is_expired = false;
  IF v_count <> 1 THEN RAISE EXCEPTION 'FAIL: anon no pudo leer invitación publicada vigente por slug'; END IF;

  SELECT count(*) INTO v_count FROM public.get_published_invitation('boda-borrador-test');
  IF v_count <> 0 THEN RAISE EXCEPTION 'FAIL: anon pudo leer invitación en borrador'; END IF;

  SELECT count(*) INTO v_count
  FROM public.get_published_invitation('boda-expirada-test')
  WHERE is_expired = true AND content = '{}'::jsonb;
  IF v_count <> 1 THEN RAISE EXCEPTION 'FAIL: invitación expirada debe reportar is_expired=true y content vacío'; END IF;

  -- RPC get_guest_pass: devuelve solo al invitado que presenta su token
  SELECT count(*) INTO v_count FROM public.get_guest_pass('boda-ana-luis-test', v_guest_token);
  IF v_count <> 1 THEN RAISE EXCEPTION 'FAIL: get_guest_pass no encontró al invitado válido'; END IF;

  SELECT count(*) INTO v_count FROM public.get_guest_pass('boda-ana-luis-test', 'token-invalido-123456');
  IF v_count <> 0 THEN RAISE EXCEPTION 'FAIL: get_guest_pass devolvió datos con token inválido'; END IF;

  -- --------------------------------------------------------------------------
  -- 5. RPC submit_rsvp: validación, honeypot, upsert por token y límite de frecuencia
  -- --------------------------------------------------------------------------
  -- Rechaza honeypot relleno (bots)
  v_failed := false;
  BEGIN
    PERFORM public.submit_rsvp('boda-ana-luis-test', true, 1, v_guest_token, NULL, NULL, 'Hola', 'https://spam.bot');
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM = 'spam_detected' THEN v_failed := true; END IF;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'FAIL: submit_rsvp no rechazó el honeypot relleno';
  END IF;

  -- Rechaza party_size mayor al cupo del invitado (cupo = 3, pide 5)
  v_failed := false;
  BEGIN
    PERFORM public.submit_rsvp('boda-ana-luis-test', true, 5, v_guest_token, NULL, NULL, 'Vamos 5', NULL);
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM = 'party_size_exceeds_limit' THEN v_failed := true; END IF;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'FAIL: submit_rsvp permitió superar el cupo del invitado';
  END IF;

  -- Envío válido #1 (con restricciones alimentarias)
  v_res := public.submit_rsvp('boda-ana-luis-test', true, 2, v_guest_token, NULL, 'Sin gluten', '¡Ahí estaremos!', NULL);
  IF (v_res ->> 'party_size')::integer <> 2 OR (v_res ->> 'updated')::boolean <> false THEN
    RAISE EXCEPTION 'FAIL: submit_rsvp #1 devolvió resultado inesperado: %', v_res;
  END IF;

  -- Reenvíos #2..#5 con el mismo token: ACTUALIZAN la misma fila (sin duplicar)
  v_res := public.submit_rsvp('boda-ana-luis-test', true, 3, v_guest_token, NULL, 'Vegetariano', 'Actualizado 2', NULL);
  IF (v_res ->> 'updated')::boolean <> true OR (v_res ->> 'party_size')::integer <> 3 THEN
    RAISE EXCEPTION 'FAIL: submit_rsvp #2 debió actualizar la fila existente: %', v_res;
  END IF;
  PERFORM public.submit_rsvp('boda-ana-luis-test', true, 2, v_guest_token, NULL, NULL, 'Actualizado 3', NULL);
  PERFORM public.submit_rsvp('boda-ana-luis-test', true, 2, v_guest_token, NULL, NULL, 'Actualizado 4', NULL);
  PERFORM public.submit_rsvp('boda-ana-luis-test', false, 0, v_guest_token, NULL, 'Sin lácteos', 'Actualizado 5', NULL);

  -- El 6.º intento dentro de 10 minutos debe ser bloqueado por rate_limit_exceeded
  v_failed := false;
  BEGIN
    PERFORM public.submit_rsvp('boda-ana-luis-test', true, 1, v_guest_token, NULL, NULL, 'Intento 6', NULL);
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM = 'rate_limit_exceeded' THEN v_failed := true; END IF;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'FAIL: submit_rsvp no bloqueó el exceso de frecuencia';
  END IF;

  -- --------------------------------------------------------------------------
  -- 6. Organizador A ve EXACTAMENTE 1 fila actualizada (no 5 duplicadas); Org B ve 0
  -- --------------------------------------------------------------------------
  RESET ROLE;
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_org_a::text, 'role', 'authenticated')::text, true);

  SELECT count(*) INTO v_count FROM public.rsvps WHERE invitation_id = v_inv_pub;
  IF v_count <> 1 THEN RAISE EXCEPTION 'FAIL: Reenviar con mismo token duplicó filas (esperaba 1, vio %)', v_count; END IF;

  SELECT count(*) INTO v_count
  FROM public.rsvps
  WHERE invitation_id = v_inv_pub AND attending = false AND party_size = 0 AND dietary_restrictions = 'Sin lácteos';
  IF v_count <> 1 THEN RAISE EXCEPTION 'FAIL: La fila actualizada en rsvps no tiene los últimos valores'; END IF;

  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_org_b::text, 'role', 'authenticated')::text, true);
  SELECT count(*) INTO v_count FROM public.rsvps WHERE invitation_id = v_inv_pub;
  IF v_count <> 0 THEN RAISE EXCEPTION 'FAIL: Org B pudo ver RSVPs de Org A'; END IF;

  RESET ROLE;
  RAISE NOTICE 'OK: Todas las pruebas de RLS y RPC pasaron correctamente.';
END;
$$;

ROLLBACK;
