from urllib.parse import urlparse
import ipaddress
from app.core.config import get_settings


class SSRFError(ValueError):
    """Raised when an external URL violates the allowlist policy."""


def validate_external_url(url: str) -> str:
    """Ensure external URLs use HTTPS and resolve to an allowlisted host."""
    if not url or not isinstance(url, str):
        raise SSRFError("Empty or invalid URL")

    parsed = urlparse(url.strip())
    if parsed.scheme != "https":
        raise SSRFError(f"Unsupported URL scheme: {parsed.scheme}")

    hostname = (parsed.hostname or "").lower()
    if not hostname:
        raise SSRFError("Missing hostname in URL")

    # Block raw IP addresses
    try:
        ipaddress.ip_address(hostname)
        raise SSRFError("Direct IP addresses are not permitted")
    except ValueError:
        pass

    settings = get_settings()
    allowed = settings.ALLOWED_EXTERNAL_HOSTS
    is_allowed = any(
        hostname == host or hostname.endswith(f".{host}")
        for host in allowed
    )
    if not is_allowed:
        raise SSRFError(f"Host '{hostname}' is not in the permitted external provider allowlist")

    return url
