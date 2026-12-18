import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { query } from "@/database/db";
import { ensureProjectWorkspaceSchema } from "@/backend/support/support-requests";
import { invalidateStudentSessionCache } from "@/backend/cache/student-cache";
import { invalidateSubmissionsPage1Cache } from "@/backend/cache/submissions-cache";
import { sendTelegramMessage } from "@/backend/notifications/telegram";

function extractGithubUsername(raw: string): string {
    let val = raw.trim();
    if (!val) return "";

    // Accept full GitHub profile URLs such as https://github.com/username or github.com/username/repo
    val = val
        .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
        .replace(/^github\.com\//i, "")
        .replace(/^@/, "")
        .split(/[/?#]/)[0]
        .trim();

    return val;
}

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

        await ensureProjectWorkspaceSchema();

        if (body?.action === "accept") {
            const res = await query(
                `UPDATE project_requests
                 SET github_handover_status = 'accepted', updated_at = NOW()
                 WHERE LOWER(email) = $1 AND order_id = $2
                 RETURNING id, name, project_title, order_id, github_username, github_handover_status`,
                [session.email.toLowerCase(), session.orderId]
            );
            if (res.rowCount === 0) {
                return NextResponse.json(
                    { success: false, error: "Project record not found" },
                    { status: 404 }
                );
            }
            invalidateStudentSessionCache();
            invalidateSubmissionsPage1Cache();
            return NextResponse.json({
                success: true,
                github_handover_status: "accepted",
            });
        }

        const rawInput = typeof body?.github_username === "string" ? body.github_username : "";
        const username = extractGithubUsername(rawInput);

        if (!username || !/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(username)) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Enter a valid GitHub username (e.g. octocat) or profile URL (https://github.com/octocat).",
                },
                { status: 400 }
            );
        }

        const res = await query(
            `UPDATE project_requests
             SET github_username = $1, updated_at = NOW()
             WHERE LOWER(email) = $2 AND order_id = $3
             RETURNING id, name, email, phone, project_title, order_id, github_username`,
            [username, session.email.toLowerCase(), session.orderId]
        );

        if (res.rowCount === 0) {
            return NextResponse.json(
                { success: false, error: "Project record not found" },
                { status: 404 }
            );
        }

        const updated = res.rows[0];
        invalidateStudentSessionCache();
        invalidateSubmissionsPage1Cache();

        const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://project-immortal.vercel.app").replace(/\/$/, "");
        const adminUrl = `${baseUrl}/admin/submissions/${encodeURIComponent(String(updated.id))}`;
        const githubUrl = `https://github.com/${username}`;

        const alertLines = [
            "<b>GitHub ID Submitted for Handover — Project Immortal</b>",
            "",
            `<b>Student:</b> ${escapeHtml(updated.name || "Student")}`,
            `<b>Project:</b> ${escapeHtml(updated.project_title || "Student Project")}`,
            `<b>Order ID:</b> <code>${escapeHtml(updated.order_id || session.orderId)}</code>`,
            `<b>GitHub ID:</b> <code>${escapeHtml(username)}</code>`,
            `<a href="${escapeHtml(githubUrl)}">Open GitHub Profile</a>  |  <a href="${escapeHtml(adminUrl)}">Open in Admin Console</a>`,
        ];

        await sendTelegramMessage(alertLines.join("\n")).catch((err) => {
            console.warn("Telegram GitHub handover alert failed:", err);
        });

        return NextResponse.json({
            success: true,
            github_username: updated.github_username,
        });
    } catch (err) {
        console.error("Save student GitHub username error:", err);
        return NextResponse.json(
            { success: false, error: "Failed to save GitHub ID" },
            { status: 500 }
        );
    }
}

