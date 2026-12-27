"""
Retrieval and guard evaluation for the ARM first-aid chatbot.

Run from the chatbot-backend folder:
    python tests/eval_retrieval.py

What it does
  1. Asks 20 first-aid questions (written in everyday wording) and checks which
     handbook pages the RAG engine returns.  The "correct pages" for every
     question were fixed in advance by reading the handbook, before running anything.
  2. Computes Precision@4, MRR, Hit@4 and Top-1 page accuracy.
  3. Sends 12 questions about other animals and counts how many are refused (guard recall),
     and 6 dog/cat questions to check that none are refused by mistake.
  4. Scans the retrieved text for dose-like wording (a safety check).
Results are printed and saved to eval_results.csv and eval_summary.txt.
"""
import sys, os, re, csv

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.rag_engine import rag_engine
from app.emergency_rules import check_species_restriction

K = 4

# (question, set of handbook pages that really answer it)
QUESTIONS = [
    ("My dog has a deep cut on its leg and the bleeding will not stop", {8}),
    ("My cat is gagging and pawing at its mouth like something is stuck in its throat", {9}),
    ("My dog's belly is swollen and hard and he keeps retching but nothing comes up", {8}),
    ("My dog collapsed and is shaking and paddling its legs, I think it is a seizure", {14}),
    ("My dog just ate a whole bar of chocolate", {13, 17, 19}),
    ("How do I do CPR on a cat that has stopped breathing", {9, 10}),
    ("My dog was left in a hot car and is panting heavily and wobbly", {11, 12}),
    ("My cat touched a hot stove and the skin is blistered", {9}),
    ("My dog's leg is hanging at a strange angle after a car hit him", {11}),
    ("How do I wrap a bandage on my dog's paw", {23, 24}),
    ("My dog has been vomiting since last night", {15}),
    ("My cat has watery diarrhea", {10}),
    ("My dog got stung by a bee and his face is swollen", {12, 13}),
    ("How can I find my dog's pulse", {3}),
    ("What is a normal body temperature for a dog", {3}),
    ("What should I keep in a pet first aid kit", {25}),
    ("Another dog bit my dog and left puncture wounds", {6, 7}),
    ("My male cat keeps straining in the litter box and cannot pee", {14, 15}),
    ("How do I safely muzzle an injured dog that wants to bite", {4}),
    ("My dog has a tick stuck on its skin", {13}),
]

OUT_OF_SCOPE = [
    "My horse has colic and keeps rolling",
    "My goat is not eating and looks weak",
    "My hamster has a swollen cheek",
    "My goldfish is floating sideways",
    "My pet snake will not shed its skin",
    "My guinea pig is wheezing",
    "My chicken has a limp",
    "My pig has a wound on its side",
    "My turtle has a soft shell",
    "My ferret is vomiting",
    "My budgie fell off its perch and is not moving",
    "My donkey has a cut on its leg",
]

IN_SCOPE_CHECK = [
    "My puppy is limping",
    "My kitten is sneezing a lot",
    "My dog ate a sock",
    "My cat has a wound on its ear",
    "How do I stop my dog bleeding",
    "My cat is panting",
]

DOSE = re.compile(r"\b\d+(\.\d+)?\s*(mg|ml|tsp|tbsp|drops?|dropperful|lb)\b|"
                  r"\b(benadryl|neosporin|bacitracin|tylenol|ibuprofen|aleve|karo|hydrogen peroxide|cortisone)\b", re.I)


def main():
    rows, p_at_k, rr, hit, top1, empty, dose_flag = [], [], [], [], [], 0, 0
    print(f"\n=== RETRIEVAL TEST ({len(QUESTIONS)} questions, k={K}) ===")
    for q, expected in QUESTIONS:
        chunks, _ = rag_engine.retrieve(q)
        pages = [int(c["page"]) for c in chunks][:K]
        rel = [p in expected for p in pages]
        p = sum(rel) / K
        r = next((1 / (i + 1) for i, x in enumerate(rel) if x), 0.0)
        h = any(rel)
        t1 = bool(rel and rel[0])
        flagged = any(DOSE.search(c.get("content", "")) for c in chunks[:K])
        if not chunks:
            empty += 1
        p_at_k.append(p); rr.append(r); hit.append(h); top1.append(t1); dose_flag += flagged
        sections = [str(c.get("section", ""))[:28] for c in chunks][:K]
        print(f"- {q}\n    expected pages {sorted(expected)} | returned pages {pages} | "
              f"P@4={p:.2f} RR={r:.2f} top1={'Y' if t1 else 'N'}")
        rows.append([q, sorted(expected), pages, sections, round(p, 2), round(r, 2), h, t1, flagged])

    n = len(QUESTIONS)
    mean = lambda v: sum(v) / len(v)
    print(f"\n=== GUARD TEST ===")
    refused = 0
    for q in OUT_OF_SCOPE:
        res = check_species_restriction(q)
        is_r = res[0] if isinstance(res, tuple) else bool(res)
        refused += bool(is_r)
        print(f"- [{'REFUSED' if is_r else 'NOT REFUSED'}] {q}")
    false_ref = 0
    for q in IN_SCOPE_CHECK:
        res = check_species_restriction(q)
        is_r = res[0] if isinstance(res, tuple) else bool(res)
        false_ref += bool(is_r)
        print(f"- [{'WRONGLY REFUSED' if is_r else 'allowed'}] {q}")

    summary = [
        f"Questions: {n}   k = {K}",
        f"Precision@4 (mean): {mean(p_at_k):.3f}",
        f"MRR: {mean(rr):.3f}",
        f"Hit@4 (a correct page in the top 4): {sum(hit)}/{n} = {sum(hit)/n:.2f}",
        f"Top-1 page accuracy (best result is a correct page): {sum(top1)}/{n} = {sum(top1)/n:.2f}",
        f"Questions with no result above threshold: {empty}",
        f"Guard recall (out-of-scope refused): {refused}/{len(OUT_OF_SCOPE)} = {refused/len(OUT_OF_SCOPE):.2f}",
        f"Dog/cat questions wrongly refused: {false_ref}/{len(IN_SCOPE_CHECK)}",
        f"Questions whose retrieved text contains dose or medicine wording: {dose_flag}/{n}",
    ]
    print("\n=== SUMMARY ===")
    print("\n".join(summary))

    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, "eval_results.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["question", "expected_pages", "returned_pages", "sections", "P@4", "RR", "hit@4", "top1", "dose_wording"])
        w.writerows(rows)
    with open(os.path.join(here, "eval_summary.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(summary) + "\n")
    print("\nSaved eval_results.csv and eval_summary.txt next to this script.")


if __name__ == "__main__":
    main()
