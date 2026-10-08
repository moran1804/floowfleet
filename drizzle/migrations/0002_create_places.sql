CREATE TABLE public.places (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 40),
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  radius_m integer NOT NULL DEFAULT 200 CHECK (radius_m BETWEEN 25 AND 5000),
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.places TO authenticated;
GRANT ALL ON public.places TO service_role;
ALTER TABLE public.places ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read places" ON public.places FOR SELECT TO authenticated USING (true);
CREATE POLICY "Signed-in users add places" ON public.places FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Signed-in users edit places" ON public.places FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Signed-in users remove places" ON public.places FOR DELETE TO authenticated USING (true);