import { query } from "@/database/db";

export interface TelegramNotificationSettings {
    telegram_enabled: boolean;
    telegram_bot_token: string;
    telegram_chat_id: string;
}

let tableReady = false;

async function ensureTelegramColumns(): Promise<void> {
    if (tableReady) return;
    await query(`
        CREATE TABLE IF NOT EXISTS admin_notification_settings (
            id INTEGER PRIMARY KEY DEFAULT 1,
            whatsapp_enabled BOOLEAN NOT NULL DEFAULT true,
            whatsapp_phone TEXT NOT NULL DEFAULT '',
            whatsapp_apikey TEXT NOT NULL DEFAULT '',
            last_notified_at TIMESTAMPTZ,
            last_status TEXT,
            updated_at TIMESTAMPTZ DEFAULT NOW()
        )
    `);
    await query(`
        ALTER TABLE admin_notification_settings
        ADD COLUMN IF NOT EXISTS telegram_enabled BOOLEAN NOT NULL DEFAULT true,
        ADD COLUMN IF NOT EXISTS telegram_bot_token TEXT NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS telegram_chat_id TEXT NOT NULL DEFAULT ''
    `);
    tableReady = true;
}

export async function getTelegramSettings(): Promise<TelegramNotificationSettings> {
    await ensureTelegramColumns();

    const res = await query(
        `SELECT telegram_enabled, telegram_bot_token, telegram_chat_id
         FROM admin_notification_settings
         WHERE id = 1
         LIMIT 1`
    );

    const row = res.rows[0];
    const envToken = process.env.TELEGRAM_BOT_TOKEN || "";
    const envChatId = process.env.TELEGRAM_CHAT_ID || "";

    if (!row) {
        return {
            telegram_enabled: true,
            telegram_bot_token: envToken,
            telegram_chat_id: envChatId,
        };
    }

    return {
        telegram_enabled: row.telegram_enabled ?? true,
        telegram_bot_token: (row.telegram_bot_token || envToken).trim(),
        telegram_chat_id: (row.telegram_chat_id || envChatId).trim(),
    };
}

export async function saveTelegramSettings(input: {
    telegram_enabled: boolean;
    telegram_bot_token?: string;
    telegram_chat_id?: string;
}): Promise<TelegramNotificationSettings> {
    await ensureTelegramColumns();
    const existing = await getTelegramSettings();

    const nextToken =
        input.telegram_bot_token !== undefined && input.telegram_bot_token.trim() !== ""
            ? input.telegram_bot_token.trim()
            : existing.telegram_bot_token;

    const nextChatId =
        input.telegram_chat_id !== undefined
            ? input.telegram_chat_id.trim()
            : existing.telegram_chat_id;

    const res = await query(
        `INSERT INTO admin_notification_settings (id, telegram_enabled, telegram_bot_token, telegram_chat_id, updated_at)
         VALUES (1, $1, $2, $3, NOW())
         ON CONFLICT (id) DO UPDATE SET
             telegram_enabled = EXCLUDED.telegram_enabled,
             telegram_bot_token = EXCLUDED.telegram_bot_token,
             telegram_chat_id = EXCLUDED.telegram_chat_id,
             updated_at = NOW()
         RETURNING telegram_enabled, telegram_bot_token, telegram_chat_id`,
        [input.telegram_enabled, nextToken, nextChatId]
    );

    const row = res.rows[0];
    return {
        telegram_enabled: row.telegram_enabled,
        telegram_bot_token: row.telegram_bot_token || "",
        telegram_chat_id: row.telegram_chat_id || "",
    };
}

function parseChatIds(raw?: string): string[] {
    if (!raw) return [];
    const items = raw
        .split(/[\s,]+/)
        .map((s) => s.trim())
        .filter((s) => /^-?\d+$/.test(s));
    return Array.from(new Set(items));
}

async function detectAllChatIds(botToken: string): Promise<string[]> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1500);
    try {
        const res = await fetch(`https://api.telegram.org/bot${botToken}/getUpdates`, {
            method: "GET",
            signal: controller.signal,
            cache: "no-store",
        });
        if (!res.ok) return [];
        const data = await res.json().catch(() => null);
        if (!data?.ok || !Array.isArray(data.result)) return [];

        const found = new Set<string>();
        for (const update of data.result) {
            const chatId =
                update?.message?.chat?.id ??
                update?.my_chat_member?.chat?.id ??
                update?.callback_query?.message?.chat?.id;
            if (chatId !== undefined && chatId !== null) {
                found.add(String(chatId));
            }
        }
        return Array.from(found);
    } catch {
        return [];
    } finally {
        clearTimeout(timeoutId);
    }
}

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

async function sendToSingleChat(
    botToken: string,
    chatId: string,
    htmlText: string
): Promise<{ ok: boolean; error?: string }> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    try {
        const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                chat_id: chatId,
                text: htmlText,
                parse_mode: "HTML",
                disable_web_page_preview: true,
            }),
            signal: controller.signal,
            cache: "no-store",
        });

        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.ok) {
            return {
                ok: false,
                error: data?.description || `Telegram API HTTP ${res.status}`,
            };
        }
        return { ok: true };
    } catch (err: unknown) {
        return {
            ok: false,
            error: err instanceof Error ? err.message : "Network error sending Telegram alert",
        };
    } finally {
        clearTimeout(timeoutId);
    }
}

export async function sendTelegramMessage(
    htmlText: string,
    override?: { botToken?: string; chatId?: string }
): Promise<{ sent: boolean; chatId?: string; reason?: string }> {
    const settings = await getTelegramSettings();
    const botToken = (override?.botToken || settings.telegram_bot_token || "").trim();

    if (!override && !settings.telegram_enabled) {
        return { sent: false, reason: "Telegram notifications are paused." };
    }

    if (!botToken) {
        return { sent: false, reason: "Telegram Bot Token is not configured." };
    }

    const explicitIds = parseChatIds(override?.chatId);
    const savedIds = parseChatIds(settings.telegram_chat_id);
    const envIds = parseChatIds(process.env.TELEGRAM_CHAT_ID);

    // Discover any newly subscribed admins (or groups) who tapped Start on the bot
    const discoveredIds = await detectAllChatIds(botToken);

    const allIds = Array.from(
        new Set([...explicitIds, ...savedIds, ...envIds, ...discoveredIds])
    );

    if (allIds.length === 0) {
        return {
            sent: false,
            reason: "No admins subscribed yet. Have each admin open t.me/immortal_alerts_bot, tap Start, and try again.",
        };
    }

    const joinedIds = allIds.join(", ");
    const savedSet = new Set(savedIds);
    const hasNewSubscribers = allIds.some((id) => !savedSet.has(id));

    if (hasNewSubscribers) {
        await saveTelegramSettings({
            telegram_enabled: settings.telegram_enabled,
            telegram_bot_token: botToken,
            telegram_chat_id: joinedIds,
        });
    }

    const results = await Promise.all(
        allIds.map((id) => sendToSingleChat(botToken, id, htmlText))
    );

    const anySucceeded = results.some((r) => r.ok);
    const errors = results.filter((r) => !r.ok).map((r) => r.error).filter(Boolean);

    if (!anySucceeded) {
        return {
            sent: false,
            chatId: joinedIds,
            reason: errors[0] || "Failed to send Telegram alert",
        };
    }

    return { sent: true, chatId: joinedIds };
}

export interface SubmissionAlertPayload {
    submissionId?: string | number;
    name: string;
    email: string;
    phone?: string;
    college?: string;
    project_title?: string;
    domain?: string;
    description: string;
    adminBaseUrl?: string;
}

export function formatSubmissionTelegramMessage(
    payload: SubmissionAlertPayload,
    isTest = false
): string {
    const cleanDescription = payload.description.trim();
    const detailsText =
        cleanDescription.length > 2500
            ? `${cleanDescription.slice(0, 2500).trim()}...`
            : cleanDescription;

    const timestamp = new Date().toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
    });

    const baseUrl = (payload.adminBaseUrl || process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
    const submissionUrl = baseUrl
        ? payload.submissionId
            ? `${baseUrl}/admin/submissions/${encodeURIComponent(String(payload.submissionId))}`
            : `${baseUrl}/admin/submissions`
        : "";

    const rawDigits = (payload.phone || "").replace(/\D/g, "");
    const waDigits = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
    const waReplyUrl =
        waDigits.length >= 10
            ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
                  `Hi ${payload.name}, thanks for submitting your project "${payload.project_title || "request"}" with Project Immortal!`
              )}`
            : "";

    const actionLinks = [
        ...(submissionUrl ? [`<a href="${escapeHtml(submissionUrl)}">Open in Admin Console</a>`] : []),
        ...(waReplyUrl ? [`<a href="${escapeHtml(waReplyUrl)}">Chat on WhatsApp</a>`] : []),
    ].join("  |  ");

    const lines = [
        isTest
            ? "<b>Test Preview — New Project Submission</b>"
            : "<b>New Project Submission — Project Immortal</b>",
        "",
        "<b>WHO SUBMITTED</b>",
        `<b>Name:</b> ${escapeHtml(payload.name)}`,
        `<b>Phone / WhatsApp:</b> <code>${escapeHtml(payload.phone || "Not provided")}</code>`,
        `<b>Email:</b> ${escapeHtml(payload.email)}`,
        ...(payload.college ? [`<b>College:</b> ${escapeHtml(payload.college)}`] : []),
        "",
        "<b>WHAT THEY ARE ASKING FOR</b>",
        ...(payload.project_title ? [`<b>Project Title:</b> ${escapeHtml(payload.project_title)}`] : []),
        ...(payload.domain ? [`<b>Domain:</b> ${escapeHtml(payload.domain)}`] : []),
        `<b>Requirements:</b>`,
        `<blockquote>${escapeHtml(detailsText)}</blockquote>`,
        "",
        `<b>Submitted:</b> ${escapeHtml(timestamp)} IST`,
        ...(actionLinks ? [actionLinks] : []),
    ];

    return lines.join("\n");
}

export async function notifyNewSubmissionTelegram(
    payload: SubmissionAlertPayload
): Promise<void> {
    try {
        const settings = await getTelegramSettings();
        if (!settings.telegram_enabled || !settings.telegram_bot_token) return;

        const htmlMessage = formatSubmissionTelegramMessage(payload, false);
        const result = await sendTelegramMessage(htmlMessage);
        if (!result.sent) {
            console.warn("Telegram submission alert skipped/failed:", result.reason);
        }
    } catch (err) {
        console.error("Unexpected error in notifyNewSubmissionTelegram:", err);
    }
}

