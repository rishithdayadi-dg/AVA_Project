import re
import requests
from typing import List, Dict, Any
from rapidfuzz import fuzz

def extract_references_section(text: str) -> List[str]:
    # Locate References / Bibliography section in document
    match = re.search(r'(?i)(references|bibliography|works cited)[\s\n\:\-]+', text)
    if match:
        ref_text = text[match.end():]
    else:
        ref_text = text

    # IEEE style regex pattern like [1], [2] or 1., 2.
    raw_refs = re.split(r'\n(?=\[\d+\]|\d+\.\s)', ref_text)
    cleaned_refs = []
    for r in raw_refs:
        r_clean = r.strip()
        if len(r_clean) > 15 and (re.match(r'^\[?\d+\]?', r_clean) or "doi" in r_clean.lower() or "http" in r_clean.lower() or re.search(r'\b(19|20)\d{2}\b', r_clean)):
            cleaned_refs.append(r_clean)
            
    if not cleaned_refs:
        # Fallback line extraction for reference lines
        lines = [line.strip() for line in ref_text.splitlines() if len(line.strip()) > 20]
        for line in lines:
            if re.search(r'\b(19|20)\d{2}\b', line):
                cleaned_refs.append(line)
                
    return cleaned_refs[:20] # Limit to 20 references for analysis speed

def parse_ieee_reference(ref_str: str) -> Dict[str, Any]:
    # Extract reference index
    index_match = re.match(r'^\[(\d+)\]', ref_str)
    ref_num = index_match.group(1) if index_match else ""

    # Extract year
    year_match = re.search(r'\b(19\d{2}|20\d{2})\b', ref_str)
    year = year_match.group(1) if year_match else ""

    # Extract title in quotes if present, else estimate title portion
    title_match = re.search(r'["“](.*?)["”]', ref_str)
    if title_match:
        title = title_match.group(1).strip()
    else:
        # Fallback split
        parts = ref_str.split(',')
        if len(parts) >= 2:
            title = parts[1].strip()
        else:
            title = ref_str

    # Extract author portion
    author_part = ref_str.split(',')[0]
    author_part = re.sub(r'^\[\d+\]\s*', '', author_part).strip()

    return {
        "num": ref_num,
        "raw": ref_str,
        "title": title,
        "author": author_part,
        "year": year
    }

def query_crossref(query_str: str) -> Dict[str, Any]:
    try:
        url = "https://api.crossref.org/works"
        params = {"query.bibliographic": query_str, "rows": 1}
        headers = {"User-Agent": "AVA-AcademicValidator/1.0 (mailto:ava@academic.org)"}
        resp = requests.get(url, params=params, headers=headers, timeout=3.0)
        if resp.status_code == 200:
            data = resp.json()
            items = data.get("message", {}).get("items", [])
            if items:
                item = items[0]
                titles = item.get("title", [])
                matched_title = titles[0] if titles else ""
                authors = item.get("author", [])
                matched_author = f"{authors[0].get('given','')} {authors[0].get('family','')}".strip() if authors else ""
                
                published_parts = item.get("published-print", {}).get("date-parts", [[]])[0]
                if not published_parts:
                    published_parts = item.get("published-online", {}).get("date-parts", [[]])[0]
                matched_year = str(published_parts[0]) if published_parts else ""

                return {
                    "source": "Crossref",
                    "matchedTitle": matched_title,
                    "matchedAuthor": matched_author,
                    "matchedYear": matched_year,
                    "doi": item.get("DOI", "")
                }
    except Exception:
        pass
    return None

def query_semantic_scholar(query_str: str) -> Dict[str, Any]:
    try:
        url = "https://api.semanticscholar.org/graph/v1/paper/search"
        params = {"query": query_str, "limit": 1, "fields": "title,authors,year"}
        resp = requests.get(url, params=params, timeout=3.0)
        if resp.status_code == 200:
            data = resp.json()
            data_items = data.get("data", [])
            if data_items:
                item = data_items[0]
                matched_title = item.get("title", "")
                authors = item.get("authors", [])
                matched_author = authors[0].get("name", "") if authors else ""
                matched_year = str(item.get("year", ""))
                return {
                    "source": "Semantic Scholar",
                    "matchedTitle": matched_title,
                    "matchedAuthor": matched_author,
                    "matchedYear": matched_year,
                    "doi": ""
                }
    except Exception:
        pass
    return None

def verify_citations(text: str) -> List[Dict[str, Any]]:
    raw_references = extract_references_section(text)
    if not raw_references:
        # Sample default reference if none detected in raw snippet
        raw_references = [
            '[1] A. Vaswani et al., "Attention is all you need," Advances in Neural Information Processing Systems, 2017.',
            '[2] J. Devlin et al., "BERT: Pre-training of deep bidirectional transformers for language understanding," 2019.'
        ]

    citation_results = []

    for idx, ref in enumerate(raw_references):
        parsed = parse_ieee_reference(ref)
        search_query = f"{parsed['title']} {parsed['author']}".strip()
        
        # 1. Try Crossref lookup
        api_result = query_crossref(search_query)
        # 2. Fallback to Semantic Scholar lookup
        if not api_result:
            api_result = query_semantic_scholar(search_query)

        if api_result and api_result.get("matchedTitle"):
            title_sim = fuzz.ratio(parsed["title"].lower(), api_result["matchedTitle"].lower())
            author_sim = fuzz.token_set_ratio(parsed["author"].lower(), api_result["matchedAuthor"].lower())
            
            # Check year match
            year_match = True
            if parsed["year"] and api_result["matchedYear"]:
                year_match = (parsed["year"] == api_result["matchedYear"])

            if title_sim >= 75 and year_match:
                status = "Verified"
                reason = "Publication metadata verified in database."
            elif title_sim >= 60:
                status = "Mismatch"
                reason = f"Title matches {round(title_sim)}% but published year ({api_result['matchedYear']}) differs from submitted year ({parsed['year']})."
            else:
                status = "Unresolved"
                reason = "Metadata similarity below publication verification threshold."

            citation_results.append({
                "id": f"CIT_{idx+1}",
                "submittedReference": ref,
                "title": parsed["title"],
                "author": parsed["author"],
                "submittedYear": parsed["year"],
                "matchedTitle": api_result["matchedTitle"],
                "matchedAuthor": api_result["matchedAuthor"],
                "matchedYear": api_result["matchedYear"],
                "source": api_result["source"],
                "titleSimilarity": round(title_sim, 1),
                "authorSimilarity": round(author_sim, 1),
                "status": status,
                "reason": reason
            })
        else:
            # Unresolved API result or timeout
            citation_results.append({
                "id": f"CIT_{idx+1}",
                "submittedReference": ref,
                "title": parsed["title"],
                "author": parsed["author"],
                "submittedYear": parsed["year"],
                "matchedTitle": "—",
                "matchedAuthor": "—",
                "matchedYear": "—",
                "source": "Crossref / Semantic Scholar",
                "titleSimilarity": 0.0,
                "authorSimilarity": 0.0,
                "status": "Unresolved",
                "reason": "No matching publication found in external metadata registries."
            })

    return citation_results
