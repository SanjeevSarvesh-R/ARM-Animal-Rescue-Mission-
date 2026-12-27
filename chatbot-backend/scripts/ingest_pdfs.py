"""
PDF Ingestion & Vector Indexing Script for ARM Dog & Cat First-Aid Chatbot.
Extracts text from PDF documents in knowledge_base/pdfs/, segments into overlapping chunks,
attaches rich metadata (title, page, section, species), and creates a persistent vector index.
"""
import os
import re
import json
import math
from collections import Counter

# Document metadata definitions
DOC_TITLES = {
    "Wholistic_Paws_Pet_First_Aid_Handbook.pdf": "Basic Pet First Aid and Disaster Preparedness Handbook",
}

def extract_text_from_pdf(pdf_path):
    """
    Extracts text per page from PDF using PyMuPDF (fitz) or fallback reader.
    Returns a list of dicts: [{"page": 1, "text": "..."}]
    """
    pages = []
    # 1. Try PyMuPDF
    try:
        import fitz
        doc = fitz.open(pdf_path)
        for page_num in range(len(doc)):
            page = doc[page_num]
            text = page.get_text()
            if text and text.strip():
                pages.append({"page": page_num + 1, "text": text.strip()})
        doc.close()
        if pages:
            return pages
    except ImportError:
        pass
    except Exception as e:
        print(f"[Warning] fitz error on {pdf_path}: {e}")

    # 2. Check for companion handbook_pages.json
    base_dir = os.path.dirname(pdf_path)
    json_companion = os.path.join(base_dir, "handbook_pages.json")
    if os.path.exists(json_companion):
        try:
            with open(json_companion, "r", encoding="utf-8") as f:
                data = json.load(f)
                return [{"page": p["page"], "text": p["text"], "title": p.get("title"), "section": p.get("section"), "species": p.get("species")} for p in data]
        except Exception as e:
            print(f"[Warning] Companion json read error: {e}")

    # 3. Simple text stream extraction from PDF
    try:
        with open(pdf_path, "rb") as f:
            content = f.read().decode('latin1', 'ignore')
        # Extract content between BT and ET
        stream_matches = re.findall(r'BT(.*?)ET', content, re.DOTALL)
        if stream_matches:
            for idx, sm in enumerate(stream_matches):
                # find text in parentheses
                text_items = re.findall(r'\((.*?)\)', sm)
                page_text = " ".join(text_items).replace('\\(', '(').replace('\\)', ')')
                if page_text.strip():
                    pages.append({"page": idx + 1, "text": page_text.strip()})
    except Exception as e:
        print(f"[Warning] Basic PDF extractor error: {e}")

    return pages

def detect_species(text):
    """Detect if chunk applies to DOG, CAT, or BOTH."""
    lower = text.lower()
    has_dog = "dog" in lower or "puppy" in lower or "canine" in lower or "pup" in lower
    has_cat = "cat" in lower or "kitten" in lower or "feline" in lower or "kitty" in lower
    if has_dog and has_cat:
        return "BOTH"
    elif has_dog:
        return "DOG"
    elif has_cat:
        return "CAT"
    return "BOTH"

def detect_section(page_num, text):
    """Determine topic section based on page numbers and text content."""
    lower = text.lower()
    if page_num == 3 or "vital signs" in lower or "pulse" in lower:
        return "Vital Signs & Emergency Contacts"
    elif page_num in (4, 5) or "restraint" in lower or "muzzle" in lower:
        return "Restraint & Handling Methods"
    elif "abrasion" in lower or "wound" in lower or "laceration" in lower or "cut" in lower:
        return "Wounds, Cuts & Abrasions"
    elif "birthing" in lower or "dystocia" in lower:
        return "Birthing & Dystocia"
    elif "bleeding" in lower or "tourniquet" in lower or "hemorrhage" in lower:
        return "Bleeding & Hemorrhage Control"
    elif "bloat" in lower or "volvulus" in lower:
        return "Bloat (GDV) Emergency"
    elif "burn" in lower:
        return "Burns & Scalds"
    elif "choking" in lower:
        return "Choking & Airway Obstruction"
    elif "c.p.r" in lower or "cpr" in lower or "resuscitation" in lower:
        return "CPR & Cardiac Arrest"
    elif "fracture" in lower or "splint" in lower:
        return "Fractures & Broken Bones"
    elif "heatstroke" in lower or "temperature" in lower and "106" in lower:
        return "Heatstroke & Hyperthermia"
    elif "poison" in lower or "toxic" in lower or "ingested" in lower:
        return "Poisoning & Toxicity"
    elif "seizure" in lower:
        return "Seizures & Convulsions"
    elif "shock" in lower:
        return "Shock & Trauma"
    elif "urinary" in lower or "litter box" in lower:
        return "Urinary Tract Emergency"
    elif "vomit" in lower:
        return "Vomiting & GI Distress"
    elif "bandage" in lower or "vetwrap" in lower or "telfa" in lower:
        return "Bandaging Techniques"
    elif "first aid kit" in lower:
        return "Pet First Aid Kit Checklist"
    elif "disaster" in lower or "evacuation" in lower or "tornado" in lower:
        return "Disaster & Emergency Preparedness"
    elif "travel" in lower or "car" in lower:
        return "Travel & Vehicle Safety"
    elif "acupressure" in lower or "gv 26" in lower:
        return "Acupressure & Calming"
    return "General Pet First Aid"

def chunk_page_text(page_info, filename, doc_title, target_chunk_size=320, overlap=40):
    """
    Splits page text into coherent overlapping chunks with preserved metadata.
    """
    text = page_info["text"]
    page_num = page_info["page"]
    words = text.split()
    
    if len(words) <= target_chunk_size + overlap:
        species = page_info.get("species") or detect_species(text)
        section = page_info.get("section") or detect_section(page_num, text)
        return [{
            "chunk_id": f"{filename}_p{page_num}_c1",
            "document_title": doc_title,
            "filename": filename,
            "page": page_num,
            "section": section,
            "species": species,
            "content": text.strip(),
            "word_count": len(words)
        }]

    chunks = []
    chunk_idx = 1
    start = 0
    while start < len(words):
        end = min(start + target_chunk_size, len(words))
        chunk_words = words[start:end]
        chunk_text = " ".join(chunk_words)
        species = detect_species(chunk_text)
        section = detect_section(page_num, chunk_text)

        chunks.append({
            "chunk_id": f"{filename}_p{page_num}_c{chunk_idx}",
            "document_title": doc_title,
            "filename": filename,
            "page": page_num,
            "section": section,
            "species": species,
            "content": chunk_text.strip(),
            "word_count": len(chunk_words)
        })
        chunk_idx += 1
        if end >= len(words):
            break
        start += target_chunk_size - overlap

    return chunks

def stem_token(word):
    """Simple rule-based suffix stemming for medical/emergency pet terms."""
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

def tokenize(text):
    """Simple lowercase alphanumeric tokenizer with stopword filter and suffix stemming."""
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
            result.append(stem_token(t))
    return result

def build_vector_index(chunks):
    """
    Computes TF-IDF vector index over chunks for fast, offline cosine similarity retrieval.
    """
    doc_freqs = Counter()
    chunk_tokens = []
    
    for c in chunks:
        # Boost title and section words
        text_boosted = f"{c['document_title']} {c['section']} {c['species']} {c['content']}"
        toks = tokenize(text_boosted)
        chunk_tokens.append(toks)
        unique_toks = set(toks)
        for t in unique_toks:
            doc_freqs[t] += 1

    total_chunks = len(chunks)
    idf = {}
    for term, df in doc_freqs.items():
        idf[term] = math.log((total_chunks + 1) / (df + 1)) + 1.0

    chunk_vectors = []
    for toks in chunk_tokens:
        tf = Counter(toks)
        vec = {}
        norm_sq = 0.0
        for t, count in tf.items():
            weight = (1.0 + math.log(count)) * idf.get(t, 1.0)
            vec[t] = weight
            norm_sq += weight * weight
        norm = math.sqrt(norm_sq) if norm_sq > 0 else 1.0
        # Normalize
        norm_vec = {t: w / norm for t, w in vec.items()}
        chunk_vectors.append(norm_vec)

    return {
        "idf": idf,
        "total_chunks": total_chunks,
        "chunk_vectors": chunk_vectors
    }

def run_ingestion():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    pdfs_dir = os.path.join(base_dir, "knowledge_base", "pdfs")
    processed_dir = os.path.join(base_dir, "knowledge_base", "processed")
    os.makedirs(processed_dir, exist_ok=True)

    chunks_path = os.path.join(processed_dir, "chunks.json")
    index_path = os.path.join(processed_dir, "vector_index.json")

    print(f"[*] Scanning knowledge_base directory: {pdfs_dir}")
    if not os.path.exists(pdfs_dir):
        print(f"[!] PDFs directory does not exist: {pdfs_dir}")
        return

    all_chunks = []
    files = [f for f in os.listdir(pdfs_dir) if f.lower().endswith(".pdf")]

    if not files:
        print("[!] No PDF files found in knowledge_base/pdfs.")
        # Check if handbook_pages.json exists
        json_file = os.path.join(pdfs_dir, "handbook_pages.json")
        if os.path.exists(json_file):
            print("[*] Found handbook_pages.json, indexing directly...")
            files = ["Wholistic_Paws_Pet_First_Aid_Handbook.pdf"]

    for fname in files:
        fpath = os.path.join(pdfs_dir, fname)
        title = DOC_TITLES.get(fname, fname.replace(".pdf", "").replace("_", " "))
        print(f"[*] Processing: {fname} ('{title}')")
        pages = extract_text_from_pdf(fpath)
        print(f"    -> Extracted {len(pages)} pages.")

        doc_chunk_count = 0
        for p in pages:
            chunks = chunk_page_text(p, fname, title)
            all_chunks.extend(chunks)
            doc_chunk_count += len(chunks)
        print(f"    -> Created {doc_chunk_count} chunks.")

    print(f"[*] Total indexed chunks across all documents: {len(all_chunks)}")
    
    # Save chunks
    with open(chunks_path, "w", encoding="utf-8") as f:
        json.dump(all_chunks, f, indent=2, ensure_ascii=False)
    print(f"[OK] Saved chunks to {chunks_path}")

    # Build vector index
    vector_index = build_vector_index(all_chunks)
    with open(index_path, "w", encoding="utf-8") as f:
        json.dump(vector_index, f, indent=2)
    print(f"[OK] Saved vector index to {index_path}")
    print("[SUCCESS] PDF Ingestion & Indexing completed successfully!")

if __name__ == "__main__":
    run_ingestion()
