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
        const existingRes = await query(
            `SELECT id, order_id, payment_status,
                    COALESCE(total_amount, 0)::float8 AS total_amount,
                    COALESCE(paid_amount, 0)::float8 AS paid_amount,
                    receipt_number, paid_at
             FROM project_requests
             WHERE id = $1
             LIMIT 1`,
            [id]
        );

        if (existingRes.rowCount === 0) {
            return NextResponse.json(
                { success: false, error: "Submission not found" },
                { status: 404 }
            );
        }

        const current = existingRes.rows[0];
        const updates: string[] = [];
        const values: unknown[] = [];

        const existingTotal = Number(current.total_amount || 0);
        const hasTotal = body?.total_amount !== undefined;
        const hasPaid = body?.paid_amount !== undefined;
        const hasAddPaid = body?.add_paid_amount !== undefined;
        const hasStatus = typeof body?.payment_status === "string";

        if (hasTotal && existingTotal > 0) {
            const requestedTotal = Math.max(0, Math.round((Number(body.total_amount) || 0) * 100) / 100);
            if (requestedTotal !== existingTotal) {
                return NextResponse.json(
                    { success: false, error: "Agreed total price is locked once set." },
                    { status: 400 }
                );
            }
        }

        if (hasTotal || hasPaid || hasAddPaid || hasStatus) {
            const nextTotal = existingTotal > 0
                ? existingTotal
                : hasTotal
                ? Math.max(0, Math.round((Number(body.total_amount) || 0) * 100) / 100)
                : 0;
            let nextPaid = hasAddPaid
                ? Math.max(0, Math.round((Number(current.paid_amount || 0) + (Number(body.add_paid_amount) || 0)) * 100) / 100)
                : hasPaid
                ? Math.max(0, Math.round((Number(body.paid_amount) || 0) * 100) / 100)
                : Number(current.paid_amount || 0);

            let nextStatus = current.payment_status || "Pending";
            if (hasStatus) {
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
                nextStatus = matched;
            }

            if (nextStatus === "Paid") {
                if (nextTotal > 0) nextPaid = nextTotal;
            } else if (nextStatus === "Pending") {
                nextPaid = 0;
            } else if (nextStatus === "Partial") {
                if (nextTotal > 0) {
                    nextPaid = Math.min(nextPaid, nextTotal);
                    if (nextPaid >= nextTotal) {
                        nextStatus = "Paid";
                    }
                }
            }

            // Auto-sync status when amounts are saved without forcing a conflicting state
            if (!hasStatus && (hasTotal || hasPaid || hasAddPaid)) {
                if (nextTotal > 0 && nextPaid >= nextTotal) {
                    nextPaid = nextTotal;
                    nextStatus = "Paid";
                } else if (nextPaid > 0) {
                    nextStatus = "Partial";
                } else {
                    nextStatus = "Pending";
                }
            }

            let nextReceipt = current.receipt_number || "";
            let markPaidNow = false;
            let clearPaidAt = false;

            if (nextStatus === "Paid") {
                if (!nextReceipt) {
                    const refPart = current.order_id
                        ? String(current.order_id).replace(/^IMM-/i, "")
                        : String(current.id).slice(0, 8).toUpperCase();
                    nextReceipt = `RCPT-${refPart}`;
                }
                if (!current.paid_at) {
                    markPaidNow = true;
                }
            } else {
                nextReceipt = "";
                clearPaidAt = true;
            }

            values.push(nextTotal);
            updates.push(`total_amount = $${values.length}`);
            values.push(nextPaid);
            updates.push(`paid_amount = $${values.length}`);
            values.push(nextStatus);
            updates.push(`payment_status = $${values.length}`);
            values.push(nextReceipt);
            updates.push(`receipt_number = $${values.length}`);
            if (markPaidNow) {
                updates.push(`paid_at = NOW()`);
            } else if (clearPaidAt) {
                updates.push(`paid_at = NULL`);
            }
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

        if (typeof body?.github_username === "string") {
            values.push(body.github_username.trim().replace(/^@/, ""));
            updates.push(`github_username = $${values.length}`);
        }

        if (typeof body?.github_repo_url === "string") {
            values.push(body.github_repo_url.trim());
            updates.push(`github_repo_url = $${values.length}`);
        }

        if (typeof body?.github_handover_status === "string") {
            const allowedHandover = ["pending", "sent", "accepted"];
            const normalizedHandover = body.github_handover_status.trim().toLowerCase();
            if (!allowedHandover.includes(normalizedHandover)) {
                return NextResponse.json(
                    { success: false, error: "Invalid handover status" },
                    { status: 400 }
                );
            }
            values.push(normalizedHandover);
            updates.push(`github_handover_status = $${values.length}`);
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

