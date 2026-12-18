import { query } from "@/database/db";

let schemaReady = false;

/** Ensures student support table and project guide columns exist safely. */
export async function ensureProjectWorkspaceSchema(): Promise<void> {
    if (schemaReady) return;
    await query(`
        ALTER TABLE project_requests
        ADD COLUMN IF NOT EXISTS tech_stack TEXT NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS setup_instructions TEXT NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS demo_url TEXT NOT NULL DEFAULT ''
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

