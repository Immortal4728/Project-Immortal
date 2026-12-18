import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { query } from "@/database/db";
import { ensureProjectWorkspaceSchema } from "@/backend/support/support-requests";
import { invalidateStudentSessionCache } from "@/backend/cache/student-cache";
import { invalidateSubmissionsPage1Cache } from "@/backend/cache/submissions-cache";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const startTime = Date.now();

    try {
        const { id } = await params;
        const cookieStore = await cookies();
        const sessionCookie = cookieStore.get("employee_session")?.value;

        if (!sessionCookie) {
            return NextResponse.json(
                { success: false, error: "Not authenticated" },
                { status: 401 }
            );
        }

        const projectId = id;
        await ensureProjectWorkspaceSchema();

        // ─── Fetch project + files in parallel ───
        const dbStart = Date.now();
        const [projectResult, filesResult] = await Promise.all([
            query(
                `SELECT id, name, email, project_title, domain, status, order_id,
                        github_username, github_repo_url, github_handover_status, created_at
                 FROM project_requests
                 WHERE id = $1 AND status = 'approved'`,
                [projectId]
            ),
            query(
                `SELECT id, project_id, document_type, file_name, file_url, uploaded_at
                 FROM project_files
                 WHERE project_id = $1
                 ORDER BY uploaded_at DESC`,
                [projectId]
            ).catch(() => ({ rows: [], rowCount: 0 }))
        ]);
        const dbTime = Date.now() - dbStart;

        if (projectResult.rowCount === 0) {
            return NextResponse.json(
                { success: false, error: "Project not found or not approved" },
                { status: 404 }
            );
        }

        const project = projectResult.rows[0];
        project.files = filesResult.rows;

        const totalTime = Date.now() - startTime;
        console.log(`[Employee Project/${projectId}] files=${filesResult.rows.length} dbMs=${dbTime} totalMs=${totalTime}`);

        return NextResponse.json(
            { success: true, data: project },
            { status: 200 }
        );

    } catch (err: any) {
        console.error("[Employee Project Detail] Error:", err);
        return NextResponse.json(
            { success: false, error: err.message || "Internal server error" },
            { status: 500 }
        );
    }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const cookieStore = await cookies();
        const sessionCookie = cookieStore.get("employee_session")?.value;

        if (!sessionCookie) {
            return NextResponse.json(
                { success: false, error: "Not authenticated" },
                { status: 401 }
            );
        }

        await ensureProjectWorkspaceSchema();
        const body = await req.json();
        const updates: string[] = [];
        const values: unknown[] = [];

        if (typeof body?.github_repo_url === "string") {
            values.push(body.github_repo_url.trim());
            updates.push(`github_repo_url = $${values.length}`);
        }

        if (typeof body?.github_handover_status === "string") {
            const allowed = ["pending", "sent", "accepted"];
            const normalized = body.github_handover_status.trim().toLowerCase();
            if (!allowed.includes(normalized)) {
                return NextResponse.json(
                    { success: false, error: "Invalid handover status" },
                    { status: 400 }
                );
            }
            values.push(normalized);
            updates.push(`github_handover_status = $${values.length}`);
        }

        if (updates.length === 0) {
            return NextResponse.json(
                { success: false, error: "No valid fields provided" },
                { status: 400 }
            );
        }

        values.push(id);
        const res = await query(
            `UPDATE project_requests
             SET ${updates.join(", ")}, updated_at = NOW()
             WHERE id = $${values.length} AND status = 'approved'
             RETURNING id, github_username, github_repo_url, github_handover_status`,
            values
        );

        if (res.rowCount === 0) {
            return NextResponse.json(
                { success: false, error: "Project not found" },
                { status: 404 }
            );
        }

        invalidateStudentSessionCache();
        invalidateSubmissionsPage1Cache();

        return NextResponse.json({ success: true, data: res.rows[0] });
    } catch (err: any) {
        console.error("[Employee Project Handover PATCH] Error:", err);
        return NextResponse.json(
            { success: false, error: err.message || "Failed to update handover status" },
            { status: 500 }
        );
    }
}
