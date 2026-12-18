import { NextResponse } from "next/server";
import { query } from "@/database/db";
import { getSupabaseAdmin } from "@/database/supabase-admin";

const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".ppt", ".pptx", ".txt", ".zip"];
const VALID_DOC_TYPES = ["record", "ppt", "viva", "notes"];
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB

function isAllowedFile(fileName: string): boolean {
    const lower = fileName.toLowerCase();
    return ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { projectId, documentType, fileName, fileSize } = body;

        if (!projectId || !documentType || !fileName) {
            return NextResponse.json(
                { success: false, error: "Missing projectId, documentType, or fileName" },
                { status: 400 }
            );
        }

        if (!VALID_DOC_TYPES.includes(documentType)) {
            return NextResponse.json(
                { success: false, error: "Invalid document type" },
                { status: 400 }
            );
        }

        if (!isAllowedFile(fileName)) {
            return NextResponse.json(
                {
                    success: false,
                    error: "File type not allowed. Please upload pdf, docx, ppt, pptx, txt, or zip files.",
                },
                { status: 400 }
            );
        }

        if (typeof fileSize === "number" && fileSize > MAX_FILE_SIZE) {
            return NextResponse.json(
                { success: false, error: "File size exceeds the 20MB limit." },
                { status: 400 }
            );
        }

        const supabaseAdmin = getSupabaseAdmin();

        // Remove old file from storage if replacing with a different filename
        const existingRes = await query(
            `SELECT file_name FROM project_files
             WHERE project_id = $1 AND document_type = $2
             LIMIT 1`,
            [projectId, documentType]
        );
        const existingFile = existingRes.rows[0];
        if (existingFile && existingFile.file_name !== fileName) {
            const oldPath = `${projectId}/${documentType}/${existingFile.file_name}`;
            await supabaseAdmin.storage.from("project_files").remove([oldPath]);
        }

        const filePath = `${projectId}/${documentType}/${fileName}`;
        const { data: signedData, error: signError } = await supabaseAdmin.storage
            .from("project_files")
            .createSignedUploadUrl(filePath, { upsert: true });

        if (signError || !signedData) {
            return NextResponse.json(
                {
                    success: false,
                    error: `Failed to create upload URL: ${signError?.message || "Unknown error"}`,
                },
                { status: 500 }
            );
        }

        const { data: publicUrlData } = supabaseAdmin.storage
            .from("project_files")
            .getPublicUrl(filePath);

        return NextResponse.json(
            {
                success: true,
                data: {
                    path: signedData.path,
                    token: signedData.token,
                    publicUrl: publicUrlData.publicUrl,
                },
            },
            { status: 200 }
        );
    } catch (err: any) {
        console.error("Create signed upload URL error:", err);
        return NextResponse.json(
            { success: false, error: err.message || "Internal server error" },
            { status: 500 }
        );
    }
}

