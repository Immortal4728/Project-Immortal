import { query } from "@/database/db";

let schemaReady = false;

/** Ensures student support table and project guide columns exist safely. */
export async function ensureProjectWorkspaceSchema(): Promise<void> {
    if (schemaReady) return;
    await query(`
        ALTER TABLE project_requests
        ADD COLUMN IF NOT EXISTS tech_stack TEXT NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS setup_instructions TEXT NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS demo_url TEXT NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS github_username TEXT NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS github_repo_url TEXT NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS github_handover_status TEXT NOT NULL DEFAULT 'pending',
        ADD COLUMN IF NOT EXISTS total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS paid_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS receipt_number TEXT NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ
    `);
    await query(`
        CREATE TABLE IF NOT EXISTS student_support_requests (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            project_id TEXT NOT NULL DEFAULT '',
            email TEXT NOT NULL,
            order_id TEXT NOT NULL DEFAULT '',
            topic TEXT NOT NULL,
            message TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            admin_reply TEXT NOT NULL DEFAULT '',
            created_at TIMESTAMPTZ DEFAULT NOW(),
            resolved_at TIMESTAMPTZ
        )
    `);
    schemaReady = true;
}

export interface StudentSupportItem {
    id: string;
    project_id: string;
    email: string;
    order_id: string;
    topic: string;
    message: string;
    status: string;
    admin_reply: string;
    created_at: string;
    resolved_at: string | null;
}

export async function createSupportRequest(input: {
    projectId: string;
    email: string;
    orderId: string;
    topic: string;
    message: string;
}): Promise<StudentSupportItem> {
    await ensureProjectWorkspaceSchema();
    const res = await query(
        `INSERT INTO student_support_requests (project_id, email, order_id, topic, message, status)
         VALUES ($1, $2, $3, $4, $5, 'pending')
         RETURNING id, project_id, email, order_id, topic, message, status, admin_reply, created_at, resolved_at`,
        [input.projectId, input.email.toLowerCase(), input.orderId, input.topic, input.message]
    );
    return res.rows[0];
}

export async function getSupportRequestsForStudent(email: string): Promise<StudentSupportItem[]> {
    await ensureProjectWorkspaceSchema();
    const res = await query(
        `SELECT id, project_id, email, order_id, topic, message, status, admin_reply, created_at, resolved_at
         FROM student_support_requests
         WHERE LOWER(email) = $1
         ORDER BY created_at DESC
         LIMIT 25`,
        [email.toLowerCase()]
    );
    return res.rows;
}

export async function getSupportRequestsForProject(projectId: string): Promise<StudentSupportItem[]> {
    await ensureProjectWorkspaceSchema();
    const res = await query(
        `SELECT id, project_id, email, order_id, topic, message, status, admin_reply, created_at, resolved_at
         FROM student_support_requests
         WHERE project_id = $1
         ORDER BY created_at DESC
         LIMIT 25`,
        [projectId]
    );
    return res.rows;
}

export interface OpenSupportDashboardItem extends StudentSupportItem {
    student_name: string;
    project_title: string;
    student_phone: string;
}

export async function getOpenSupportRequestsForAdmin(): Promise<OpenSupportDashboardItem[]> {
    await ensureProjectWorkspaceSchema();
    const res = await query(
        `SELECT s.id, s.project_id, s.email, s.order_id, s.topic, s.message, s.status, s.admin_reply, s.created_at, s.resolved_at,
                COALESCE(pr.name, s.email) AS student_name,
                COALESCE(pr.project_title, 'Student Project') AS project_title,
                COALESCE(pr.phone, '') AS student_phone
         FROM student_support_requests s
         LEFT JOIN project_requests pr ON pr.id::text = s.project_id
         WHERE s.status = 'pending'
         ORDER BY s.created_at DESC
         LIMIT 25`
    );
    return res.rows;
}

