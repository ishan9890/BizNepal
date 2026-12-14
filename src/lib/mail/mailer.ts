import "server-only";

export type Email = { to: string; subject: string; text: string; html: string };

/**
 * Sends an email.
 *
 * - Development (no RESEND_API_KEY): the email is printed in the terminal that runs
 *   `npm run dev`, so you can click the link without a real mail account.
 * - Production: sent through Resend's HTTP API (free tier: 100 emails/day).
 *   Set RESEND_API_KEY and MAIL_FROM (an address on a domain verified in Resend).
 *
 * Failures are logged, never thrown: a mail outage must not break registration.
 * The user can always ask for the email again.
 */
export async function sendEmail(email: Email): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    if (process.env.NODE_ENV === "production") {
      console.error("[mail] RESEND_API_KEY is not set; email NOT sent:", email.subject);
      return;
    }
    console.log(
      `\n──── DEV EMAIL ─────────────────────────────\nTo: ${email.to}\nSubject: ${email.subject}\n\n${email.text}\n────────────────────────────────────────────\n`,
    );
    return;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.MAIL_FROM ?? "BizNepal Store <onboarding@resend.dev>",
        to: [email.to],
        subject: email.subject,
        text: email.text,
        html: email.html,
      }),
    });
    if (!response.ok) console.error("[mail] Resend refused the email:", response.status, await response.text());
  } catch (error) {
    console.error("[mail] could not reach Resend", error);
  }
}
