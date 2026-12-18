import { NextResponse } from "next/server";
import { query } from "@/database/db";
import {
    ensureProjectWorkspaceSchema,
    getSupportRequestsForProject,
} from "@/backend/support/support-requests";
import { invalidateSubmissionsPage1Cache } from "@/backend/cache/submissions-cache";
import { invalidateStudentSessionCache } from "@/backend/cache/student-cache";

export async function GET(
    _req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await ensureProjectWorkspaceSchema();

        const res = await query(
            `SELECT * FROM project_requests WHERE id = $1 LIMIT 1`,
            [id]
        );

        if (res.rowCount === 0) {
            return NextResponse.json(
                { success: false, error: "Submission not found" },
                { status: 404 }
            );
        }

        const supportRequests = await getSupportRequestsForProject(id);
        return NextResponse.json({
            success: true,
            data: res.rows[0],
            supportRequests,
        });
    } catch (err) {
        console.error("Error fetching submission detail:", err);
        return NextResponse.json(
            { success: false, error: "Failed to load submission" },
            { status: 500 }
        );
    }
}

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await ensureProjectWorkspaceSchema();

        const body = await req.json();
        const updates: string[] = [];
        const values: unknown[] = [];

        if (typeof body?.payment_status === "string") {
            const allowed = ["Pending", "Partial", "Paid"];
            const matched = allowed.find(
                (v) => v.toLowerCase() === body.payment_status.trim().toLowerCase()
            );
            if (!matched) {
                return NextResponse.json(
                    { success: false, error: "Payment status must be Pending, Partial, or Paid" },
                    { status: 400 }
                );
            }
            values.push(matched);
            updates.push(`payment_status = $${values.length}`);
        }

        if (typeof body?.tech_stack === "string") {
            values.push(body.tech_stack.trim());
            updates.push(`tech_stack = $${values.length}`);
        }

        if (typeof body?.setup_instructions === "string") {
            values.push(body.setup_instructions.trim());
            updates.push(`setup_instructions = $${values.length}`);
        }

        if (typeof body?.demo_url === "string") {
            values.push(body.demo_url.trim());
            updates.push(`demo_url = $${values.length}`);
        }

        if (updates.length === 0) {
            return NextResponse.json(
                { success: false, error: "No valid fields to update" },
                { status: 400 }
            );
        }

        values.push(id);
        const res = await query(
            `UPDATE project_requests
             SET ${updates.join(", ")}, updated_at = NOW()
             WHERE id = $${values.length}
             RETURNING *`,
            values
        );

        if (res.rowCount === 0) {
            return NextResponse.json(
                { success: false, error: "Submission not found" },
                { status: 404 }
            );
        }

        invalidateSubmissionsPage1Cache();
        invalidateStudentSessionCache();

        return NextResponse.json({ success: true, data: res.rows[0] });
    } catch (err) {
        console.error("Error updating submission details:", err);
        return NextResponse.json(
            { success: false, error: "Failed to save changes" },
            { status: 500 }
        );
    }
}

export async function DELETE(
    _req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await ensureProjectWorkspaceSchema();

        await query("DELETE FROM project_files WHERE project_id = $1", [id]);
        await query("DELETE FROM student_support_requests WHERE project_id = $1", [id]);
        const res = await query(
            "DELETE FROM project_requests WHERE id = $1 RETURNING id",
            [id]
        );

        if (res.rowCount === 0) {
            return NextResponse.json(
                { success: false, error: "Submission not found" },
                { status: 404 }
            );
        }

        invalidateSubmissionsPage1Cache();
        invalidateStudentSessionCache();

        return NextResponse.json({ success: true });
    } catch (err) {
        console.error("Error deleting submission:", err);
        return NextResponse.json(
            { success: false, error: "Failed to delete submission" },
            { status: 500 }
        );
    }
}

