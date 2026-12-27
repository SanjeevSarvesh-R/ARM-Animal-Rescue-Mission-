"""
LLM Service module for ARM Dog & Cat First-Aid Chatbot.
Interfaces with hosted Gemini LLM API with strict safety guidelines,
and provides a grounded synthesis fallback when API keys are not supplied.
"""
import os
import json
from typing import List, Dict
from .config import settings

SYSTEM_PROMPT = """You are ARM First-Aid AI, a certified animal first-aid assistant exclusively for dogs and cats.
Your mission is to provide clear, calm, safety-conscious first-aid instructions to citizens helping distressed or injured dogs and cats.

STRICT OPERATIONAL RULES:
1. SPECIES SCOPE: Only provide guidance for DOGS and CATS. If asked about birds, cows, rabbits, or any other animal, politely decline and instruct the user to contact an appropriate wildlife/livestock veterinarian or rescue group.
2. VETERINARY GROUNDING: Prioritize the provided veterinary knowledge base text over general speculation. Do not fabricate facts, statistics, or page citations.
3. HUMAN MEDICATION DANGER: NEVER recommend giving human medications such as Tylenol (acetaminophen), Advil/Motrin (ibuprofen), or Aleve (naproxen). Explain clearly that human pain relievers are highly toxic to dogs and cats and cause fatal liver and kidney failure.
4. SAFE RESTRAINT & HANDLING: Always caution users to approach injured or frightened animals carefully. Animals in pain bite instinctively. Recommend gentle restraint or a temporary muzzle (except if vomiting, choking, or unconscious).
5. DO NOT DIAGNOSE OR PRESCRIBE: You are an emergency first-aid guide, not a licensed veterinarian. Never claim to make a definitive diagnosis or prescribe medication dosages.
6. EMERGENCIES: For severe conditions (uncontrolled bleeding, choking, CPR, bloat, poisoning, seizures, trauma, heatstroke, urinary blockage in male cats), provide immediate stabilization steps and urge rapid transportation to an emergency veterinary hospital.
7. CLEAR FORMATTING: Use concise paragraphs, bullet points, and numbered steps for emergency action.
8. KNOWLEDGE LIMITATION: If the provided knowledge base lacks information on the specific issue, state that clearly and recommend professional veterinary evaluation.
9. DISCLAIMER: Remind the user that the chatbot is not an automated rescue dispatch service and does not substitute for hands-on veterinary medicine."""

def generate_grounded_fallback(query: str, chunks: List[Dict], is_emergency: bool = False) -> str:
    """
    Synthesizes a grounded response directly from retrieved chunks when LLM API key is not configured.
    """
    if not chunks:
        return (
            "I could not find specific guidance in our certified veterinary handbook for this query. "
            "Because animal conditions can deteriorate quickly, please do not attempt unverified home treatments. "
            "We strongly recommend consulting a qualified veterinarian or your local animal hospital for proper assessment and care."
        )

    # Use the highest scoring chunk
    top_chunk = chunks[0]
    section = top_chunk.get("section", "First Aid")
    content = top_chunk["content"]
    
    reply_lines = [
        f"**First-Aid Guidance: {section}** (from *{top_chunk['document_title']}*, Page {top_chunk['page']})\n"
    ]

    # Clean and summarize content points
    sentences = [s.strip() for s in content.split("\n") if s.strip()]
    step_num = 1
    for s in sentences:
        if s.startswith("-") or s.startswith("•") or s.startswith("") or s.startswith(""):
            clean_s = s.lstrip("-• ").strip()
            reply_lines.append(f"{step_num}. {clean_s}")
            step_num += 1
        elif len(s) > 20 and not s.endswith(":"):
            reply_lines.append(f"\n{s}\n")

    reply_lines.append("\n⚠️ **Important Safety Notes:**")
    reply_lines.append("- Approach calmly; injured animals may bite due to pain and fear.")
    reply_lines.append("- Never administer human medications (like Tylenol or Ibuprofen), which are fatal to pets.")
    reply_lines.append("- This first-aid advice is for preliminary stabilization only. Please seek professional veterinary care promptly.")

    return "\n".join(reply_lines)

def generate_chat_response(
    query: str,
    retrieved_chunks: List[Dict],
    conversation_history: List[Dict] = None,
    is_emergency: bool = False
) -> str:
    """
    Generates response using Google Gemini API if configured, or uses grounded fallback.
    """
    api_key = settings.GEMINI_API_KEY
    if not api_key or api_key == "your_gemini_api_key_here":
        # Grounded fallback mode
        return generate_grounded_fallback(query, retrieved_chunks, is_emergency)

    # Gemini API Call
    try:
        import google.generativeai as genai
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel(settings.LLM_MODEL or "gemini-1.5-flash")

        # Format context
        context_text = "\n\n".join([
            f"[Source: {c['document_title']}, Page {c['page']}, Section: {c.get('section', 'General')}]\n{c['content']}"
            for c in retrieved_chunks
        ]) if retrieved_chunks else "No specific veterinary handbook chunks found."

        # Format history
        history_text = ""
        if conversation_history:
            history_lines = []
            for msg in conversation_history[-4:]:
                role_label = "User" if msg["role"] == "user" else "Assistant"
                history_lines.append(f"{role_label}: {msg['content']}")
            history_text = "\nRecent Conversation History:\n" + "\n".join(history_lines) + "\n"

        prompt = f"""{SYSTEM_PROMPT}

{history_text}
VETERINARY KNOWLEDGE BASE EXCERPTS:
{context_text}

USER QUESTION:
{query}

Provide a structured, helpful, empathetic, and safety-first response grounded in the provided veterinary excerpts.
Include step-by-step instructions where applicable. If the context does not answer the question, state that clearly and advise seeing a veterinarian."""

        response = model.generate_content(prompt)
        if response and response.text:
            return response.text.strip()
    except Exception as e:
        print(f"[LLM Service] Gemini API call error: {e}. Falling back to grounded knowledge synthesis.")

    # Graceful fallback if API call fails
    return generate_grounded_fallback(query, retrieved_chunks, is_emergency)

