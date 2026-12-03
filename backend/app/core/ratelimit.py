"""A small in-memory sliding-window rate limiter.

Limitation: state lives in this process only, so it resets on restart and does not
work across several server processes. Production should use Redis instead.
"""
import threading
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request, status

from app.core.config import get_settings

_PURGE_THRESHOLD = 10_000  # number of tracked keys before we clean up expired ones


class SlidingWindowLimiter:
    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def check(self, key: str, limit: int, window_seconds: int) -> int | None:
        """Record a hit. Returns None if allowed, or seconds to wait if blocked."""
        now = time.monotonic()
        with self._lock:
            if len(self._hits) > _PURGE_THRESHOLD:
                self._purge(now, window_seconds)
            hits = self._hits[key]
            while hits and now - hits[0] >= window_seconds:
                hits.popleft()
            if len(hits) >= limit:
                return int(window_seconds - (now - hits[0])) + 1
            hits.append(now)
            return None

    def _purge(self, now: float, window_seconds: int) -> None:
        stale = [k for k, h in self._hits.items() if not h or now - h[-1] >= window_seconds]
        for key in stale:
            del self._hits[key]

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()


limiter = SlidingWindowLimiter()


def enforce(key: str, limit: int, window_seconds: int) -> None:
    """Raise HTTP 429 if `key` has been used more than `limit` times in the window."""
    if not get_settings().rate_limits_enabled:
        return
    retry_after = limiter.check(key, limit, window_seconds)
    if retry_after is not None:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="too many requests, try again later",
            headers={"Retry-After": str(retry_after)},
        )


def client_ip(request: Request) -> str:
    if get_settings().trust_proxy_headers:
        forwarded = request.headers.get("x-forwarded-for")
        if forwarded:
            return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"