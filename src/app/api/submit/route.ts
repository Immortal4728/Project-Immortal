import { NextResponse } from "next/server";
import { query } from "@/database/db";
import { notifyNewSubmissionTelegram } from "@/backend/notifications/telegram";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, email, phone, college, domain, description } = body;

        if (!name || typeof name !== "string" || name.length < 3 || name.length > 80) {
            return NextResponse.json(
                { success: false, error: "Name must be between 3 and 80 characters" },
                { status: 400 }
            );
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || typeof email !== "string" || email.length > 254 || !emailRegex.test(email)) {
            return NextResponse.json(
                { success: false, error: "Valid email under 254 characters is required" },
                { status: 400 }
            );
        }

        if (
            !description ||
            typeof description !== "string" ||
            description.length < 20 ||
            description.length > 2000
        ) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Project description must be between 20 and 2000 characters",
                },
                { status: 400 }
            );
        }

        const result = await query(
            `INSERT INTO project_submissions (name, email, phone, college, domain, description, status)
             VALUES ($1, $2, $3, $4, $5, $6, 'PENDING')
             RETURNING *`,
            [name, email, phone || "", college || null, domain || null, description]
        );

        const submissionId = result.rows[0]?.id;
        const origin = new URL(request.url).origin;

        await notifyNewSubmissionTelegram({
            submissionId,
            name,
            email,
            phone: phone || "",
            college: college || undefined,
            domain: domain || undefined,
            description,
            adminBaseUrl: origin,
        });

        return NextResponse.json(
            {
                success: true,
                data: result.rows[0],
            },
            { status: 201 }
        );
    } catch (err: any) {
        console.error("API route error:", err);
        return NextResponse.json(
            { success: false, error: err.message || "Internal server error" },
            { status: 500 }
        );
    }
}
