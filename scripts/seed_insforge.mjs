import { createClient } from "@insforge/sdk";

const INSFORGE_URL = process.env.NEXT_PUBLIC_INSFORGE_URL || "https://9cr29wh5.us-east.insforge.app";
const INSFORGE_KEY = process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || "ik_03b26e6b6f600785c5a44899feb6f64fac212e0ef92ffdb329f3b862b981d431";

const insforge = createClient({
    baseUrl: INSFORGE_URL,
    anonKey: INSFORGE_KEY,
});

async function seed() {
    console.log("🌱 Starting InsForge Database Seeding...");

    // 1. Seed Employee Account
    try {
        const { data, error } = await insforge.database
            .from("employees")
            .insert([
                {
                    name: "Dileep Venkata",
                    email: "gadevenkatadileep99@gmail.com",
                    role: "developer",
                    active: true,
                },
            ]);

        if (error) {
            console.log("Employee seed response:", error.message || error);
        } else {
            console.log("✅ Seeded employee account!");
        }
    } catch (e) {
        console.error("Employee seed failed:", e.message);
    }

    console.log("🚀 Seeding finished!");
}

seed();
