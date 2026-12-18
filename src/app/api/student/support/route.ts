import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { query } from "@/database/db";
import { sendTelegramMessage } from "@/backend/notifications/telegram";
import { createSupportRequest } from "@/backend/support/support-requests";
import { invalidateStudentSessionCache } from "@/backend/cache/student-cache";
import { invalidateSubmissionsPage1Cache } from "@/backend/cache/submissions-cache";

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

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
        const topic =
            typeof body?.topic === "string" && body.topic.trim()
                ? body.topic.trim().slice(0, 60)
                : "General Question";
        const message =
            typeof body?.message === "string" ? body.message.trim() : "";
        const projectTitle =
            typeof body?.projectTitle === "string" ? body.projectTitle.trim() : "";
        const orderId =
            typeof body?.orderId === "string" && body.orderId.trim()
                ? body.orderId.trim()
                : session.orderId;

        if (message.length < 5) {
            return NextResponse.json(
                { success: false, error: "Please enter at least 5 characters describing how we can help." },
                { status: 400 }
            );
        }

        const res = await query(
            `SELECT id, name, email, phone, project_title, order_id
             FROM project_requests
             WHERE LOWER(email) = $1
             ORDER BY created_at DESC
             LIMIT 1`,
            [session.email.toLowerCase()]
        );

        const student = res.rows[0];
        const projectId = student?.id || "";
        const studentName = student?.name || "Student";
        const studentPhone = student?.phone || "";
        const resolvedTitle = projectTitle || student?.project_title || "Student Project";

        const savedItem = await createSupportRequest({
            projectId,
            email: session.email,
            orderId,
            topic,
            message: message.slice(0, 2000),
        });

        invalidateStudentSessionCache();
        invalidateSubmissionsPage1Cache();

        const rawDigits = studentPhone.replace(/\D/g, "");
        const waDigits = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
        const waLink =
            waDigits.length >= 10
                ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
                      `Hi ${studentName}, regarding your ${topic} request for "${resolvedTitle}" (${orderId}):`
                  )}`
                : "";

        const timestamp = new Date().toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
            dateStyle: "medium",
            timeStyle: "short",
        });

        const telegramHtml = [
            "<b>Student Support / Revision Request</b>",
            "",
            `<b>Topic:</b> ${escapeHtml(topic)}`,
            `<b>Order ID:</b> <code>${escapeHtml(orderId)}</code>`,
            `<b>Student:</b> ${escapeHtml(studentName)}`,
            `<b>Phone / WhatsApp:</b> <code>${escapeHtml(studentPhone || "Not provided")}</code>`,
            `<b>Email:</b> ${escapeHtml(session.email)}`,
            `<b>Project:</b> ${escapeHtml(resolvedTitle)}`,
            "",
            "<b>Message:</b>",
            `<blockquote>${escapeHtml(message.slice(0, 2000))}</blockquote>`,
            "",
            `<b>Sent:</b> ${escapeHtml(timestamp)} IST`,
            ...(waLink ? [`<a href="${escapeHtml(waLink)}">Chat on WhatsApp</a>`] : []),
        ].join("\n");

        const sentResult = await sendTelegramMessage(telegramHtml);
        if (!sentResult.sent) {
            console.warn("Telegram support ping warning:", sentResult.reason);
        }

        return NextResponse.json({
            success: true,
            item: savedItem,
            message: "Your request has been sent to our engineering team!",
        });
    } catch (err) {
        console.error("Student support request error:", err);
        return NextResponse.json(
            { success: false, error: "Internal server error" },
            { status: 500 }
        );
    }
}
