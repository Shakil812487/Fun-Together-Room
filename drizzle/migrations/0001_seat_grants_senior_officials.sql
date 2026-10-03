CREATE OR REPLACE FUNCTION public.can_manage_seat_grants(_uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _uid
    AND role IN ('owner','super_admin','owner_assistant','global_team','country_manager'))
$$;
DROP POLICY IF EXISTS "Owners manage seat grants" ON public.seat_grants;
CREATE POLICY "Owners and senior officials manage seat grants" ON public.seat_grants
FOR ALL TO authenticated
USING (public.can_manage_seat_grants(auth.uid()))
WITH CHECK (public.can_manage_seat_grants(auth.uid()));