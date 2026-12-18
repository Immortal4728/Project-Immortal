import { NextRequest, NextResponse } from "next/server";
import {
    getTelegramSettings,
    saveTelegramSettings,
} from "@/backend/notifications/telegram";

export async function GET(req: NextRequest) {
    try {
        const adminEmail = req.headers.get("x-admin-email");
        if (!adminEmail) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const settings = await getTelegramSettings();
        return NextResponse.json(settings);
    } catch (error) {
        console.error("Error fetching Telegram notification settings:", error);
        return NextResponse.json(
            { error: "Failed to load Telegram notification settings" },
            { status: 500 }
        );
    }
}

export async function POST(req: NextRequest) {
    try {
        const adminEmail = req.headers.get("x-admin-email");
        if (!adminEmail) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const saved = await saveTelegramSettings({
            telegram_enabled: Boolean(body?.telegram_enabled),
            telegram_bot_token:
                typeof body?.telegram_bot_token === "string"
                    ? body.telegram_bot_token
                    : undefined,
            telegram_chat_id:
                typeof body?.telegram_chat_id === "string"
                    ? body.telegram_chat_id
                    : undefined,
        });

        return NextResponse.json({ success: true, settings: saved });
    } catch (error) {
        console.error("Error saving Telegram notification settings:", error);
        return NextResponse.json(
            { error: "Failed to save Telegram notification settings" },
            { status: 500 }
        );
    }
}

