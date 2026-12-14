/** Plain, safe email templates. User-provided text is escaped before going into HTML. */

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(title: string, paragraphs: string[], button?: { label: string; url: string }) {
  const body = paragraphs.map((p) => `<p style="margin:0 0 16px">${p}</p>`).join("");
  const cta = button
    ? `<p style="margin:24px 0"><a href="${escape(button.url)}" style="background:#173d32;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600">${escape(button.label)}</a></p>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:#f7f6f0;font-family:Arial,sans-serif;color:#202923">
<div style="max-width:520px;margin:0 auto;padding:32px 24px">
<p style="font-weight:700;color:#173d32;font-size:18px;margin:0 0 24px">BizNepal Store</p>
<h1 style="font-size:22px;margin:0 0 16px">${escape(title)}</h1>${body}${cta}
<p style="font-size:12px;color:#565f59;margin-top:32px">If you didn't expect this email, you can ignore it.</p>
</div></body></html>`;
}

export function verifyEmailTemplate(name: string, url: string) {
  return {
    subject: "Confirm your email address",
    text: `Namaste ${name},\n\nConfirm your email address for BizNepal Store by opening this link:\n${url}\n\nThe link works for 24 hours.`,
    html: layout(
      "Confirm your email",
      [`Namaste ${escape(name)},`, "Please confirm your email address. The link works for 24 hours."],
      { label: "Confirm email", url },
    ),
  };
}

export function resetPasswordTemplate(name: string, url: string) {
  return {
    subject: "Reset your password",
    text: `Namaste ${name},\n\nSomeone (hopefully you) asked to reset your BizNepal Store password.\nOpen this link to choose a new one:\n${url}\n\nThe link works for 1 hour and only once. If it wasn't you, ignore this email: your password hasn't changed.`,
    html: layout(
      "Reset your password",
      [
        `Namaste ${escape(name)},`,
        "Someone (hopefully you) asked to reset your password. The link works for 1 hour and only once.",
        "If it wasn't you, ignore this email: your password hasn't changed.",
      ],
      { label: "Choose a new password", url },
    ),
  };
}

export function passwordChangedTemplate(name: string) {
  return {
    subject: "Your password was changed",
    text: `Namaste ${name},\n\nYour BizNepal Store password was just changed and you were signed out on all other devices.\nIf this wasn't you, reset your password immediately and contact us.`,
    html: layout("Your password was changed", [
      `Namaste ${escape(name)},`,
      "Your password was just changed and you were signed out on all other devices.",
      "If this wasn't you, reset your password immediately and contact us.",
    ]),
  };
}
