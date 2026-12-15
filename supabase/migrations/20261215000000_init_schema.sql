-- Project Immortal: Initial Public Schema & Storage Bucket
-- Migrated from InsForge PostgreSQL backup

CREATE TABLE IF NOT EXISTS public.employees (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    password text,
    role text DEFAULT 'employee'::text,
    active boolean DEFAULT true,
    profile_picture text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT employees_pkey PRIMARY KEY (id),
    CONSTRAINT employees_email_key UNIQUE (email)
);

CREATE TABLE IF NOT EXISTS public.project_documents (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    project_id uuid NOT NULL,
    document_type text NOT NULL,
    file_name text NOT NULL,
    file_url text NOT NULL,
    uploaded_at timestamp with time zone DEFAULT now(),
    CONSTRAINT project_documents_pkey PRIMARY KEY (id),
    CONSTRAINT project_documents_project_id_document_type_key UNIQUE (project_id, document_type)
);

CREATE TABLE IF NOT EXISTS public.project_files (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    project_id uuid NOT NULL,
    document_type text NOT NULL,
    file_name text NOT NULL,
    file_url text NOT NULL,
    uploaded_by text,
    uploaded_at timestamp with time zone DEFAULT now(),
    CONSTRAINT project_files_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS public.project_requests (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    phone text NOT NULL,
    project_title text NOT NULL,
    domain text NOT NULL,
    description text NOT NULL,
    status text DEFAULT 'pending'::text,
    student_password text,
    student_account_created boolean DEFAULT false,
    order_id text,
    meeting_date text,
    meeting_time text,
    meeting_link text,
    profile_picture text,
    student_profile_photo text,
    account_active boolean DEFAULT true,
    last_login timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    payment_status text,
    progress_stage text,
    CONSTRAINT project_requests_pkey PRIMARY KEY (id),
    CONSTRAINT project_requests_order_id_key UNIQUE (order_id)
);

CREATE TABLE IF NOT EXISTS public.project_submissions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    phone text NOT NULL,
    college text,
    domain text,
    description text NOT NULL,
    status text DEFAULT 'PENDING'::text,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT project_submissions_pkey PRIMARY KEY (id)
);

-- Create public storage bucket for project deliverables
INSERT INTO storage.buckets (id, name, public)
VALUES ('project_files', 'project_files', true)
ON CONFLICT (id) DO UPDATE SET public = true;

