CREATE TABLE public.seat_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_id text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('room','user')),
  tier text NOT NULL CHECK (tier IN ('SVIP','Prime','Official')),
  active boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (target_id, kind)
);
GRANT SELECT ON public.seat_grants TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.seat_grants TO authenticated;
GRANT ALL ON public.seat_grants TO service_role;
ALTER TABLE public.seat_grants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read seat grants" ON public.seat_grants FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Owners manage seat grants" ON public.seat_grants FOR ALL TO authenticated
  USING (public.is_owner_like(auth.uid())) WITH CHECK (public.is_owner_like(auth.uid()));
CREATE TRIGGER seat_grants_updated_at BEFORE UPDATE ON public.seat_grants FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();