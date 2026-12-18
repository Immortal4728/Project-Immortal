import { NextRequest, NextResponse } from "next/server";
import {
    formatSubmissionTelegramMessage,
    saveTelegramSettings,
    sendTelegramMessage,
} from "@/backend/notifications/telegram";

export async function POST(req: NextRequest) {
    try {
        const adminEmail = req.headers.get("x-admin-email");
        if (!adminEmail) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json().catch(() => ({}));
        const botToken =
            typeof body?.telegram_bot_token === "string"
                ? body.telegram_bot_token
                : undefined;
        const chatId =
            typeof body?.telegram_chat_id === "string"
                ? body.telegram_chat_id
                : undefined;

        if (botToken !== undefined || chatId !== undefined) {
            await saveTelegramSettings({
                telegram_enabled: body?.telegram_enabled ?? true,
                telegram_bot_token: botToken,
                telegram_chat_id: chatId,
            });
        }

        const message = formatSubmissionTelegramMessage(
            {
                name: "Conan (Sample Student)",
                phone: "+91 9876543210",
                email: "conan@example.com",
                project_title: "AI-Powered Project Workflow System",
                domain: "AI / Machine Learning",
                description:
                    "Looking for a full-stack final-year project with Next.js dashboard, role-based login, automated documentation PDF export, and live analytics. Tested by " +
                    adminEmail +
                    ".",
                adminBaseUrl: req.nextUrl.origin,
            },
            true
        );

        const result = await sendTelegramMessage(message, {
            botToken,
            chatId,
        });

        if (!result.sent) {
            return NextResponse.json(
                {
                    success: false,
                    error: result.reason || "Failed to send Telegram test alert",
                },
                { status: 400 }
            );
        }

        return NextResponse.json({
            success: true,
            chatId: result.chatId,
            message: "Test Telegram notification sent!",
        });
    } catch (error) {
        console.error("Error testing Telegram notification:", error);
        return NextResponse.json(
            { error: "Internal server error while sending test alert" },
            { status: 500 }
        );
    }
}

