import { NextResponse } from "next/server";
import { query } from "@/database/db";
import { getOpenSupportRequestsForAdmin } from "@/backend/support/support-requests";

/* ─── In-memory cache (15s TTL) ─── */
let cachedData: any = null;
let lastFetchTime = 0;
const CACHE_DURATION = 15_000; // 15 seconds

export async function GET() {
    const startTime = Date.now();

    try {
        // ── Serve stats from cache if fresh, but always load live openSupportRequests ──
        if (cachedData && Date.now() - lastFetchTime < CACHE_DURATION) {
            const openSupportRequests = await getOpenSupportRequestsForAdmin().catch(() => []);
            return NextResponse.json({
                success: true,
                data: { ...cachedData, openSupportRequests },
                cached: true,
            });
        }

        // ── 1. Stats aggregate (single row, fast) ──
        const t1 = Date.now();
        const statsQuery = query(`
            SELECT 
                COUNT(*)::int as total,
                COUNT(*) FILTER (WHERE LOWER(status) = 'pending' OR status IS NULL)::int as pending,
                COUNT(*) FILTER (WHERE LOWER(status) = 'approved')::int as approved,
                COUNT(*) FILTER (WHERE LOWER(status) = 'rejected')::int as rejected
            FROM project_requests
        `);

        // ── 2. Recent 20 submissions (deterministic order) ──
        const recentSubmissionsQuery = query(`
            SELECT id, name, email, phone, domain, project_title, status, created_at
            FROM project_requests
            ORDER BY created_at DESC, id DESC
            LIMIT 20
        `);

        // ── 3. Domain distribution (aggregated in DB) ──
        const domainQuery = query(`
            SELECT COALESCE(domain, 'Other') as name, COUNT(*)::int as value
            FROM project_requests
            GROUP BY COALESCE(domain, 'Other')
            ORDER BY value DESC
        `);

        // ── 4. Timeline (last 30 days, aggregated in DB) ──
        const timelineQuery = query(`
            SELECT TO_CHAR(created_at, 'Mon DD') as date, COUNT(*)::int as submissions
            FROM project_requests
            WHERE created_at IS NOT NULL
            GROUP BY TO_CHAR(created_at, 'Mon DD'), DATE(created_at)
            ORDER BY DATE(created_at) ASC
            LIMIT 30
        `);

        // ── Execute all 4 queries + open support requests in parallel ──
        const [statsResult, recentRes, domainResult, timelineResult, openSupportRequests] = await Promise.all([
            statsQuery,
            recentSubmissionsQuery,
            domainQuery,
            timelineQuery,
            getOpenSupportRequestsForAdmin().catch(() => []),
        ]);
        const dbTime = Date.now() - t1;



        const stats = statsResult.rows[0] || { total: 0, pending: 0, approved: 0, rejected: 0 };

        // Derive status distribution from the aggregate — no extra query needed
        const statusData = [
            { name: "Pending", value: stats.pending },
            { name: "Approved", value: stats.approved },
            { name: "Rejected", value: stats.rejected }
        ].filter(d => d.value > 0);

        const data = {
            stats: {
                total: stats.total || 0,
                pending: stats.pending || 0,
                approved: stats.approved || 0,
                rejected: stats.rejected || 0
            },
            recentSubmissions: recentRes.rows || [],
            domainDistribution: domainResult.rows || [],
            statusDistribution: statusData,
            timelineData: timelineResult.rows || []
        };

        // ── Update cache ──
        cachedData = data;
        lastFetchTime = Date.now();

        const totalTime = Date.now() - startTime;
        console.log(`[Dashboard API] recent=${(recentRes.rows || []).length} dbMs=${dbTime} totalMs=${totalTime}`);

        return NextResponse.json({
            success: true,
            data: { ...data, openSupportRequests },
        });
    } catch (error: any) {
        console.error("[Dashboard API] Error:", error);
        return NextResponse.json(
            { success: false, error: error.message || "Failed to fetch dashboard data" },
            { status: 500 }
        );
    }
}
