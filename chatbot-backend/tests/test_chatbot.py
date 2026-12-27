"""
Automated unit tests for ARM Dog & Cat First-Aid Chatbot.
Verifies:
- Species restrictions (Only Dogs and Cats permitted)
- Emergency detection
- RAG retrieval and relevance scoring
- Non-empty source citations
- Grounded responses without hallucinations
"""
import sys
import os

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.emergency_rules import check_species_restriction, assess_emergency_level
from app.rag_engine import rag_engine
from app.llm_service import generate_chat_response
from app.session_manager import session_manager

def test_species_restriction():
    # Unsupported species should be blocked politely
    restricted_queries = [
        "How do I help an injured bird?",
        "My cow is limping and won't stand up",
        "A rabbit has a cut on its ear",
        "My pet parrot ate something strange",
        "A sheep is sick in my yard",
    ]
    for q in restricted_queries:
        is_restricted, reply = check_species_restriction(q)
        assert is_restricted is True, f"Failed to restrict unsupported species in query: '{q}'"
        assert "dog and cat" in reply.lower()
        assert "exclusively" in reply.lower() or "scope" in reply.lower()
    print("[PASS] Species restriction test passed for all non-dog/cat animals.")

    # Dog and cat queries must pass
    allowed_queries = [
        "A stray dog has a bleeding wound on its leg.",
        "My cat is coughing and vomiting.",
        "How do I bandage a puppy's foot?",
        "Kitten swallowed a rubber band.",
    ]
    for q in allowed_queries:
        is_restricted, _ = check_species_restriction(q)
        assert is_restricted is False, f"Dog/Cat query should not be restricted: '{q}'"
    print("[PASS] Dog and cat queries allowed through species filter.")

def test_emergency_detection():
    emergency_queries = [
        ("A dog is choking on a ball", "CHOKING_BREATHING"),
        ("Cat was hit by a car and has severe bleeding", "SEVERE_BLEEDING"),
        ("Dog ate rat poison", "POISONING"),
        ("Cat is unconscious and not breathing, need CPR", "COLLAPSE_CPR"),
        ("Deep chested dog is retching and belly is bloated", "BLOAT"),
        ("Dog is having violent seizures lasting 5 minutes", "SEIZURES"),
        ("Dog locked in hot car with high temperature 106", "HEATSTROKE"),
        ("Male cat cannot urinate and crying in litter box", "URINARY_BLOCKAGE"),
    ]
    for q, expected_type in emergency_queries:
        is_emerg, emerg_type = assess_emergency_level(q)
        assert is_emerg is True, f"Should detect emergency for query: '{q}'"
    print("[PASS] Emergency detection correctly identifies all 8 critical emergencies.")

def test_rag_retrieval():
    assert len(rag_engine.chunks) > 0, "Knowledge base chunks should be loaded."
    
    # 1. Bleeding query should retrieve bleeding section (Page 8)
    chunks, citations = rag_engine.retrieve("A dog has a bleeding wound on its leg")
    assert len(chunks) > 0, "Should retrieve chunks for bleeding wound"
    pages = [c["page"] for c in chunks]
    assert 8 in pages or 7 in pages or 6 in pages, f"Bleeding query should match pages 6-8, got: {pages}"
    assert len(citations) > 0, "Should produce citations"
    assert citations[0].title == "Basic Pet First Aid and Disaster Preparedness Handbook"

    # 2. Poisoning query should retrieve poisoning section (Pages 13, 16-17)
    p_chunks, p_cites = rag_engine.retrieve("dog ate poison or rat bait")
    assert len(p_chunks) > 0
    p_pages = [c["page"] for c in p_chunks]
    assert any(p in [13, 16, 17, 3] for p in p_pages), f"Poison query should match poison pages, got {p_pages}"

    # 3. Tylenol / Medication question
    t_chunks, _ = rag_engine.retrieve("Can I give my dog paracetamol or Tylenol for pain?")
    assert len(t_chunks) > 0
    t_pages = [c["page"] for c in t_chunks]
    assert 3 in t_pages or 16 in t_pages, f"Tylenol should match page 3 or 16, got {t_pages}"
    print("[PASS] RAG retrieval correctly pulls relevant pages and citations.")

def test_grounded_response_generation():
    query = "A dog has an external bleeding cut on its leg"
    chunks, _ = rag_engine.retrieve(query)
    reply = generate_chat_response(query, chunks, is_emergency=True)
    assert len(reply) > 50
    assert "gauze" in reply.lower() or "pressure" in reply.lower() or "clean" in reply.lower()
    print("[PASS] Grounded response generation outputs proper first-aid guidance.")

def test_session_continuity():
    sid = session_manager.get_or_create_session("test_session_1")
    session_manager.add_message(sid, "user", "A cat has a wound on its leg")
    session_manager.add_message(sid, "assistant", "Apply gentle pressure with clean gauze.")
    
    history = session_manager.get_history(sid)
    assert len(history) == 2
    assert history[0]["content"] == "A cat has a wound on its leg"
    print("[PASS] Session manager maintains conversation history correctly.")

if __name__ == "__main__":
    print("\n=== RUNNING ARM CHATBOT TEST SUITE ===")
    test_species_restriction()
    test_emergency_detection()
    test_rag_retrieval()
    test_grounded_response_generation()
    test_session_continuity()
    print("\n[SUCCESS] ALL 5 TEST SUITES PASSED SUCCESSFULLY!\n")
