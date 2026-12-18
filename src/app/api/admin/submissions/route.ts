import { query } from "@/database/db";
import { NextRequest, NextResponse } from "next/server";
import {
    getSubmissionsPage1Cache,
    setSubmissionsPage1Cache,
} from "@/backend/cache/submissions-cache";
import { ensureProjectWorkspaceSchema } from "@/backend/support/support-requests";

const MAX_LIMIT = 50;

export async function GET(request: NextRequest) {
    try {
        await ensureProjectWorkspaceSchema();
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
            `SELECT pr.id, pr.name, pr.email, pr.phone, pr.domain, pr.project_title,
                    pr.status, pr.payment_status,
                    COALESCE(pr.total_amount, 0)::float8 AS total_amount,
                    COALESCE(pr.paid_amount, 0)::float8 AS paid_amount,
                    pr.created_at,
                    COALESCE(sup.open_count, 0)::int AS open_support_count
             FROM project_requests pr
             LEFT JOIN (
                 SELECT project_id, COUNT(*)::int AS open_count
                 FROM student_support_requests
                 WHERE status = 'pending'
                 GROUP BY project_id
             ) sup ON sup.project_id = pr.id::text
             ORDER BY pr.created_at DESC, pr.id DESC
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
