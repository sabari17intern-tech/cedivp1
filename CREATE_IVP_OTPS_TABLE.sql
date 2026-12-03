-- ==============================================================
-- CED GRANT MANAGEMENT — SUPABASE OTP VERIFICATION TABLE
-- Run this in Supabase SQL Editor to enable database-backed OTPs!
-- ==============================================================

CREATE TABLE IF NOT EXISTS public.ivp_otps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  otp_code text NOT NULL,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '15 minutes'),
  verified boolean DEFAULT false
);

ALTER TABLE public.ivp_otps ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow anon all on ivp_otps" ON public.ivp_otps;
CREATE POLICY "Allow anon all on ivp_otps" ON public.ivp_otps FOR ALL TO public USING (true) WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_ivp_otps_email ON public.ivp_otps (email);
CREATE INDEX IF NOT EXISTS idx_ivp_otps_created ON public.ivp_otps (created_at DESC);
