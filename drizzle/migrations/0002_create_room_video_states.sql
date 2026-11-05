CREATE TABLE public.room_video_states (
  room_id text PRIMARY KEY,
  video_id text NOT NULL,
  title text NOT NULL,
  channel_title text,
  thumbnail_url text,
  is_playing boolean NOT NULL DEFAULT false,
  position_seconds double precision NOT NULL DEFAULT 0,
  synced_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid
);

GRANT SELECT ON public.room_video_states TO anon, authenticated;
GRANT INSERT, UPDATE ON public.room_video_states TO authenticated;
GRANT ALL ON public.room_video_states TO service_role;

ALTER TABLE public.room_video_states ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view shared room video"
  ON public.room_video_states
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Room managers can select a shared video"
  ON public.room_video_states
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_owner_or_admin() OR public.can_manage_seat_grants(auth.uid()));

CREATE POLICY "Room managers can update a shared video"
  ON public.room_video_states
  FOR UPDATE
  TO authenticated
  USING (public.is_owner_or_admin() OR public.can_manage_seat_grants(auth.uid()))
  WITH CHECK (public.is_owner_or_admin() OR public.can_manage_seat_grants(auth.uid()));