const INSFORGE_URL = process.env.NEXT_PUBLIC_INSFORGE_URL || "https://8am9xrpq.us-east.insforge.app";
const INSFORGE_KEY = process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || "ik_9ab91d1de40519392ba9046a7acec7a3";

async function query(sql, params = []) {
    const response = await fetch(`${INSFORGE_URL}/api/database/advance/rawsql`, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${INSFORGE_KEY}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: sql, params }),
    });

    if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Database query failed (${response.status}): ${errorBody}`);
    }

    return await response.json();
}

async function testEndpoints() {
    console.log("🔍 Validating Database Query Operations against InsForge...");

    // 1. Test project_requests
    try {
        const res1 = await query("SELECT COUNT(*)::int as count FROM project_requests");
        console.log("✅ project_requests query OK, row count:", res1.rows[0].count);
    } catch (e) {
        console.error("❌ project_requests query failed:", e.message);
    }

    // 2. Test project_files
    try {
        const res2 = await query("SELECT COUNT(*)::int as count FROM project_files");
        console.log("✅ project_files query OK, row count:", res2.rows[0].count);
    } catch (e) {
        console.error("❌ project_files query failed:", e.message);
    }

    // 3. Test project_submissions
    try {
        const res3 = await query("SELECT COUNT(*)::int as count FROM project_submissions");
        console.log("✅ project_submissions query OK, row count:", res3.rows[0].count);
    } catch (e) {
        console.error("❌ project_submissions query failed:", e.message);
    }

    // 4. Test employees
    try {
        const res4 = await query("SELECT COUNT(*)::int as count FROM employees");
        console.log("✅ employees query OK, row count:", res4.rows[0].count);
    } catch (e) {
        console.error("❌ employees query failed:", e.message);
    }

    // 5. Test dashboard aggregate query
    try {
        const res5 = await query(`
            SELECT 
                COUNT(*)::int as total,
                COUNT(*) FILTER (WHERE LOWER(status) = 'pending' OR status IS NULL)::int as pending,
                COUNT(*) FILTER (WHERE LOWER(status) = 'approved')::int as approved,
                COUNT(*) FILTER (WHERE LOWER(status) = 'rejected')::int as rejected
            FROM project_requests
        `);
        console.log("✅ Dashboard aggregate query OK:", res5.rows[0]);
    } catch (e) {
        console.error("❌ Dashboard query failed:", e.message);
    }

    console.log("🏁 Endpoint Query Validation Complete.");
}

testEndpoints();
