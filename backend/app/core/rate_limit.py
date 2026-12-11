import asyncio
import time
from collections import defaultdict, deque
from fastapi import HTTPException, Request
from app.core.config import get_settings


class SlidingWindowRateLimiter:
    """Simple in-memory sliding-window rate limiter per client IP and bucket."""

    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = asyncio.Lock()

    async def check(self, key: str, limit: int, window_seconds: int = 60) -> None:
        now = time.monotonic()
        cutoff = now - window_seconds
        async with self._lock:
            dq = self._hits[key]
            while dq and dq[0] < cutoff:
                dq.popleft()
            if len(dq) >= limit:
                raise HTTPException(
                    status_code=429,
                    detail="Rate limit exceeded. Please wait a moment before trying again.",
                )
            dq.append(now)


rate_limiter = SlidingWindowRateLimiter()
analysis_semaphore = asyncio.Semaphore(get_settings().MAX_CONCURRENT_ANALYSES)


def get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


async def enforce_rate_limit(request: Request, bucket: str, limit: int) -> None:
    ip = get_client_ip(request)
    await rate_limiter.check(f"{bucket}:{ip}", limit=limit)
