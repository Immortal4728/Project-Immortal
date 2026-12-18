import { NextResponse } from "next/server";
import { query } from "@/database/db";

export async function GET() {
    try {
        const result = await query("SELECT 1 AS ok, COUNT(*)::int AS projects FROM project_requests");
        return NextResponse.json(
            { ok: true, db: "supabase", projects: result.rows[0]?.projects ?? 0, ts: new Date().toISOString() },
            { status: 200 }
        );
    } catch (err: any) {
        return NextResponse.json(
            { ok: false, error: err.message || "Health check failed" },
            { status: 500 }
        );
    }
}

