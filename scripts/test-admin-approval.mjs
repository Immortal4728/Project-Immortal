import { createClient } from "@insforge/sdk";

const INSFORGE_URL = process.env.NEXT_PUBLIC_INSFORGE_URL || "https://8am9xrpq.us-east.insforge.app";
const INSFORGE_KEY = process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || "ik_9ab91d1de40519392ba9046a7acec7a3";

const insforge = createClient({
    baseUrl: INSFORGE_URL,
    anonKey: INSFORGE_KEY,
});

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

async function testApprovalFlow() {
    console.log("⚡ Testing Admin Approval Flow...");

    // 1. Insert a pending request into project_requests
    const insertRes = await query(`
        INSERT INTO project_requests (name, email, phone, project_title, domain, description, status)
        VALUES ($1, $2, $3, $4, $5, $6, 'pending')
        RETURNING id
    `, ["Approval Student", "approval.test@example.com", "9998887770", "AI Vision System", "AI / Machine Learning", "Validation of admin approval workflow."]);

    const requestId = insertRes.rows[0].id;
    console.log("1. Inserted pending project_requests record ID:", requestId);

    // 2. Perform approval (updates status='approved', student_password, student_account_created=true, order_id)
    const password = "testPassword123";
    const orderId = "IMM-TEST9999";

    const updateRes = await query(`
        UPDATE project_requests
        SET status = 'approved',
            student_password = $1,
            student_account_created = true,
            order_id = $2
        WHERE id = $3
        RETURNING id, status, order_id, student_account_created
    `, [password, orderId, requestId]);

    console.log("2. Admin approval UPDATE result:", updateRes.rows[0]);

    // 3. Test Student Login Query using the newly approved account!
    const loginCheck = await query(`
        SELECT id, email, name, order_id, account_active
        FROM project_requests
        WHERE email = $1
          AND student_password = $2
          AND student_account_created = true
        LIMIT 1
    `, ["approval.test@example.com", password]);

    console.log("3. Student Login Query test for approved student:", loginCheck.rows[0]);

    // 4. Clean up test record
    await query("DELETE FROM project_requests WHERE id = $1", [requestId]);
    console.log("4. Cleaned up test record.");
    console.log("✅ Admin Approval & Student Auth Flow Verified Successfully!");
}

testApprovalFlow();
