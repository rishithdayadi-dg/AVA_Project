from typing import List, Dict, Any

def calculate_overall_scoring(
    plagiarism_matches: List[Dict[str, Any]],
    ai_result: Dict[str, Any],
    citation_results: List[Dict[str, Any]],
    weights: Dict[str, int]
) -> Dict[str, Any]:

    w_orig = weights.get("originality", 40)
    w_ai = weights.get("ai", 30)
    w_cit = weights.get("citation", 30)

    # 1. Originality Score calculation (Higher is better originality)
    if plagiarism_matches:
        max_sim = max(m.get("matchScore", 0) for m in plagiarism_matches)
        avg_sim = sum(m.get("matchScore", 0) for m in plagiarism_matches) / len(plagiarism_matches)
        orig_penalty = (max_sim * 0.7) + (avg_sim * 0.3)
        originality_score = max(10.0, round(100.0 - orig_penalty, 1))
    else:
        originality_score = 96.0

    # 2. AI Score calculation (Higher score means more original/human writing)
    raw_ai_indicator_score = ai_result.get("aiContentScore", 25.0)
    ai_validation_score = max(15.0, round(100.0 - raw_ai_indicator_score, 1))

    # 3. Citation Score calculation (Percentage verified)
    if citation_results:
        verified_cnt = sum(1 for c in citation_results if c.get("status") == "Verified")
        citation_score = round((verified_cnt / len(citation_results)) * 100.0, 1)
    else:
        citation_score = 90.0

    # 4. Overall Weighted Score
    overall = (originality_score * (w_orig / 100.0)) + \
              (ai_validation_score * (w_ai / 100.0)) + \
              (citation_score * (w_cit / 100.0))
    overall_score = round(overall, 1)

    # Compile Evidence Items
    evidence_list = []

    # Plagiarism evidence
    for m in plagiarism_matches:
        if m.get("matchScore", 0) > 20:
            evidence_list.append({
                "id": f"EVD_PLAG_{m['id']}",
                "type": "Originality",
                "severity": "High" if m.get("matchScore", 0) > 60 else "Medium",
                "title": f"Similarity match with '{m.get('sourceTitle')}'",
                "description": f"Passage in paragraph {m.get('paragraphIndex')} shows {m.get('semanticSimilarity')}% semantic similarity.",
                "passage": m.get("submittedPassage"),
                "matchedSource": m.get("matchedSource"),
                "score": m.get("matchScore")
            })

    # AI Detection evidence
    for p in ai_result.get("paragraphs", []):
        if p.get("indicator") == "Elevated":
            evidence_list.append({
                "id": f"EVD_AI_{p['paragraphIndex']}",
                "type": "AI Content Indicator",
                "severity": "Medium",
                "title": f"Elevated predictability in Paragraph {p['paragraphIndex']}",
                "description": f"Perplexity ({p.get('perplexity')}) and burstiness ({p.get('burstiness')}) indicate uniform language structure.",
                "passage": p.get("text"),
                "score": p.get("perplexity")
            })

    # Citation evidence
    for c in citation_results:
        if c.get("status") in ["Mismatch", "Unresolved"]:
            evidence_list.append({
                "id": f"EVD_CIT_{c['id']}",
                "type": "Citation Issue",
                "severity": "High" if c.get("status") == "Mismatch" else "Medium",
                "title": f"Citation {c.get('status')}: {c.get('title')}",
                "description": c.get("reason"),
                "passage": c.get("submittedReference"),
                "score": c.get("titleSimilarity")
            })

    return {
        "scores": {
            "overall": overall_score,
            "originality": originality_score,
            "ai": ai_validation_score,
            "aiIndicator": ai_result.get("overallIndicator", "Low"),
            "citation": citation_score
        },
        "evidenceList": evidence_list
    }
