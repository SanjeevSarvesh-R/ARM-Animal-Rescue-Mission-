"""
FastAPI Main Application for ARM Dog & Cat First-Aid Chatbot.
Provides /chat endpoint with RAG retrieval, species restriction, and emergency triage.
"""
import time
from fastapi import FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from .config import settings
from .schemas import ChatRequest, ChatResponse
from .emergency_rules import check_species_restriction, assess_emergency_level, get_emergency_disclaimer
from .rag_engine import rag_engine
from .llm_service import generate_chat_response
from .session_manager import session_manager

app = FastAPI(
    title="ARM Dog & Cat First-Aid RAG Chatbot API",
    description="Emergency and basic first-aid guidance for dogs and cats grounded in veterinary documentation.",
    version="1.0.0"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Basic Rate Limiting / DoS protection tracking (requests per IP)
client_request_counts = {}

@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    client_ip = request.client.host if request.client else "unknown"
    now = time.time()
    # Simple sliding window rate limit: max 60 requests/minute per client
    timestamps = [t for t in client_request_counts.get(client_ip, []) if now - t < 60]
    if len(timestamps) > 60:
        return JSONResponse(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            content={"detail": "Too many requests. Please wait a moment before sending another message."}
        )
    timestamps.append(now)
    client_request_counts[client_ip] = timestamps
    response = await call_next(request)
    return response

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "ARM First-Aid Chatbot",
        "knowledge_base_loaded": rag_engine.is_loaded,
        "indexed_chunks": len(rag_engine.chunks),
        "llm_provider": settings.LLM_PROVIDER,
        "supported_species": ["Dog", "Cat"]
    }

@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    user_msg = (request.message or "").strip()
    if not user_msg:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message cannot be empty. Please describe the animal's symptoms or emergency."
        )

    # 1. Initialize or resume session
    session_id = session_manager.get_or_create_session(request.session_id)

    # 2. Species restriction check (Dogs & Cats only)
    is_restricted, restriction_reply = check_species_restriction(user_msg)
    if is_restricted:
        session_manager.add_message(session_id, "user", user_msg)
        session_manager.add_message(session_id, "assistant", restriction_reply)
        return ChatResponse(
            reply=restriction_reply,
            sources=[],
            is_emergency=False,
            session_id=session_id
        )

    # 3. Assess emergency level
    is_emergency, emergency_type = assess_emergency_level(user_msg)

    # 4. RAG Retrieval from knowledge base
    # Include recent history in retrieval query to resolve follow-ups like "What if it keeps bleeding?"
    history = session_manager.get_history(session_id)
    retrieval_query = user_msg
    if history and len(user_msg.split()) < 8:
        # Augment short follow-up query with previous turn
        last_user_turn = next((m["content"] for m in reversed(history) if m["role"] == "user"), "")
        retrieval_query = f"{last_user_turn} {user_msg}".strip()

    retrieved_chunks, citations = rag_engine.retrieve(retrieval_query)

    # 5. Generate Grounded AI Response
    try:
        reply_text = generate_chat_response(
            query=user_msg,
            retrieved_chunks=retrieved_chunks,
            conversation_history=history,
            is_emergency=is_emergency
        )
    except Exception as e:
        print(f"[Chat Endpoint] Error generating response: {e}")
        reply_text = (
            "I encountered a temporary issue generating a response. "
            "If your pet is in distress or experiencing an emergency, please contact an emergency veterinary clinic or poison control center immediately."
        )

    # 6. Append emergency disclaimer if urgent
    if is_emergency:
        reply_text += get_emergency_disclaimer(emergency_type)

    # 7. Record turn in session history
    session_manager.add_message(session_id, "user", user_msg)
    session_manager.add_message(session_id, "assistant", reply_text)

    return ChatResponse(
        reply=reply_text,
        sources=citations,
        is_emergency=is_emergency,
        session_id=session_id
    )

@app.post("/reset-session")
def reset_session(request: dict):
    sid = request.get("session_id")
    if sid:
        session_manager.reset_session(sid)
    return {"status": "session reset successfully"}

