import { createClient } from "@insforge/sdk";

const insforge = createClient({
    baseUrl: "https://8am9xrpq.us-east.insforge.app",
    anonKey: "ik_9ab91d1de40519392ba9046a7acec7a3",
});

async function testSubmission() {
    console.log("🚀 Testing Public Project Submission Flow...");

    const testPayload = {
        name: "Test Validation Student",
        email: "test.student.validation@example.com",
        phone: "9876543210",
        college: "Immortal Institute of Engineering",
        domain: "AI / Machine Learning",
        description: "Automated validation test submission for InsForge restoration verification.",
        status: "PENDING"
    };

    try {
        const { data, error } = await insforge.database
            .from("project_submissions")
            .insert(testPayload)
            .select()
            .single();

        if (error) {
            console.error("❌ Submission insert failed:", error);
        } else {
            console.log("✅ Public project submission inserted into project_submissions:", data);
        }
    } catch (e) {
        console.error("❌ Submission test exception:", e.message);
    }
}

testSubmission();
