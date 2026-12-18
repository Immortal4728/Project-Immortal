import { after, NextResponse } from "next/server";
import { query } from "@/database/db";
import {
    generateMemorablePassword,
    generateOrderId,
    sendStudentCredentialsEmail,
} from "@/backend/auth/student-credentials";
import { invalidateStudentSessionCache } from "@/backend/cache/student-cache";
import { invalidateSubmissionsPage1Cache } from "@/backend/cache/submissions-cache";

/** Resets student temporary password using memorable words and sends updated HTML email. */
export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { id } = body;

        if (!id) {
            return NextResponse.json(
                { success: false, error: "Missing submission id" },
                { status: 400 }
            );
        }

        const existingRes = await query(
            `SELECT id, name, email, project_title, order_id, status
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

        const submission = existingRes.rows[0];
        const nextPassword = generateMemorablePassword();
        const nextOrderId = submission.order_id || generateOrderId();

        await query(
            `UPDATE project_requests
             SET student_password = $1,
                 order_id = $2,
                 student_account_created = true,
                 account_active = true,
                 password_changed = false,
                 status = CASE WHEN LOWER(COALESCE(status, 'pending')) = 'pending' THEN 'approved' ELSE status END
             WHERE id = $3`,
            [nextPassword, nextOrderId, id]
        );

        invalidateStudentSessionCache();
        invalidateSubmissionsPage1Cache();

        after(async () => {
            try {
                await sendStudentCredentialsEmail({
                    name: submission.name,
                    email: submission.email,
                    projectTitle: submission.project_title || "Your Project",
                    studentPassword: nextPassword,
                    orderId: nextOrderId,
                    isResend: true,
                });
            } catch (emailErr) {
                console.error("Background resend email failed:", emailErr);
            }
        });

        return NextResponse.json({
            success: true,
            orderId: nextOrderId,
            message: `Fresh credentials queued for ${submission.email}`,
        });
    } catch (err) {
        console.error("Error resending student credentials:", err);
        return NextResponse.json(
            { success: false, error: "Failed to reset and send student credentials" },
            { status: 500 }
        );
    }
}

