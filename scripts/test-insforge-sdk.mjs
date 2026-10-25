import { createClient } from "@insforge/sdk";

const insforge = createClient({
    baseUrl: "https://8am9xrpq.us-east.insforge.app",
    anonKey: "ik_9ab91d1de40519392ba9046a7acec7a3",
});

async function test() {
    console.log("Testing InsForge SDK connection...");
    const { data, error } = await insforge.database
        .from("project_requests")
        .select("*")
        .limit(1);

    if (error) {
        console.log("Database select response:", error);
    } else {
        console.log("Database select success! Data:", data);
    }
}

test();
