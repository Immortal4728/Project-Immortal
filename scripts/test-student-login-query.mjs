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

async function testStudentLoginQuery() {
    console.log("Testing student login query step by step...");

    // 1. Insert test student
    const email = "login.test.student@example.com";
    const password = "myStudentPass123";
    const orderId = `IMM-${Date.now().toString().slice(-6)}`;

    const ins = await query(`
        INSERT INTO project_requests (name, email, phone, project_title, domain, description, status, student_password, student_account_created, order_id)
        VALUES ($1, $2, $3, $4, $5, $6, 'approved', $7, true, $8)
        RETURNING id, email, student_password, student_account_created
    `, ["Login Test Student", email, "1234567890", "Test Title", "Web", "Description text here...", password, orderId]);

    console.log("Inserted student record:", ins.rows[0]);

    // 2. Query exactly as POST /api/student/login does
    const res = await query(`
        SELECT id, email, name, order_id, account_active
        FROM project_requests
        WHERE email = $1
          AND student_password = $2
          AND student_account_created = true
        LIMIT 1
    `, [email, password]);

    console.log("Student login query result:", res.rows);

    // 3. Clean up
    await query("DELETE FROM project_requests WHERE id = $1", [ins.rows[0].id]);

    if (res.rowCount === 1 && res.rows[0].email === email) {
        console.log("✅ POST /api/student/login SQL query verification: PASS");
    } else {
        console.error("❌ POST /api/student/login SQL query verification: FAIL");
    }
}

testStudentLoginQuery();
