import crypto from "crypto";
import nodemailer from "nodemailer";
import { generate } from "random-words";

/** Generates a memorable 2-word + 3-digit temporary password (e.g. TigerMoon482). */
export function generateMemorablePassword(): string {
    const words = generate({
        exactly: 2,
        minLength: 4,
        maxLength: 6,
        seed: crypto.randomBytes(16).toString("hex"),
        formatter: (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
    }) as string[];
    const digits = crypto.randomInt(100, 1000);
    return `${words.join("")}${digits}`;
}

/** Generates a unique Order ID in IMM-XXXXXXXX format. */
export function generateOrderId(): string {
    const timestamp = Date.now().toString().slice(-4);
    const random = crypto.randomInt(1000, 9999).toString();
    return `IMM-${timestamp}${random}`;
}

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

/** Sends a dark-themed HTML approval / credential email with pre-filled Student Portal link. */
export async function sendStudentCredentialsEmail(params: {
    name: string;
    email: string;
    projectTitle: string;
    studentPassword: string;
    orderId: string;
    isResend?: boolean;
}) {
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    const logoUrl = "https://project-immortal.vercel.app/company-logo.png";
    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://project-immortal.vercel.app").replace(/\/$/, "");
    const prefillPayload = Buffer.from(
        JSON.stringify({ e: params.email, p: params.studentPassword }),
        "utf-8"
    ).toString("base64url");

    const prefilledLoginUrl = `${baseUrl}/student/login?email=${encodeURIComponent(params.email)}#prefill=${prefillPayload}`;

    const subject = params.isResend
        ? `Project Immortal – Updated Login Credentials (${params.orderId})`
        : `Project Immortal – Approved: ${params.projectTitle}`;

    const badgeText = params.isResend ? "CREDENTIALS UPDATED" : "PROJECT APPROVED";
    const headline = params.isResend
        ? "Your Student Portal password has been reset."
        : "Your project request is approved!";

    const safeName = escapeHtml(params.name);
    const safeTitle = escapeHtml(params.projectTitle);
    const safeEmail = escapeHtml(params.email);
    const safePass = escapeHtml(params.studentPassword);
    const safeOrderId = escapeHtml(params.orderId);
    const safeLoginUrl = escapeHtml(prefilledLoginUrl);

    const introHtml = params.isResend
        ? `We've generated fresh login credentials for <strong>"${safeTitle}"</strong>. Click the button below to sign in — your credentials will be pre-filled automatically.`
        : `Great news! Our engineering team has reviewed and approved <strong>"${safeTitle}"</strong>. Click the button below to open your Student Portal — your email and temporary password will be pre-filled automatically.`;

    const introPlain = params.isResend
        ? `We've generated fresh login credentials for "${params.projectTitle}". Click the link below to sign in — your credentials will be pre-filled automatically.`
        : `Great news! Our engineering team has reviewed and approved "${params.projectTitle}". Click the link below to open your Student Portal — your email and temporary password will be pre-filled automatically.`;

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#eef2f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e293b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#eef2f7;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 12px 36px rgba(15,23,42,0.08);">
          <!-- Top Bright Cyan Hairline -->
          <tr>
            <td style="height:5px;background-color:#5ef2f2;"></td>
          </tr>

          <!-- Periwinkle-Blue Gradient Hero Banner -->
          <tr>
            <td style="background:linear-gradient(135deg,#7c98f5 0%,#5f7ee8 52%,#4863d4 100%);padding:34px 36px 28px 36px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="display:inline-block;padding:6px 12px;border-radius:6px;border:1.5px solid #67e8f9;color:#cffafe;font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;">
                      ${badgeText}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top:16px;">
                    <h1 style="margin:0;font-size:32px;line-height:1.15;font-weight:800;letter-spacing:-0.6px;color:#ffffff;">
                      ${escapeHtml(headline)}
                    </h1>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Clean White Body -->
          <tr>
            <td style="padding:32px 36px 28px 36px;background-color:#ffffff;">
              <p style="margin:0 0 16px 0;font-size:15px;font-weight:700;color:#0f172a;">
                Dear ${safeName},
              </p>

              <p style="margin:0 0 20px 0;font-size:14px;line-height:1.65;color:#334155;">
                ${introHtml}
              </p>

              <!-- Credentials Summary Card -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #5f7ee8;border-radius:10px;margin-bottom:22px;">
                <tr>
                  <td style="padding:18px 20px;">
                    <p style="margin:0 0 12px 0;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#475569;">
                      Your Student Portal Access Details
                    </p>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;line-height:1.75;color:#1e293b;">
                      <tr>
                        <td style="width:105px;color:#64748b;font-weight:600;padding:3px 0;">Project:</td>
                        <td style="color:#0f172a;font-weight:800;padding:3px 0;">${safeTitle}</td>
                      </tr>
                      <tr>
                        <td style="width:105px;color:#64748b;font-weight:600;padding:3px 0;">Email:</td>
                        <td style="color:#0f172a;font-weight:600;padding:3px 0;">${safeEmail}</td>
                      </tr>
                      <tr>
                        <td style="width:105px;color:#64748b;font-weight:600;padding:3px 0;">Password:</td>
                        <td style="color:#059669;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:800;font-size:15px;padding:3px 0;">${safePass}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 10px 0;font-size:14px;font-weight:700;color:#0f172a;">
                Next steps inside your portal:
              </p>
              <ul style="margin:0 0 24px 0;padding-left:20px;font-size:14px;line-height:1.75;color:#334155;">
                <li>Open your Student Portal below — your credentials will be pre-filled automatically.</li>
                <li>Set a personal password you'll remember right after your first login.</li>
                <li>Track live development milestones, download docs, and join mentorship sessions.</li>
              </ul>

              <!-- CTA Button -->
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 24px 0;">
                <tr>
                  <td align="center" style="border-radius:10px;background-color:#5b78e8;">
                    <a href="${safeLoginUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:14px 28px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:10px;">
                      Open Student Portal (Pre-Filled Login) &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 22px 0;font-size:13px;line-height:1.6;color:#475569;">
                If you have any questions or need revisions along the way, use the <strong>Need Help</strong> section right inside your dashboard.
              </p>

              <p style="margin:0;font-size:14px;font-weight:700;color:#0f172a;">Project Immortal Team</p>
              <p style="margin:2px 0 0 0;font-size:13px;color:#64748b;">Engineering &amp; Student Mentorship</p>
            </td>
          </tr>

          <!-- Deep Navy Footer Bar -->
          <tr>
            <td style="background-color:#072448;padding:24px 36px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td valign="middle" style="width:50%;">
                    <table role="presentation" cellspacing="0" cellpadding="0">
                      <tr>
                        <td valign="middle" style="padding-right:12px;">
                          <img src="${escapeHtml(logoUrl)}" alt="Project Immortal" width="42" height="42" style="display:block;width:42px;height:42px;border-radius:9999px;border:1.5px solid rgba(103,232,249,0.5);object-fit:cover;background-color:#05060a;" />
                        </td>
                        <td valign="middle">
                          <span style="font-size:17px;font-weight:700;color:#67e8f9;letter-spacing:-0.3px;">
                            Project Immortal
                          </span>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td valign="middle" style="width:50%;font-size:12px;line-height:1.65;color:#cbd5e1;">
                    Student Project Workspace &amp; Delivery<br />
                    <span style="color:#67e8f9;">${escapeHtml(baseUrl.replace(/^https?:\/\//, ""))}/student/login</span><br />
                    Order Ref: ${safeOrderId}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();

    await transporter.sendMail({
        from: `"Project Immortal" <${process.env.EMAIL_USER}>`,
        to: params.email,
        subject,
        html,
        text: `Hello ${params.name},

${introPlain}

Quick Login Link (pre-fills your credentials):
${prefilledLoginUrl}

Credentials:
Project: ${params.projectTitle}
Email: ${params.email}
Password: ${params.studentPassword}

Note: Right after your first login, you'll be asked to set your own new password.

Regards,
Project Immortal Team`,
    });
}
