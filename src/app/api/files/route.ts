import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { query } from "@/database/db";
import { getSupabaseAdmin } from "@/database/supabase-admin";

const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".ppt", ".pptx", ".txt", ".zip"];
const VALID_DOC_TYPES = ["record", "ppt", "viva", "notes"];
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB

function isAllowedFile(fileName: string): boolean {
    const lower = fileName.toLowerCase();
    return ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

async function getUploaderIdentity(fallback?: string | null): Promise<string> {
    try {
        const cookieStore = await cookies();
        const empCookie = cookieStore.get("employee_session")?.value;
        if (empCookie) {
            const session = JSON.parse(
                Buffer.from(empCookie, "base64").toString("utf-8")
            );
            if (session?.email) return session.email;
        }
    } catch {
        // Ignore parse failures and fall back
    }
    return fallback || "admin";
}

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const projectId = searchParams.get("projectId");

        if (!projectId) {
            return NextResponse.json(
                { success: false, error: "projectId is required" },
                { status: 400 }
            );
        }

        const result = await query(
            `SELECT id, project_id, document_type, file_name, file_url, uploaded_by, uploaded_at
             FROM project_files
             WHERE project_id = $1
             ORDER BY uploaded_at DESC`,
            [projectId]
        );

        return NextResponse.json(
            { success: true, data: result.rows },
            { status: 200 }
        );
    } catch (err: any) {
        console.error("Fetch project files error:", err);
        return NextResponse.json(
            { success: false, error: err.message || "Failed to load files" },
            { status: 500 }
        );
    }
}

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File | null;
        const projectId = formData.get("projectId") as string | null;
        const documentType = formData.get("documentType") as string | null;
        const uploadedByParam = formData.get("uploadedBy") as string | null;

        if (!file || !projectId || !documentType) {
            return NextResponse.json(
                { success: false, error: "Missing file, projectId, or documentType" },
                { status: 400 }
            );
        }

        if (!VALID_DOC_TYPES.includes(documentType)) {
            return NextResponse.json(
                { success: false, error: "Invalid document type" },
                { status: 400 }
            );
        }

        if (!isAllowedFile(file.name)) {
            return NextResponse.json(
                {
                    success: false,
                    error: "File type not allowed. Please upload pdf, docx, ppt, pptx, txt, or zip files.",
                },
                { status: 400 }
            );
        }

        if (file.size > MAX_FILE_SIZE) {
            return NextResponse.json(
                { success: false, error: "File size exceeds the 20MB limit." },
                { status: 400 }
            );
        }

        const supabaseAdmin = getSupabaseAdmin();

        // Check for existing file in this slot
        const existingRes = await query(
            `SELECT id, file_name FROM project_files
             WHERE project_id = $1 AND document_type = $2
             LIMIT 1`,
            [projectId, documentType]
        );
        const existingFile = existingRes.rows[0];

        if (existingFile && existingFile.file_name !== file.name) {
            const oldPath = `${projectId}/${documentType}/${existingFile.file_name}`;
            await supabaseAdmin.storage.from("project_files").remove([oldPath]);
        }

        const filePath = `${projectId}/${documentType}/${file.name}`;
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const { error: uploadError } = await supabaseAdmin.storage
            .from("project_files")
            .upload(filePath, buffer, {
                contentType: file.type || "application/octet-stream",
                upsert: true,
            });

        if (uploadError) {
            console.error("Supabase Storage upload error:", uploadError);
            return NextResponse.json(
                {
                    success: false,
                    error: `Failed to upload to storage: ${uploadError.message}`,
                },
                { status: 500 }
            );
        }

        const { data: publicUrlData } = supabaseAdmin.storage
            .from("project_files")
            .getPublicUrl(filePath);

        const fileUrl = publicUrlData.publicUrl;
        const uploadedBy = await getUploaderIdentity(uploadedByParam);

        if (existingFile) {
            await query(
                `UPDATE project_files
                 SET file_name = $1, file_url = $2, uploaded_by = $3, uploaded_at = NOW()
                 WHERE project_id = $4 AND document_type = $5`,
                [file.name, fileUrl, uploadedBy, projectId, documentType]
            );
        } else {
            await query(
                `INSERT INTO project_files (project_id, document_type, file_name, file_url, uploaded_by, uploaded_at)
                 VALUES ($1, $2, $3, $4, $5, NOW())`,
                [projectId, documentType, file.name, fileUrl, uploadedBy]
            );
        }

        return NextResponse.json(
            {
                success: true,
                data: {
                    project_id: projectId,
                    document_type: documentType,
                    file_name: file.name,
                    file_url: fileUrl,
                },
            },
            { status: 200 }
        );
    } catch (err: any) {
        console.error("Upload project file error:", err);
        return NextResponse.json(
            { success: false, error: err.message || "Internal server error" },
            { status: 500 }
        );
    }
}

export async function PUT(req: Request) {
    try {
        const body = await req.json();
        const { projectId, documentType, fileName, fileUrl, uploadedBy: uploadedByParam } = body;

        if (!projectId || !documentType || !fileName || !fileUrl) {
            return NextResponse.json(
                { success: false, error: "Missing file details" },
                { status: 400 }
            );
        }

        if (!VALID_DOC_TYPES.includes(documentType)) {
            return NextResponse.json(
                { success: false, error: "Invalid document type" },
                { status: 400 }
            );
        }

        const uploadedBy = await getUploaderIdentity(uploadedByParam);

        const existingRes = await query(
            `SELECT id FROM project_files
             WHERE project_id = $1 AND document_type = $2
             LIMIT 1`,
            [projectId, documentType]
        );

        if (existingRes.rowCount > 0) {
            await query(
                `UPDATE project_files
                 SET file_name = $1, file_url = $2, uploaded_by = $3, uploaded_at = NOW()
                 WHERE project_id = $4 AND document_type = $5`,
                [fileName, fileUrl, uploadedBy, projectId, documentType]
            );
        } else {
            await query(
                `INSERT INTO project_files (project_id, document_type, file_name, file_url, uploaded_by, uploaded_at)
                 VALUES ($1, $2, $3, $4, $5, NOW())`,
                [projectId, documentType, fileName, fileUrl, uploadedBy]
            );
        }

        return NextResponse.json(
            {
                success: true,
                data: {
                    project_id: projectId,
                    document_type: documentType,
                    file_name: fileName,
                    file_url: fileUrl,
                },
            },
            { status: 200 }
        );
    } catch (err: any) {
        console.error("Save project file metadata error:", err);
        return NextResponse.json(
            { success: false, error: err.message || "Internal server error" },
            { status: 500 }
        );
    }
}

export async function DELETE(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const projectId = searchParams.get("projectId");
        const documentType = searchParams.get("documentType");
        const fileName = searchParams.get("fileName");

        if (!projectId || !documentType) {
            return NextResponse.json(
                { success: false, error: "projectId and documentType are required" },
                { status: 400 }
            );
        }

        const supabaseAdmin = getSupabaseAdmin();

        if (fileName) {
            const filePath = `${projectId}/${documentType}/${fileName}`;
            const { error: storageErr } = await supabaseAdmin.storage
                .from("project_files")
                .remove([filePath]);
            if (storageErr) {
                console.warn("Storage delete warning:", storageErr.message);
            }
        }

        await query(
            `DELETE FROM project_files
             WHERE project_id = $1 AND document_type = $2`,
            [projectId, documentType]
        );

        return NextResponse.json({ success: true }, { status: 200 });
    } catch (err: any) {
        console.error("Delete project file error:", err);
        return NextResponse.json(
            { success: false, error: err.message || "Failed to delete file" },
            { status: 500 }
        );
    }
}

