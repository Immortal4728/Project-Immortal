import fs from "fs";
import path from "path";

const INSFORGE_URL = process.env.NEXT_PUBLIC_INSFORGE_URL || "https://8am9xrpq.us-east.insforge.app";
const INSFORGE_KEY = process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || "ik_03b26e6b6f600785c5a44899feb6f64fac212e0ef92ffdb329f3b862b981d431";

const sqlFilePath = path.join(process.cwd(), "database", "insforge-schema-restore.sql");
const sql = fs.readFileSync(sqlFilePath, "utf-8");

async function applySchema() {
    console.log(`📡 Connecting to InsForge at: ${INSFORGE_URL}`);
    console.log("📜 Executing schema restoration SQL...");

    const statements = sql
        .split(";")
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && !s.startsWith("--"));

    for (const stmt of statements) {
        try {
            const response = await fetch(`${INSFORGE_URL}/api/database/advance/rawsql`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${INSFORGE_KEY}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ query: stmt, params: [] }),
            });

            if (!response.ok) {
                const errText = await response.text();
                console.log(`⚠️ SQL execution info [${response.status}]: ${errText}`);
            } else {
                console.log(`✅ Statement executed successfully: ${stmt.slice(0, 50)}...`);
            }
        } catch (err) {
            console.error(`❌ Statement error: ${err.message}`);
        }
    }

    console.log("🎉 InsForge database schema restoration completed!");
}

applySchema();
