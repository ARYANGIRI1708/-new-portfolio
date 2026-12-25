import threading
from typing import Optional

from supabase import Client, create_client

from .config import get_settings

_thread_local = threading.local()


def get_supabase_client() -> Optional[Client]:
    """Return a thread-local Supabase client when credentials are configured.

    Avoids sharing a single sync httpx/HTTP2 connection pool across FastAPI
    worker threads (which causes WinError 10035 ReadError under concurrent requests).
    """
    settings = get_settings()

    if not settings.has_supabase:
        return None

    client = getattr(_thread_local, "supabase_client", None)
    if client is None:
        key = settings.supabase_service_role_key or settings.supabase_anon_key
        client = create_client(settings.supabase_url, key)
        _thread_local.supabase_client = client

    return client
