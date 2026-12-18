import { NextResponse } from "next/server";
import { query } from "@/database/db";
import { ensureProjectWorkspaceSchema } from "@/backend/support/support-requests";
import { invalidateStudentSessionCache } from "@/backend/cache/student-cache";
import { invalidateSubmissionsPage1Cache } from "@/backend/cache/submissions-cache";

export async function POST(req: Request) {
    try {
        await ensureProjectWorkspaceSchema();
        const body = await req.json();
        const { id, status, admin_reply } = body;

        if (!id || !status) {
            return NextResponse.json(
                { success: false, error: "Missing support request id or status" },
                { status: 400 }
            );
        }

        const normalized = status === "resolved" ? "resolved" : "pending";
        const replyText = typeof admin_reply === "string" ? admin_reply.trim() : "";

        const res = await query(
            `UPDATE student_support_requests
             SET status = $1,
                 admin_reply = CASE WHEN $2 <> '' THEN $2 ELSE admin_reply END,
                 resolved_at = CASE WHEN $1 = 'resolved' THEN NOW() ELSE NULL END
             WHERE id = $3
             RETURNING *`,
            [normalized, replyText, id]
        );

        if (res.rowCount === 0) {
            return NextResponse.json(
                { success: false, error: "Support request not found" },
                { status: 404 }
            );
        }

        invalidateStudentSessionCache();
        invalidateSubmissionsPage1Cache();

        return NextResponse.json({ success: true, data: res.rows[0] });
    } catch (err) {
        console.error("Error updating support request:", err);
        return NextResponse.json(
            { success: false, error: "Failed to update support request" },
            { status: 500 }
        );
    }
}

