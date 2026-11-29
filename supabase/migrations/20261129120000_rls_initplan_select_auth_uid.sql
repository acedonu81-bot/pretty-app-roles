-- Rendimiento RLS (advisor auth_rls_initplan, 49 politicas).
-- Envuelve auth.uid()/auth.jwt() en (select ...) para que Postgres lo evalue
-- una vez por consulta y no una vez por fila. La logica NO cambia: ALTER POLICY
-- solo sustituye las expresiones; roles y comando (SELECT/INSERT/...) se conservan.
-- Generado el 29 nov 2026 a partir de pg_policies en produccion.

BEGIN;

ALTER POLICY "acuerdos: cada uno ve la suya" ON public.acuerdo_respuestas
  USING ((user_id = ( SELECT auth.uid() AS uid)));

ALTER POLICY "Admins insert admin actions log" ON public.admin_actions_log
  WITH CHECK (has_role(( SELECT auth.uid() AS uid), 'admin'::text));

ALTER POLICY "Admins read admin actions log" ON public.admin_actions_log
  USING (has_role(( SELECT auth.uid() AS uid), 'admin'::text));

ALTER POLICY "Admins gestionan ocultos" ON public.admin_actividad_ocultada
  USING ((EXISTS ( SELECT 1
   FROM user_roles r
  WHERE ((r.user_id = ( SELECT auth.uid() AS uid)) AND (r.role = 'admin'::text)))))
  WITH CHECK ((EXISTS ( SELECT 1
   FROM user_roles r
  WHERE ((r.user_id = ( SELECT auth.uid() AS uid)) AND (r.role = 'admin'::text)))));

ALTER POLICY "Comentarios: borrar el suyo o admin" ON public.comunicado_comentarios
  USING (((user_id = ( SELECT auth.uid() AS uid)) OR is_admin()));

ALTER POLICY "Comentarios: escribir" ON public.comunicado_comentarios
  WITH CHECK (((user_id = ( SELECT auth.uid() AS uid)) AND puede_ver_comunicado(comunicado_id) AND (EXISTS ( SELECT 1
   FROM comunicados c
  WHERE ((c.id = comunicado_comentarios.comunicado_id) AND c.comentarios_on))) AND ((NOT anonimo) OR (EXISTS ( SELECT 1
   FROM profiles p
  WHERE ((p.user_id = ( SELECT auth.uid() AS uid)) AND (p.role = 'empresario'::text)))))));

ALTER POLICY "Comentarios: ver propios o admin" ON public.comunicado_comentarios
  USING (((user_id = ( SELECT auth.uid() AS uid)) OR is_admin()));

ALTER POLICY "Lecturas: cada uno la suya" ON public.comunicado_lecturas
  WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)));

ALTER POLICY "Lecturas: propias o admin" ON public.comunicado_lecturas
  USING (((user_id = ( SELECT auth.uid() AS uid)) OR is_admin()));

ALTER POLICY "Likes: dar el suyo" ON public.comunicado_likes
  WITH CHECK (((user_id = ( SELECT auth.uid() AS uid)) AND puede_ver_comunicado(comunicado_id)));

ALTER POLICY "Likes: quitar el suyo" ON public.comunicado_likes
  USING ((user_id = ( SELECT auth.uid() AS uid)));

ALTER POLICY "Likes: ver los suyos o admin" ON public.comunicado_likes
  USING (((user_id = ( SELECT auth.uid() AS uid)) OR is_admin()));

ALTER POLICY "Votos: ver el suyo o admin" ON public.comunicado_votos
  USING (((user_id = ( SELECT auth.uid() AS uid)) OR is_admin()));

ALTER POLICY "Votos: votar una vez" ON public.comunicado_votos
  WITH CHECK (((user_id = ( SELECT auth.uid() AS uid)) AND puede_ver_comunicado(comunicado_id) AND (EXISTS ( SELECT 1
   FROM comunicados c
  WHERE ((c.id = comunicado_votos.comunicado_id) AND (c.encuesta_opciones IS NOT NULL) AND (comunicado_votos.opcion < array_length(c.encuesta_opciones, 1)) AND ((c.encuesta_cierra_at IS NULL) OR (c.encuesta_cierra_at > now())))))));

ALTER POLICY "Comunicados: leen los de su categoria o mencionados" ON public.comunicados
  USING ((is_admin() OR ((caduca_at > now()) AND (usuario_en_categorias(( SELECT auth.uid() AS uid), categoria, categorias_extra) OR (POSITION(((( SELECT auth.uid() AS uid))::text) IN (cuerpo)) > 0)))));

ALTER POLICY concurso_insert_propia ON public.concurso_inscripciones
  WITH CHECK (((user_id = ( SELECT auth.uid() AS uid)) AND (estado = 'pendiente'::text) AND (concurso = 'dj-madrid-2026'::text) AND (now() >= '2026-10-12 22:00:00+00'::timestamp with time zone) AND (now() < '2026-11-02 23:00:00+00'::timestamp with time zone) AND (EXISTS ( SELECT 1
   FROM profiles pr
  WHERE ((pr.user_id = ( SELECT auth.uid() AS uid)) AND (COALESCE(btrim(pr.photo_url), ''::text) <> ''::text) AND (COALESCE(btrim(pr.bio), ''::text) <> ''::text)))) AND (EXISTS ( SELECT 1
   FROM profiles pr
  WHERE ((pr.user_id = ( SELECT auth.uid() AS uid)) AND (pr.region = 'Madrid'::text))))));

ALTER POLICY concurso_select_propia ON public.concurso_inscripciones
  USING (((user_id = ( SELECT auth.uid() AS uid)) OR es_admin()));

ALTER POLICY "Reporter and admin can view reports" ON public.content_reports
  USING (((reporter_id = ( SELECT auth.uid() AS uid)) OR es_admin()));

ALTER POLICY "Users can report content" ON public.content_reports
  WITH CHECK ((reporter_id = ( SELECT auth.uid() AS uid)));

ALTER POLICY event_requests_authenticated_read ON public.event_requests
  USING (((COALESCE(((( SELECT auth.jwt() AS jwt) ->> 'is_anonymous'::text))::boolean, false) = false) AND (((status = 'open'::text) AND (expires_at > now())) OR (client_user_id = (( SELECT auth.uid() AS uid))::text) OR contratado_en_solicitud(id) OR es_admin())));

ALTER POLICY concurso_votos_en_plazo ON public.feed_likes
  WITH CHECK (((content_key !~~ 'concurso-dj-madrid-2026:%'::text) OR ((now() >= '2026-10-12 22:00:00+00'::timestamp with time zone) AND (now() < '2026-11-02 23:00:00+00'::timestamp with time zone) AND (content_key <> ('concurso-dj-madrid-2026:'::text || (( SELECT auth.uid() AS uid))::text)) AND concurso_sesion_publicada(content_key))));

ALTER POLICY "Admins leen feedback" ON public.feedback_web
  USING ((EXISTS ( SELECT 1
   FROM user_roles r
  WHERE ((r.user_id = ( SELECT auth.uid() AS uid)) AND (r.role = 'admin'::text)))));

ALTER POLICY "Cualquiera envía feedback" ON public.feedback_web
  WITH CHECK (((user_id IS NULL) OR (user_id = ( SELECT auth.uid() AS uid))));

ALTER POLICY "admin gestiona config filtro" ON public.image_contact_config
  USING (has_role(( SELECT auth.uid() AS uid), 'admin'::text))
  WITH CHECK (has_role(( SELECT auth.uid() AS uid), 'admin'::text));

ALTER POLICY "admin gestiona flags imagenes" ON public.image_contact_flags
  USING (has_role(( SELECT auth.uid() AS uid), 'admin'::text))
  WITH CHECK (has_role(( SELECT auth.uid() AS uid), 'admin'::text));

ALTER POLICY "Owner can read own private data" ON public.profile_private_data
  USING ((user_id = ( SELECT auth.uid() AS uid)));

ALTER POLICY "Owner can update own private data" ON public.profile_private_data
  USING ((user_id = ( SELECT auth.uid() AS uid)))
  WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)));

ALTER POLICY "Owner can upsert own private data" ON public.profile_private_data
  WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)));

ALTER POLICY "Admins delete promo codes" ON public.promo_codes
  USING (has_role(( SELECT auth.uid() AS uid), 'admin'::text));

ALTER POLICY "Admins insert promo codes" ON public.promo_codes
  WITH CHECK (has_role(( SELECT auth.uid() AS uid), 'admin'::text));

ALTER POLICY "Admins read all promo codes" ON public.promo_codes
  USING (has_role(( SELECT auth.uid() AS uid), 'admin'::text));

ALTER POLICY "Admins update promo codes" ON public.promo_codes
  USING (has_role(( SELECT auth.uid() AS uid), 'admin'::text))
  WITH CHECK (has_role(( SELECT auth.uid() AS uid), 'admin'::text));

ALTER POLICY "redes_fundadores: admin lee" ON public.redes_fundadores
  USING (has_role(( SELECT auth.uid() AS uid), 'admin'::text));

ALTER POLICY "redes_profesional: dueño cambia" ON public.redes_profesional
  USING ((user_id = ( SELECT auth.uid() AS uid)))
  WITH CHECK (((user_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM profiles p
  WHERE ((p.id = redes_profesional.profile_id) AND (p.user_id = ( SELECT auth.uid() AS uid)))))));

ALTER POLICY "redes_profesional: dueño crea" ON public.redes_profesional
  WITH CHECK (((user_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM profiles p
  WHERE ((p.id = redes_profesional.profile_id) AND (p.user_id = ( SELECT auth.uid() AS uid)))))));

ALTER POLICY "redes_profesional: dueño lee" ON public.redes_profesional
  USING (((user_id = ( SELECT auth.uid() AS uid)) OR has_role(( SELECT auth.uid() AS uid), 'admin'::text)));

ALTER POLICY "Admins delete reviews" ON public.reviews
  USING (has_role(( SELECT auth.uid() AS uid), 'admin'::text));

ALTER POLICY "Admins read all reviews" ON public.reviews
  USING (has_role(( SELECT auth.uid() AS uid), 'admin'::text));

ALTER POLICY "Admins update reviews" ON public.reviews
  USING (has_role(( SELECT auth.uid() AS uid), 'admin'::text))
  WITH CHECK (has_role(( SELECT auth.uid() AS uid), 'admin'::text));

ALTER POLICY reviews_insert_verified_booking ON public.reviews
  WITH CHECK (((EXISTS ( SELECT 1
   FROM flash_bookings fb
  WHERE ((fb.created_by = ( SELECT auth.uid() AS uid)) AND (fb.professional_user_id = reviews.reviewed_user_id) AND (fb.status = ANY (ARRAY['accepted'::text, 'confirmed'::text, 'completed'::text]))))) OR (EXISTS ( SELECT 1
   FROM (event_request_responses r
     JOIN event_requests er ON ((er.id = r.request_id)))
  WHERE ((er.client_user_id = (( SELECT auth.uid() AS uid))::text) AND (r.professional_user_id = reviews.reviewed_user_id) AND (r.hired_at IS NOT NULL))))));

ALTER POLICY reviews_insert_verified_booking_reverse ON public.reviews
  WITH CHECK (((EXISTS ( SELECT 1
   FROM flash_bookings fb
  WHERE ((fb.professional_user_id = ( SELECT auth.uid() AS uid)) AND (fb.created_by = reviews.reviewed_user_id) AND (fb.status = ANY (ARRAY['accepted'::text, 'confirmed'::text, 'completed'::text]))))) OR (EXISTS ( SELECT 1
   FROM (event_request_responses r
     JOIN event_requests er ON ((er.id = r.request_id)))
  WHERE ((r.professional_user_id = ( SELECT auth.uid() AS uid)) AND (er.client_user_id = (reviews.reviewed_user_id)::text) AND (r.hired_at IS NOT NULL))))));

ALTER POLICY reviews_select_own_pending ON public.reviews
  USING ((reviewer_id = ( SELECT auth.uid() AS uid)));

ALTER POLICY "suscripciones: admin lee todas" ON public.suscripciones
  USING (has_role(( SELECT auth.uid() AS uid), 'admin'::text));

ALTER POLICY "suscripciones: el dueño lee la suya" ON public.suscripciones
  USING ((( SELECT auth.uid() AS uid) = user_id));

ALTER POLICY "trayectoria: el dueño borra lo suyo" ON public.trayectoria_eventos
  USING ((user_id = ( SELECT auth.uid() AS uid)));

ALTER POLICY "trayectoria: el dueño crea lo suyo" ON public.trayectoria_eventos
  WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)));

ALTER POLICY "trayectoria: el dueño edita lo suyo" ON public.trayectoria_eventos
  USING ((user_id = ( SELECT auth.uid() AS uid)))
  WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)));

ALTER POLICY "trayectoria: el dueño ve lo suyo" ON public.trayectoria_eventos
  USING ((user_id = ( SELECT auth.uid() AS uid)));

ALTER POLICY "Users can read own votes" ON public.votes
  USING ((voter_id = ( SELECT auth.uid() AS uid)));

COMMIT;
