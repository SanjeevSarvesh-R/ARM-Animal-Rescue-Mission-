"""
Configuration settings for ARM Chatbot backend.
Reads from environment variables and .env file.
"""
import os
from pathlib import Path

# Base directory for backend
BASE_DIR = Path(__file__).resolve().parent.parent

def get_env(key, default=""):
    val = os.getenv(key)
    if val is not None:
        return val
    # Try reading from .env file
    env_path = BASE_DIR / ".env"
    if env_path.exists():
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line.startswith("#") or not line:
                    continue
                if "=" in line:
                    k, v = line.split("=", 1)
                    if k.strip() == key:
                        return v.strip().strip('"').strip("'")
    return default

class Settings:
    # Server
    HOST: str = get_env("HOST", "127.0.0.1")
    PORT: int = int(get_env("PORT", "8000"))
    ALLOWED_ORIGINS: list = [
        orig.strip()
        for orig in get_env("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:5173,http://127.0.0.1:3000,http://127.0.0.1:5173").split(",")
        if orig.strip()
    ]

    # LLM Settings
    GEMINI_API_KEY: str = get_env("GEMINI_API_KEY", "")
    LLM_PROVIDER: str = get_env("LLM_PROVIDER", "gemini")
    LLM_MODEL: str = get_env("LLM_MODEL", "gemini-1.5-flash")

    # Paths
    KNOWLEDGE_BASE_DIR: Path = BASE_DIR / "knowledge_base"
    PDFS_DIR: Path = KNOWLEDGE_BASE_DIR / "pdfs"
    PROCESSED_DIR: Path = KNOWLEDGE_BASE_DIR / "processed"
    CHUNKS_PATH: Path = PROCESSED_DIR / "chunks.json"
    VECTOR_INDEX_PATH: Path = PROCESSED_DIR / "vector_index.json"

    # Retrieval
    TOP_K_CHUNKS: int = int(get_env("TOP_K_CHUNKS", "4"))
    SIMILARITY_THRESHOLD: float = float(get_env("SIMILARITY_THRESHOLD", "0.07"))
    MAX_SESSION_HISTORY_TURNS: int = int(get_env("MAX_SESSION_HISTORY_TURNS", "6"))

settings = Settings()
