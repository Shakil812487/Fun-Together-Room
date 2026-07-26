CREATE TABLE public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tag text,
  avatar_url text,
  badge_color text not null default 'crimson',
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
GRANT SELECT ON public.families TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.families TO authenticated;
GRANT ALL ON public.families TO service_role;
ALTER TABLE public.families ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Families are viewable by everyone" ON public.families FOR SELECT USING (true);
CREATE POLICY "Users can create families" ON public.families FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owner can update family" ON public.families FOR UPDATE TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owner can delete family" ON public.families FOR DELETE TO authenticated USING (auth.uid() = owner_id);

CREATE TABLE public.family_members (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member',
  joined_at timestamptz not null default now(),
  unique (user_id)
);
GRANT SELECT ON public.family_members TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.family_members TO authenticated;
GRANT ALL ON public.family_members TO service_role;
ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Family members are viewable by everyone" ON public.family_members FOR SELECT USING (true);
CREATE POLICY "Users can join a family" ON public.family_members FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can leave their family" ON public.family_members FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can update own membership" ON public.family_members FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.create_family(_name text, _tag text, _avatar_url text, _badge_color text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE _id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  INSERT INTO public.families (name, tag, avatar_url, badge_color, owner_id)
  VALUES (_name, _tag, _avatar_url, coalesce(_badge_color,'crimson'), auth.uid())
  RETURNING id INTO _id;
  INSERT INTO public.family_members (family_id, user_id, role)
  VALUES (_id, auth.uid(), 'owner')
  ON CONFLICT (user_id) DO UPDATE SET family_id = excluded.family_id, role = 'owner';
  RETURN _id;
END;
$$;