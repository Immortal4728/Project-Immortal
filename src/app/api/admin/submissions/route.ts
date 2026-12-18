import { query } from "@/database/db";
import { NextRequest, NextResponse } from "next/server";
import {
    getSubmissionsPage1Cache,
    setSubmissionsPage1Cache,
} from "@/backend/cache/submissions-cache";

const MAX_LIMIT = 50;

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
        const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(searchParams.get("limit") || "20", 10)));

        if (page === 1) {
            const cached = getSubmissionsPage1Cache();
            if (cached) {
                return NextResponse.json(cached, {
                    headers: { "Cache-Control": "no-store, max-age=0" },
                });
            }
        }

        const offset = (page - 1) * limit;
        const { rows } = await query(
            `SELECT id, name, email, phone, domain, project_title, status, payment_status, created_at
             FROM project_requests
             ORDER BY created_at DESC, id DESC
             LIMIT $1 OFFSET $2`,
            [limit + 1, offset]
        );

        const items = rows || [];
        const hasMore = items.length > limit;
        const results = hasMore ? items.slice(0, limit) : items;

        const response = {
            success: true,
            data: results,
            page,
            limit,
            hasMore,
        };

        if (page === 1) {
            setSubmissionsPage1Cache(response);
        }

        return NextResponse.json(response);
    } catch (error) {
        console.error("[Submissions API] Unhandled error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to fetch submissions" },
            { status: 500 }
        );
    }
}
