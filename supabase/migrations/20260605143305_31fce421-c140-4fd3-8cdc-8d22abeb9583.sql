
-- Helper: owner-tier check
CREATE OR REPLACE FUNCTION public.is_owner_like(_uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _uid AND role IN ('owner','super_admin')
  )
$$;

-- 1. Hidden identities (alias / hide_id for officials)
CREATE TABLE public.hidden_identities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  hide_id text NOT NULL UNIQUE,
  alias_name text,
  alias_avatar_url text,
  is_active boolean NOT NULL DEFAULT true,
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.hidden_identities TO authenticated;
GRANT ALL ON public.hidden_identities TO service_role;
ALTER TABLE public.hidden_identities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner manage hidden ids" ON public.hidden_identities
  FOR ALL TO authenticated
  USING (public.is_owner_like(auth.uid()))
  WITH CHECK (public.is_owner_like(auth.uid()));
CREATE POLICY "user read own hide" ON public.hidden_identities
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_owner_like(auth.uid()));
CREATE TRIGGER hidden_identities_updated BEFORE UPDATE ON public.hidden_identities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Device bans
CREATE TABLE public.device_bans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_fingerprint text,
  ip_address text,
  reason text,
  ban_type text NOT NULL DEFAULT 'permanent',
  expires_at timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  banned_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (device_fingerprint IS NOT NULL OR ip_address IS NOT NULL)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.device_bans TO authenticated;
GRANT ALL ON public.device_bans TO service_role;
ALTER TABLE public.device_bans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "security manage device bans" ON public.device_bans
  FOR ALL TO authenticated
  USING (public.is_owner_like(auth.uid()) OR public.has_role(auth.uid(),'security_team'))
  WITH CHECK (public.is_owner_like(auth.uid()) OR public.has_role(auth.uid(),'security_team'));

-- 3. Impersonation sessions (silent login as another user)
CREATE TABLE public.impersonation_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL,
  target_user_id uuid NOT NULL,
  reason text,
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  is_active boolean NOT NULL DEFAULT true
);
GRANT SELECT, INSERT, UPDATE ON public.impersonation_sessions TO authenticated;
GRANT ALL ON public.impersonation_sessions TO service_role;
ALTER TABLE public.impersonation_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner manage impersonation" ON public.impersonation_sessions
  FOR ALL TO authenticated
  USING (public.is_owner_like(auth.uid()))
  WITH CHECK (public.is_owner_like(auth.uid()) AND actor_id = auth.uid());

-- 4. Stealth mode + invisible visit tracking
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS stealth_mode boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_official boolean NOT NULL DEFAULT false;

CREATE TABLE public.invisible_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL,
  room_id uuid,
  target_user_id uuid,
  entered_at timestamptz NOT NULL DEFAULT now(),
  left_at timestamptz,
  notes text
);
GRANT SELECT, INSERT, UPDATE ON public.invisible_visits TO authenticated;
GRANT ALL ON public.invisible_visits TO service_role;
ALTER TABLE public.invisible_visits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner manage invisible" ON public.invisible_visits
  FOR ALL TO authenticated
  USING (public.is_owner_like(auth.uid()))
  WITH CHECK (public.is_owner_like(auth.uid()) AND actor_id = auth.uid());

-- 5. Feature flags (owner toggles platform-wide switches)
CREATE TABLE public.feature_flags (
  key text PRIMARY KEY,
  enabled boolean NOT NULL DEFAULT false,
  description text,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.feature_flags TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.feature_flags TO authenticated;
GRANT ALL ON public.feature_flags TO service_role;
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone read flags" ON public.feature_flags FOR SELECT TO authenticated USING (true);
CREATE POLICY "owner manage flags" ON public.feature_flags
  FOR ALL TO authenticated
  USING (public.is_owner_like(auth.uid()))
  WITH CHECK (public.is_owner_like(auth.uid()));

INSERT INTO public.feature_flags(key, enabled, description) VALUES
  ('signups_open', true, 'Allow new user signups'),
  ('gifting_enabled', true, 'Enable gift sending'),
  ('coin_purchase_enabled', true, 'Enable coin purchases'),
  ('maintenance_mode', false, 'Show maintenance screen to all users')
ON CONFLICT (key) DO NOTHING;
