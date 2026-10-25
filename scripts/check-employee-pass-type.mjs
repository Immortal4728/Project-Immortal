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

async function checkPassType() {
    const res = await query("SELECT id, email, password FROM employees WHERE email = $1", ["chowdaryrishi41@gmail.com"]);
    if (res.rowCount > 0) {
        const pass = res.rows[0].password;
        console.log("Email:", res.rows[0].email);
        console.log("Password starts with $2a$ or $2b$ (bcrypt):", pass?.startsWith("$2a$") || pass?.startsWith("$2b$"));
        console.log("Password length:", pass?.length);
    } else {
        console.log("No record found.");
    }
}

checkPassType();
