-- Track whether a student has replaced their auto-generated password
ALTER TABLE public.project_requests
ADD COLUMN IF NOT EXISTS password_changed boolean DEFAULT false;

