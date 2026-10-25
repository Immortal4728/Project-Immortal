import bcrypt from "bcryptjs";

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

async function testEmployeeLogin() {
    console.log("⚡ Testing Employee Login Flow...");

    const email = "chowdaryrishi41@gmail.com";
    const res = await query("SELECT id, name, email, role, password, active FROM employees WHERE LOWER(email) = $1", [email.toLowerCase()]);

    if (res.rowCount === 0) {
        console.error("❌ Employee record not found.");
        return;
    }

    const emp = res.rows[0];
    console.log("Found Employee:", { id: emp.id, name: emp.name, email: emp.email, role: emp.role, active: emp.active });

    if (emp.active === false) {
        console.error("❌ Account is deactivated.");
        return;
    }

    console.log("✅ Employee Auth Lookup & Active Check: PASS");
}

testEmployeeLogin();
