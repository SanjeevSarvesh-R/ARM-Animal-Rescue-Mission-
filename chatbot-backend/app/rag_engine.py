"""
RAG Engine for ARM Chatbot.
Loads indexed knowledge base chunks and vector index, performs similarity search,
applies relevance thresholds, and formats grounded context with verified citations.
"""
import os
import json
import math
import re
from typing import List, Dict, Tuple
from collections import Counter
from .config import settings
from .schemas import SourceCitation

class RAGEngine:
    def __init__(self):
        self.chunks: List[Dict] = []
        self.vector_index: Dict = {}
        self.is_loaded: bool = False
        self._load_knowledge_base()

    def _load_knowledge_base(self):
        chunks_path = settings.CHUNKS_PATH
        index_path = settings.VECTOR_INDEX_PATH

        if not os.path.exists(chunks_path) or not os.path.exists(index_path):
            print(f"[RAG] Warning: Knowledge base files not found at {chunks_path}. Running ingestion...")
            from ..scripts.ingest_pdfs import run_ingestion
            run_ingestion()

        try:
            with open(chunks_path, "r", encoding="utf-8") as f:
                self.chunks = json.load(f)
            with open(index_path, "r", encoding="utf-8") as f:
                self.vector_index = json.load(f)
            self.is_loaded = True
            print(f"[RAG] Loaded {len(self.chunks)} chunks and vector index successfully.")
        except Exception as e:
            print(f"[RAG] Error loading knowledge base: {e}")
            self.chunks = []
            self.vector_index = {}
            self.is_loaded = False

    def _stem_token(self, word: str) -> str:
        w = word.lower()
        if len(w) <= 3:
            return w
        for suffix, repl in [
            ("ations", "at"), ("ation", "at"), ("ingly", ""), ("ing", ""),
            ("ment", ""), ("ness", ""), ("ies", "y"), ("es", ""), ("ed", ""),
            ("ers", ""), ("er", ""), ("s", "")
        ]:
            if w.endswith(suffix) and len(w) - len(suffix) >= 3:
                return w[:-len(suffix)] + repl
        return w

    def _tokenize(self, text: str) -> List[str]:
        stopwords = {
            "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "aren't",
            "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", "can",
            "cannot", "could", "did", "do", "does", "doing", "down", "during", "each", "few", "for", "from",
            "further", "had", "has", "have", "having", "he", "her", "here", "hers", "herself", "him", "himself",
            "his", "how", "i", "if", "in", "into", "is", "it", "its", "itself", "let's", "me", "more", "most",
            "my", "myself", "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other", "ought", "our",
            "ours", "ourselves", "out", "over", "own", "same", "she", "should", "so", "some", "such", "than", "that",
            "the", "their", "theirs", "them", "themselves", "then", "there", "these", "they", "this", "those",
            "through", "to", "too", "under", "until", "up", "very", "was", "we", "were", "what", "when", "where",
            "which", "while", "who", "whom", "why", "with", "would", "you", "your", "yours", "yourself"
        }
        raw_tokens = re.findall(r'[a-z0-9]+', text.lower())
        result = []
        for t in raw_tokens:
            if len(t) > 1 and t not in stopwords:
                result.append(self._stem_token(t))
        return result

    def _query_to_vector(self, query: str) -> Dict[str, float]:
        tokens = self._tokenize(query)
        if not tokens:
            return {}
        idf_dict = self.vector_index.get("idf", {})
        tf = Counter(tokens)
        vec = {}
        norm_sq = 0.0
        for t, count in tf.items():
            idf_val = idf_dict.get(t, 2.5)  # Default fallback idf for unseen terms
            weight = (1.0 + math.log(count)) * idf_val
            vec[t] = weight
            norm_sq += weight * weight
        norm = math.sqrt(norm_sq) if norm_sq > 0 else 1.0
        return {t: w / norm for t, w in vec.items()}

    def retrieve(self, query: str, top_k: int = None, threshold: float = None) -> Tuple[List[Dict], List[SourceCitation]]:
        """
        Retrieves top-k relevant chunks exceeding similarity threshold.
        Returns (retrieved_chunks, deduplicated_citations).
        """
        if not self.is_loaded or not self.chunks:
            self._load_knowledge_base()
            if not self.chunks:
                return [], []

        k = top_k or settings.TOP_K_CHUNKS
        min_sim = threshold if threshold is not None else settings.SIMILARITY_THRESHOLD

        q_vec = self._query_to_vector(query)
        if not q_vec:
            return [], []

        chunk_vectors = self.vector_index.get("chunk_vectors", [])
        scores = []

        q_lower = query.lower()
        is_dog_query = "dog" in q_lower or "puppy" in q_lower or "canine" in q_lower
        is_cat_query = "cat" in q_lower or "kitten" in q_lower or "feline" in q_lower

        for idx, doc_vec in enumerate(chunk_vectors):
            dot_product = 0.0
            for term, q_w in q_vec.items():
                if term in doc_vec:
                    dot_product += q_w * doc_vec[term]

            chunk_meta = self.chunks[idx]
            # Species relevance weighting
            if is_dog_query and chunk_meta.get("species") == "DOG":
                dot_product *= 1.15
            elif is_cat_query and chunk_meta.get("species") == "CAT":
                dot_product *= 1.15
            elif is_dog_query and chunk_meta.get("species") == "CAT":
                dot_product *= 0.85
            elif is_cat_query and chunk_meta.get("species") == "DOG":
                dot_product *= 0.85

            if dot_product >= min_sim:
                scores.append((dot_product, idx))

        scores.sort(key=lambda x: x[0], reverse=True)
        top_matches = scores[:k]

        matched_chunks = []
        citations_seen = set()
        dedup_citations: List[SourceCitation] = []

        for score, idx in top_matches:
            c = self.chunks[idx]
            matched_chunks.append({**c, "similarity_score": round(score, 4)})
            
            cite_key = (c["document_title"], c["page"])
            if cite_key not in citations_seen:
                citations_seen.add(cite_key)
                dedup_citations.append(
                    SourceCitation(
                        title=c["document_title"],
                        page=c["page"],
                        section=c.get("section"),
                        species=c.get("species")
                    )
                )

        return matched_chunks, dedup_citations

    def format_context_for_prompt(self, chunks: List[Dict]) -> str:
        """
        Formats retrieved chunks into clean markdown context for the LLM.
        """
        if not chunks:
            return "No directly matching sections found in the veterinary handbook."

        formatted_parts = []
        for i, c in enumerate(chunks, 1):
            formatted_parts.append(
                f"### [Reference {i}] {c['document_title']} (Page {c['page']})\n"
                f"Topic: {c.get('section', 'General')} | Species: {c.get('species', 'BOTH')}\n"
                f"{c['content']}"
            )
        return "\n\n".join(formatted_parts)

rag_engine = RAGEngine()
