import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { query } from "@/database/db";
import { invalidateStudentSessionCache } from "@/backend/cache/student-cache";

export async function POST(req: Request) {
    try {
        const cookieStore = await cookies();
        const sessionCookie = cookieStore.get("student_session")?.value;

        if (!sessionCookie) {
            return NextResponse.json(
                { success: false, error: "Not authenticated" },
                { status: 401 }
            );
        }

        let session: { email: string; orderId: string };
        try {
            session = JSON.parse(
                Buffer.from(sessionCookie, "base64").toString("utf-8")
            );
        } catch {
            return NextResponse.json(
                { success: false, error: "Invalid session" },
                { status: 401 }
            );
        }

        if (!session?.email || !session?.orderId) {
            return NextResponse.json(
                { success: false, error: "Invalid session data" },
                { status: 401 }
            );
        }

        const body = await req.json();
        const { newPassword, confirmPassword } = body;

        if (
            !newPassword ||
            typeof newPassword !== "string" ||
            newPassword.length < 6
        ) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Password must be at least 6 characters long",
                },
                { status: 400 }
            );
        }

        if (newPassword !== confirmPassword) {
            return NextResponse.json(
                { success: false, error: "Passwords do not match" },
                { status: 400 }
            );
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        const result = await query(
            `UPDATE project_requests
             SET student_password = $1,
                 password_changed = true,
                 updated_at = NOW()
             WHERE email = $2 AND order_id = $3
             RETURNING id`,
            [hashedPassword, session.email, session.orderId]
        );

        if (result.rowCount === 0) {
            return NextResponse.json(
                { success: false, error: "Student account not found" },
                { status: 404 }
            );
        }

        invalidateStudentSessionCache(session.email, session.orderId);

        return NextResponse.json(
            { success: true, message: "Password updated successfully" },
            { status: 200 }
        );
    } catch (err: any) {
        console.error("[Student Change Password] Error:", err);
        return NextResponse.json(
            { success: false, error: err.message || "Internal server error" },
            { status: 500 }
        );
    }
}

