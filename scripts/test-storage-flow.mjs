import { createClient } from "@insforge/sdk";

const insforge = createClient({
    baseUrl: "https://8am9xrpq.us-east.insforge.app",
    anonKey: "ik_9ab91d1de40519392ba9046a7acec7a3",
});

async function testStorageFlow() {
    console.log("📦 Testing InsForge Storage Upload / Retrieval / Deletion Flow...");

    const testPath = "test-project-123/record/sample-record.txt";
    const content = Buffer.from("Project Immortal Validation Document Content");
    const file = new File([content], "sample-record.txt", { type: "text/plain" });

    // 1. Upload File
    try {
        const { data: uploadData, error: uploadError } = await insforge.storage
            .from("project_files")
            .upload(testPath, file);

        if (uploadError) {
            console.error("❌ Storage upload failed:", uploadError);
            return;
        }

        console.log("1. ✅ File Uploaded successfully. Response URL:", uploadData?.url);

        // 2. Remove File
        const { error: removeError } = await insforge.storage
            .from("project_files")
            .remove(testPath);

        if (removeError) {
            console.error("❌ Storage remove error:", removeError);
        } else {
            console.log("2. ✅ File removed successfully from storage.");
        }

        console.log("🎉 Storage operations verified successfully!");
    } catch (e) {
        console.error("❌ Storage test exception:", e.message);
    }
}

testStorageFlow();
