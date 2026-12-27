"""
In-memory session manager for tracking multi-turn conversational context.
Enables follow-up questions within the active session without permanent database storage.
"""
import time
import uuid
from typing import Dict, List
from .config import settings

class SessionManager:
    def __init__(self):
        # Maps session_id -> list of {"role": "user"|"assistant", "content": str, "timestamp": float}
        self.sessions: Dict[str, List[Dict]] = {}
        self.session_last_active: Dict[str, float] = {}
        self.ttl_seconds: int = 3600  # 1 hour session lifetime

    def get_or_create_session(self, session_id: str = None) -> str:
        self._cleanup_expired()
        if not session_id or session_id not in self.sessions:
            new_id = session_id or f"arm_{uuid.uuid4().hex[:12]}"
            self.sessions[new_id] = []
            self.session_last_active[new_id] = time.time()
            return new_id
        self.session_last_active[session_id] = time.time()
        return session_id

    def add_message(self, session_id: str, role: str, content: str):
        if session_id not in self.sessions:
            self.get_or_create_session(session_id)
        
        self.sessions[session_id].append({
            "role": role,
            "content": content,
            "timestamp": time.time()
        })
        self.session_last_active[session_id] = time.time()

        # Trim history to max configured turns
        max_turns = settings.MAX_SESSION_HISTORY_TURNS
        if len(self.sessions[session_id]) > max_turns * 2:
            self.sessions[session_id] = self.sessions[session_id][-max_turns * 2:]

    def get_history(self, session_id: str) -> List[Dict]:
        return self.sessions.get(session_id, [])

    def reset_session(self, session_id: str):
        if session_id in self.sessions:
            self.sessions[session_id] = []
            self.session_last_active[session_id] = time.time()

    def _cleanup_expired(self):
        now = time.time()
        expired = [sid for sid, last_t in self.session_last_active.items() if now - last_t > self.ttl_seconds]
        for sid in expired:
            self.sessions.pop(sid, None)
            self.session_last_active.pop(sid, None)

session_manager = SessionManager()

