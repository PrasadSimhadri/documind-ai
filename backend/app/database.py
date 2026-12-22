import os
from importlib import import_module
from typing import Any

from dotenv import load_dotenv
from pathlib import Path

# Locate backend/.env
ENV_PATH = Path(__file__).resolve().parents[1] / ".env"

load_dotenv(ENV_PATH)


def get_supabase_client() -> Any:

    supabase_url = os.getenv("SUPABASE_URL")

    supabase_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

    if not supabase_url or not supabase_key:
        raise RuntimeError("Supabase environment variables are missing")

    create_client = import_module("supabase").create_client
    return create_client(supabase_url, supabase_key)
