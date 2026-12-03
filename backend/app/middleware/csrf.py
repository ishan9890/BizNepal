"""CSRF guard for cookie-authenticated requests."""
from collections.abc import Awaitable, Callable

from fastapi import Request, Response
from fastapi.responses import JSONResponse

from app.core.config import get_settings

SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}
CSRF_HEADER = "x-requested-with"
CSRF_VALUE = "biznepal"


async def csrf_guard(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    """Reject state-changing requests that rely on a session cookie but lack our custom header.

    A malicious site can make a browser send our cookies, but it cannot add this custom
    header to a cross-origin request. Requests using an explicit Authorization header
    (API clients, tests) are not cookie-based and are not affected.
    """
    settings = get_settings()
    has_session_cookie = (
        settings.auth_cookie_name in request.cookies
        or settings.refresh_cookie_name in request.cookies
    )
    uses_cookie_auth = has_session_cookie and "authorization" not in request.headers
    if (
        request.method not in SAFE_METHODS
        and uses_cookie_auth
        and request.headers.get(CSRF_HEADER) != CSRF_VALUE
    ):
        return JSONResponse(status_code=403, content={"detail": "missing or invalid CSRF header"})
    return await call_next(request)