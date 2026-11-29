-- Resto de avisos de rendimiento del advisor de Supabase (29 nov 2026).
-- 1) multiple_permissive_policies: fusiona políticas permisivas de la misma
--    tabla/acción en una sola con OR. Postgres ya combina las permisivas con OR
--    (USING con USING y WITH CHECK con WITH CHECK, por separado), así que el
--    resultado es el mismo acceso, evaluado una vez. Las políticas FOR ALL se
--    parten en SELECT/INSERT/UPDATE/DELETE para poder fusionar solo el SELECT.
--    Si una FOR ALL no tenía WITH CHECK, Postgres usaba su USING: se copia igual.
-- 2) unindexed_foreign_keys: índices para las 16 claves foráneas sin índice.
-- 3) unused_index: borra 13 índices nunca usados. Se conservan los 6 que cubren
--    una clave foránea (borrarlos haría saltar el aviso 2).

BEGIN;

-- ============ 1. Políticas ============

-- comunicados SELECT: la pública pasa a ser solo de anon; la de authenticated absorbe "publico = true"
ALTER POLICY "Comunicados: publicos en la web" ON public.comunicados TO anon;
ALTER POLICY "Comunicados: leen los de su categoria o mencionados" ON public.comunicados
  USING (((publico = true) OR is_admin() OR ((caduca_at > now()) AND (usuario_en_categorias(( SELECT auth.uid() AS uid), categoria, categorias_extra) OR (POSITION(((( SELECT auth.uid() AS uid))::text) IN (cuerpo)) > 0)))));

-- contracts (roles public)
DROP POLICY "Users manage own contracts" ON public.contracts;
DROP POLICY "Admin can read all contracts" ON public.contracts;
CREATE POLICY "contracts: dueño o admin leen" ON public.contracts FOR SELECT TO public
  USING (((( SELECT auth.uid() AS uid) = user_id) OR es_admin()));
CREATE POLICY "contracts: dueño crea" ON public.contracts FOR INSERT TO public
  WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "contracts: dueño edita" ON public.contracts FOR UPDATE TO public
  USING ((( SELECT auth.uid() AS uid) = user_id))
  WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "contracts: dueño borra" ON public.contracts FOR DELETE TO public
  USING ((( SELECT auth.uid() AS uid) = user_id));

-- event_request_responses UPDATE (authenticated)
DROP POLICY "Owner updates responses" ON public.event_request_responses;
DROP POLICY "Preseleccionado responde" ON public.event_request_responses;
CREATE POLICY "responses: dueño de la oferta o profesional editan" ON public.event_request_responses FOR UPDATE TO authenticated
  USING (((EXISTS ( SELECT 1 FROM event_requests r WHERE ((r.id = event_request_responses.request_id) AND (r.client_user_id = (( SELECT auth.uid() AS uid))::text)))) OR (professional_user_id = ( SELECT auth.uid() AS uid))))
  WITH CHECK (((EXISTS ( SELECT 1 FROM event_requests r WHERE ((r.id = event_request_responses.request_id) AND (r.client_user_id = (( SELECT auth.uid() AS uid))::text)))) OR (professional_user_id = ( SELECT auth.uid() AS uid))));

-- event_request_slots (authenticated)
DROP POLICY "Owner gestiona slots" ON public.event_request_slots;
DROP POLICY "Slots públicos de ofertas abiertas" ON public.event_request_slots;
CREATE POLICY "slots: leer" ON public.event_request_slots FOR SELECT TO authenticated
  USING (((EXISTS ( SELECT 1 FROM event_requests r WHERE ((r.id = event_request_slots.request_id) AND (r.client_user_id = (( SELECT auth.uid() AS uid))::text)))) OR (EXISTS ( SELECT 1 FROM event_requests r WHERE ((r.id = event_request_slots.request_id) AND ((r.status = 'open'::text) OR (r.client_user_id = (( SELECT auth.uid() AS uid))::text) OR es_admin()))))));
CREATE POLICY "slots: dueño crea" ON public.event_request_slots FOR INSERT TO authenticated
  WITH CHECK ((EXISTS ( SELECT 1 FROM event_requests r WHERE ((r.id = event_request_slots.request_id) AND (r.client_user_id = (( SELECT auth.uid() AS uid))::text)))));
CREATE POLICY "slots: dueño edita" ON public.event_request_slots FOR UPDATE TO authenticated
  USING ((EXISTS ( SELECT 1 FROM event_requests r WHERE ((r.id = event_request_slots.request_id) AND (r.client_user_id = (( SELECT auth.uid() AS uid))::text)))))
  WITH CHECK ((EXISTS ( SELECT 1 FROM event_requests r WHERE ((r.id = event_request_slots.request_id) AND (r.client_user_id = (( SELECT auth.uid() AS uid))::text)))));
CREATE POLICY "slots: dueño borra" ON public.event_request_slots FOR DELETE TO authenticated
  USING ((EXISTS ( SELECT 1 FROM event_requests r WHERE ((r.id = event_request_slots.request_id) AND (r.client_user_id = (( SELECT auth.uid() AS uid))::text)))));

-- event_requests UPDATE: er_update es un caso particular de "Owner updates own request" (A OR (A AND x) = A)
DROP POLICY er_update ON public.event_requests;

-- fan_club_sessions (roles public; "Owner manage" sin WITH CHECK => usa su USING)
DROP POLICY "Owner manage" ON public.fan_club_sessions;
DROP POLICY "Public read" ON public.fan_club_sessions;
CREATE POLICY "fan_club_sessions: lectura publica" ON public.fan_club_sessions FOR SELECT TO public
  USING (true);
CREATE POLICY "fan_club_sessions: dueño crea" ON public.fan_club_sessions FOR INSERT TO public
  WITH CHECK ((profile_id IN ( SELECT profiles.id FROM profiles WHERE (profiles.user_id = ( SELECT auth.uid() AS uid)))));
CREATE POLICY "fan_club_sessions: dueño edita" ON public.fan_club_sessions FOR UPDATE TO public
  USING ((profile_id IN ( SELECT profiles.id FROM profiles WHERE (profiles.user_id = ( SELECT auth.uid() AS uid)))))
  WITH CHECK ((profile_id IN ( SELECT profiles.id FROM profiles WHERE (profiles.user_id = ( SELECT auth.uid() AS uid)))));
CREATE POLICY "fan_club_sessions: dueño borra" ON public.fan_club_sessions FOR DELETE TO public
  USING ((profile_id IN ( SELECT profiles.id FROM profiles WHERE (profiles.user_id = ( SELECT auth.uid() AS uid)))));

-- fan_subscriptions ("Fans manage" public ALL + "Professionals read" authenticated SELECT).
-- El SELECT fusionado va a public: para anon auth.uid() es NULL y la parte del profesional da falso, igual que antes.
DROP POLICY "Fans manage own subscriptions" ON public.fan_subscriptions;
DROP POLICY "Professionals read own subscribers" ON public.fan_subscriptions;
CREATE POLICY "fan_subscriptions: fan o profesional leen" ON public.fan_subscriptions FOR SELECT TO public
  USING (((( SELECT auth.uid() AS uid) = fan_user_id) OR (EXISTS ( SELECT 1 FROM profiles WHERE ((profiles.id = fan_subscriptions.professional_profile_id) AND (profiles.user_id = ( SELECT auth.uid() AS uid)))))));
CREATE POLICY "fan_subscriptions: fan crea" ON public.fan_subscriptions FOR INSERT TO public
  WITH CHECK ((( SELECT auth.uid() AS uid) = fan_user_id));
CREATE POLICY "fan_subscriptions: fan edita" ON public.fan_subscriptions FOR UPDATE TO public
  USING ((( SELECT auth.uid() AS uid) = fan_user_id))
  WITH CHECK ((( SELECT auth.uid() AS uid) = fan_user_id));
CREATE POLICY "fan_subscriptions: fan borra" ON public.fan_subscriptions FOR DELETE TO public
  USING ((( SELECT auth.uid() AS uid) = fan_user_id));

-- flash_bookings UPDATE (authenticated): 3 políticas -> 1, mismo OR de USING y de WITH CHECK
DROP POLICY "Employer can cancel own pending flash bookings" ON public.flash_bookings;
DROP POLICY "Professional can anonymize own booking on account deletion" ON public.flash_bookings;
DROP POLICY "Professional can update own flash bookings" ON public.flash_bookings;
CREATE POLICY "flash_bookings: editar (cancelar, profesional, anonimizar)" ON public.flash_bookings FOR UPDATE TO authenticated
  USING ((((created_by = ( SELECT auth.uid() AS uid)) AND (status = 'pending'::text)) OR (professional_user_id = ( SELECT auth.uid() AS uid))))
  WITH CHECK ((((created_by = ( SELECT auth.uid() AS uid)) AND (status = 'cancelled'::text)) OR ((professional_user_id IS NULL) AND (professional_name = 'Profesional eliminado'::text)) OR (professional_user_id = ( SELECT auth.uid() AS uid))));

-- live_sessions (roles public; "Users can manage" sin WITH CHECK => usa su USING)
DROP POLICY "Users can manage own viewer session" ON public.live_sessions;
DROP POLICY "Anyone can read live sessions" ON public.live_sessions;
CREATE POLICY "live_sessions: lectura publica" ON public.live_sessions FOR SELECT TO public
  USING (true);
CREATE POLICY "live_sessions: espectador crea" ON public.live_sessions FOR INSERT TO public
  WITH CHECK ((( SELECT auth.uid() AS uid) = viewer_id));
CREATE POLICY "live_sessions: espectador edita" ON public.live_sessions FOR UPDATE TO public
  USING ((( SELECT auth.uid() AS uid) = viewer_id))
  WITH CHECK ((( SELECT auth.uid() AS uid) = viewer_id));
CREATE POLICY "live_sessions: espectador borra" ON public.live_sessions FOR DELETE TO public
  USING ((( SELECT auth.uid() AS uid) = viewer_id));

-- messages UPDATE ("Receiver" public sin WITH CHECK => usa su USING; "Sender" authenticated).
-- Fusionada a public: para anon ambas partes dan falso, igual que antes.
DROP POLICY "Receiver can mark as read" ON public.messages;
DROP POLICY "Sender can soft-delete own message" ON public.messages;
CREATE POLICY "messages: participante marca leido o remitente borra" ON public.messages FOR UPDATE TO public
  USING (((EXISTS ( SELECT 1 FROM conversations c WHERE ((c.id = messages.conversation_id) AND ((c.participant_a = ( SELECT auth.uid() AS uid)) OR (c.participant_b = ( SELECT auth.uid() AS uid)))))) OR (sender_id = ( SELECT auth.uid() AS uid))))
  WITH CHECK (((EXISTS ( SELECT 1 FROM conversations c WHERE ((c.id = messages.conversation_id) AND ((c.participant_a = ( SELECT auth.uid() AS uid)) OR (c.participant_b = ( SELECT auth.uid() AS uid)))))) OR (sender_id = ( SELECT auth.uid() AS uid))));

-- promo_codes SELECT (authenticated)
DROP POLICY "Admins read all promo codes" ON public.promo_codes;
DROP POLICY "Authenticated users can read active promo codes" ON public.promo_codes;
CREATE POLICY "promo_codes: activos o admin" ON public.promo_codes FOR SELECT TO authenticated
  USING (((is_active = true) OR has_role(( SELECT auth.uid() AS uid), 'admin'::text)));

-- retention_discounts (authenticated; "Admins manage" sin WITH CHECK => usa su USING)
DROP POLICY "Admins manage discounts" ON public.retention_discounts;
DROP POLICY "Users read own discounts" ON public.retention_discounts;
CREATE POLICY "retention_discounts: dueño o admin leen" ON public.retention_discounts FOR SELECT TO authenticated
  USING (((( SELECT auth.uid() AS uid) = user_id) OR (EXISTS ( SELECT 1 FROM user_roles WHERE ((user_roles.user_id = ( SELECT auth.uid() AS uid)) AND (user_roles.role = 'admin'::text))))));
CREATE POLICY "retention_discounts: admin crea" ON public.retention_discounts FOR INSERT TO authenticated
  WITH CHECK ((EXISTS ( SELECT 1 FROM user_roles WHERE ((user_roles.user_id = ( SELECT auth.uid() AS uid)) AND (user_roles.role = 'admin'::text)))));
CREATE POLICY "retention_discounts: admin edita" ON public.retention_discounts FOR UPDATE TO authenticated
  USING ((EXISTS ( SELECT 1 FROM user_roles WHERE ((user_roles.user_id = ( SELECT auth.uid() AS uid)) AND (user_roles.role = 'admin'::text)))))
  WITH CHECK ((EXISTS ( SELECT 1 FROM user_roles WHERE ((user_roles.user_id = ( SELECT auth.uid() AS uid)) AND (user_roles.role = 'admin'::text)))));
CREATE POLICY "retention_discounts: admin borra" ON public.retention_discounts FOR DELETE TO authenticated
  USING ((EXISTS ( SELECT 1 FROM user_roles WHERE ((user_roles.user_id = ( SELECT auth.uid() AS uid)) AND (user_roles.role = 'admin'::text)))));

-- reviews INSERT (public): las dos verificadas -> 1
DROP POLICY reviews_insert_verified_booking ON public.reviews;
DROP POLICY reviews_insert_verified_booking_reverse ON public.reviews;
CREATE POLICY reviews_insert_verified ON public.reviews FOR INSERT TO public
  WITH CHECK (((EXISTS ( SELECT 1 FROM flash_bookings fb WHERE ((fb.created_by = ( SELECT auth.uid() AS uid)) AND (fb.professional_user_id = reviews.reviewed_user_id) AND (fb.status = ANY (ARRAY['accepted'::text, 'confirmed'::text, 'completed'::text]))))) OR (EXISTS ( SELECT 1 FROM (event_request_responses r JOIN event_requests er ON ((er.id = r.request_id))) WHERE ((er.client_user_id = (( SELECT auth.uid() AS uid))::text) AND (r.professional_user_id = reviews.reviewed_user_id) AND (r.hired_at IS NOT NULL)))) OR (EXISTS ( SELECT 1 FROM flash_bookings fb WHERE ((fb.professional_user_id = ( SELECT auth.uid() AS uid)) AND (fb.created_by = reviews.reviewed_user_id) AND (fb.status = ANY (ARRAY['accepted'::text, 'confirmed'::text, 'completed'::text]))))) OR (EXISTS ( SELECT 1 FROM (event_request_responses r JOIN event_requests er ON ((er.id = r.request_id))) WHERE ((r.professional_user_id = ( SELECT auth.uid() AS uid)) AND (er.client_user_id = (reviews.reviewed_user_id)::text) AND (r.hired_at IS NOT NULL))))));

-- reviews SELECT: aprobadas + propias + admin en una (public). has_role(NULL,'admin') da falso para anon.
DROP POLICY "Admins read all reviews" ON public.reviews;
DROP POLICY reviews_read_approved ON public.reviews;
DROP POLICY reviews_select_own_pending ON public.reviews;
CREATE POLICY reviews_select ON public.reviews FOR SELECT TO public
  USING (((approved = true) OR (reviewer_id = ( SELECT auth.uid() AS uid)) OR has_role(( SELECT auth.uid() AS uid), 'admin'::text)));

-- suscripciones SELECT (authenticated)
DROP POLICY "suscripciones: admin lee todas" ON public.suscripciones;
DROP POLICY "suscripciones: el dueño lee la suya" ON public.suscripciones;
CREATE POLICY "suscripciones: dueño o admin leen" ON public.suscripciones FOR SELECT TO authenticated
  USING (((( SELECT auth.uid() AS uid) = user_id) OR has_role(( SELECT auth.uid() AS uid), 'admin'::text)));

-- user_roles (authenticated)
DROP POLICY "Solo administradores gestionan roles" ON public.user_roles;
DROP POLICY "Users can read own roles" ON public.user_roles;
CREATE POLICY "user_roles: propios o admin leen" ON public.user_roles FOR SELECT TO authenticated
  USING (((( SELECT auth.uid() AS uid) = user_id) OR is_admin()));
CREATE POLICY "user_roles: solo admin crea" ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (is_admin());
CREATE POLICY "user_roles: solo admin edita" ON public.user_roles FOR UPDATE TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());
CREATE POLICY "user_roles: solo admin borra" ON public.user_roles FOR DELETE TO authenticated
  USING (is_admin());

-- viaje_extranjero (authenticated)
DROP POLICY "Users manage their own viaje_extranjero" ON public.viaje_extranjero;
DROP POLICY "Admins read viaje_extranjero" ON public.viaje_extranjero;
CREATE POLICY "viaje_extranjero: dueño o admin leen" ON public.viaje_extranjero FOR SELECT TO authenticated
  USING (((( SELECT auth.uid() AS uid) = user_id) OR has_role(( SELECT auth.uid() AS uid), 'admin'::text)));
CREATE POLICY "viaje_extranjero: dueño crea" ON public.viaje_extranjero FOR INSERT TO authenticated
  WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "viaje_extranjero: dueño edita" ON public.viaje_extranjero FOR UPDATE TO authenticated
  USING ((( SELECT auth.uid() AS uid) = user_id))
  WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "viaje_extranjero: dueño borra" ON public.viaje_extranjero FOR DELETE TO authenticated
  USING ((( SELECT auth.uid() AS uid) = user_id));

-- ============ 2. Índices para claves foráneas ============
CREATE INDEX IF NOT EXISTS acuerdo_respuestas_evento_id_idx ON public.acuerdo_respuestas (evento_id);
CREATE INDEX IF NOT EXISTS acuerdo_respuestas_user_id_idx ON public.acuerdo_respuestas (user_id);
CREATE INDEX IF NOT EXISTS admin_actividad_ocultada_ocultada_por_idx ON public.admin_actividad_ocultada (ocultada_por);
CREATE INDEX IF NOT EXISTS comunicado_comentario_likes_user_id_idx ON public.comunicado_comentario_likes (user_id);
CREATE INDEX IF NOT EXISTS comunicado_comentarios_user_id_idx ON public.comunicado_comentarios (user_id);
CREATE INDEX IF NOT EXISTS comunicado_lecturas_user_id_idx ON public.comunicado_lecturas (user_id);
CREATE INDEX IF NOT EXISTS comunicado_likes_user_id_idx ON public.comunicado_likes (user_id);
CREATE INDEX IF NOT EXISTS comunicado_votos_user_id_idx ON public.comunicado_votos (user_id);
CREATE INDEX IF NOT EXISTS comunicados_created_by_idx ON public.comunicados (created_by);
CREATE INDEX IF NOT EXISTS concurso_inscripciones_user_id_idx ON public.concurso_inscripciones (user_id);
CREATE INDEX IF NOT EXISTS content_reports_reported_user_id_idx ON public.content_reports (reported_user_id);
CREATE INDEX IF NOT EXISTS profiles_emergente_verified_by_idx ON public.profiles (emergente_verified_by);
CREATE INDEX IF NOT EXISTS set_escuchas_oyente_id_idx ON public.set_escuchas (oyente_id);
CREATE INDEX IF NOT EXISTS set_ondas_user_id_idx ON public.set_ondas (user_id);
CREATE INDEX IF NOT EXISTS set_silenciados_autor_id_idx ON public.set_silenciados (autor_id);
CREATE INDEX IF NOT EXISTS trayectoria_confirmaciones_evento_id_idx ON public.trayectoria_confirmaciones (evento_id);

-- ============ 3. Índices sin uso (no cubren ninguna clave foránea) ============
DROP INDEX IF EXISTS public.idx_profiles_is_public;
DROP INDEX IF EXISTS public.dance_socials_city_idx;
DROP INDEX IF EXISTS public.analytics_sesion_region_created_idx;
DROP INDEX IF EXISTS public.image_contact_flags_estado_idx;
DROP INDEX IF EXISTS public.idx_profiles_city_ref;
DROP INDEX IF EXISTS public.idx_reviews_approved_created_at;
DROP INDEX IF EXISTS public.idx_content_reports_status;
DROP INDEX IF EXISTS public.idx_mcp_query_log_created_at;
DROP INDEX IF EXISTS public.idx_mcp_query_log_role_city;
DROP INDEX IF EXISTS public.idx_flash_bookings_autorregistro;
DROP INDEX IF EXISTS public.comunicados_tipo_idx;
DROP INDEX IF EXISTS public.comunicados_vigentes_idx;
DROP INDEX IF EXISTS public.trayectoria_confirmaciones_email_idx;

COMMIT;
