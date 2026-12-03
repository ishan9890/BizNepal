"""Sending email over SMTP (Mailpit in development)."""
import logging
import smtplib
from email.message import EmailMessage

from app.core.config import get_settings

logger = logging.getLogger(__name__)


def send_email(to: str, subject: str, body: str) -> None:
    """Send a plain-text email. Failures are logged, never raised: a mail outage must
    not break registration or password-reset requests."""
    settings = get_settings()
    message = EmailMessage()
    message["From"] = settings.mail_from
    message["To"] = to
    message["Subject"] = subject
    message.set_content(body)
    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=5) as smtp:
            smtp.send_message(message)
    except OSError:  # includes smtplib.SMTPException
        logger.exception("Could not send email (subject=%r)", subject)


def send_verification_email(to: str, name: str, token: str) -> None:
    link = f"{get_settings().frontend_url}/verify-email?token={token}"
    send_email(
        to,
        "Verify your BizNepal AI email address",
        f"Hello {name},\n\n"
        f"Confirm your email address by opening this link (valid for 24 hours):\n{link}\n\n"
        "If you did not create an account, you can ignore this message.\n",
    )


def send_reset_email(to: str, token: str) -> None:
    link = f"{get_settings().frontend_url}/reset-password?token={token}"
    send_email(
        to,
        "Reset your BizNepal AI password",
        "We received a request to reset your password. Open this link to choose a new "
        f"one (valid for 1 hour):\n{link}\n\n"
        "If you did not ask for this, you can ignore this message. Your password has "
        "not been changed.\n",
    )