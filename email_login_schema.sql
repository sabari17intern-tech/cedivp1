-- ==============================================================================
-- CED GRANT MANAGEMENT SYSTEM — EMAIL LOGIN & AUDIT LOG SCHEMA
-- ==============================================================================
-- Optional standalone table for logging email logins directly in Supabase.
-- Note: Email logins with timestamps are also automatically saved into
-- ivp_app_state.data.emailLogins and ivp_app_state.data.users.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.ivp_email_login_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  name text,
  role text DEFAULT 'applicant',
  application_id text,
  login_time timestamp with time zone DEFAULT now(),
  formatted_time text,
  method text DEFAULT 'email_otp',
  created_at timestamp with time zone DEFAULT now()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.ivp_email_login_logs ENABLE ROW LEVEL SECURITY;

-- Allow public/anon read and insert policies
DROP POLICY IF EXISTS "Allow anon read on ivp_email_login_logs" ON public.ivp_email_login_logs;
CREATE POLICY "Allow anon read on ivp_email_login_logs" 
ON public.ivp_email_login_logs FOR SELECT 
TO public 
USING (true);

DROP POLICY IF EXISTS "Allow anon insert on ivp_email_login_logs" ON public.ivp_email_login_logs;
CREATE POLICY "Allow anon insert on ivp_email_login_logs" 
ON public.ivp_email_login_logs FOR INSERT 
TO public 
WITH CHECK (true);

-- Index on email and login_time for fast queries
CREATE INDEX IF NOT EXISTS idx_ivp_email_login_email ON public.ivp_email_login_logs(email);
CREATE INDEX IF NOT EXISTS idx_ivp_email_login_time ON public.ivp_email_login_logs(login_time DESC);
