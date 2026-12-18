import { after, NextResponse } from "next/server";
import { query } from "@/database/db";
import {
    generateMemorablePassword,
    generateOrderId,
    sendStudentCredentialsEmail,
} from "@/backend/auth/student-credentials";
import { invalidateSubmissionsPage1Cache } from "@/backend/cache/submissions-cache";
import { invalidateStudentSessionCache } from "@/backend/cache/student-cache";

/** Updates submission status; on approval generates memorable credentials and sends HTML email. */
export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { id, status } = body;

        if (!id || !status) {
            return NextResponse.json(
                { success: false, error: "Missing required fields: id and status" },
                { status: 400 }
            );
        }

        const normalizedStatus = status.toLowerCase();
        console.log(`[update-status] Received request: id=${id}, status=${normalizedStatus}`);

        if (normalizedStatus !== "approved" && normalizedStatus !== "rejected" && normalizedStatus !== "pending") {
            return NextResponse.json(
                { success: false, error: "Status must be either 'pending', 'approved', or 'rejected'" },
                { status: 400 }
            );
        }

        // ─── Approval Flow ───
        if (normalizedStatus === "approved") {
            const studentPassword = generateMemorablePassword();
            const orderId = generateOrderId();

            const fetchResult = await query(
                "SELECT name, email, project_title FROM project_requests WHERE id = $1",
                [id]
            );

            if (fetchResult.rowCount === 0) {
                return NextResponse.json(
                    { success: false, error: "Submission not found" },
                    { status: 404 }
                );
            }

            const submission = fetchResult.rows[0];

            const updateResult = await query(
                `UPDATE project_requests
                 SET status = 'approved',
                     student_password = $1,
                     student_account_created = true,
                     password_changed = false,
                     order_id = $2
                 WHERE id = $3`,
                [studentPassword, orderId, id]
            );

            if (updateResult.rowCount === 0) {
                return NextResponse.json(
                    { success: false, error: "Failed to update submission" },
                    { status: 500 }
                );
            }

            invalidateSubmissionsPage1Cache();
            invalidateStudentSessionCache();

            after(async () => {
                try {
                    await sendStudentCredentialsEmail({
                        name: submission.name,
                        email: submission.email,
                        projectTitle: submission.project_title || "Untitled Project",
                        studentPassword,
                        orderId,
                        isResend: false,
                    });
                } catch (emailError) {
                    console.error("Background approval email send error:", emailError);
                }
            });

            return NextResponse.json({ success: true, data: { status: normalizedStatus } }, { status: 200 });
        }

        // ─── Non-approval: only update status ───
        const updateResult = await query(
            "UPDATE project_requests SET status = $1 WHERE id = $2",
            [normalizedStatus, id]
        );

        if (updateResult.rowCount === 0) {
            return NextResponse.json(
                { success: false, error: "Submission not found" },
                { status: 404 }
            );
        }

        invalidateSubmissionsPage1Cache();
        invalidateStudentSessionCache();

        return NextResponse.json({ success: true, data: { status: normalizedStatus } }, { status: 200 });
    } catch (err: unknown) {
        console.error("API route error:", err);
        return NextResponse.json(
            { success: false, error: err instanceof Error ? err.message : "Failed to update status" },
            { status: 500 }
        );
    }
}
