import re
import numpy as np
from typing import List, Dict, Any
from sklearn.metrics.pairwise import cosine_similarity

try:
    from sentence_transformers import SentenceTransformer
    # Load lightweight MiniLM model
    embed_model = SentenceTransformer('all-MiniLM-L6-v2')
except Exception as e:
    print(f"Notice: SentenceTransformer fallback mode: {e}")
    embed_model = None

# Default academic reference corpus if custom database corpus is empty
DEFAULT_CORPUS = [
    {
        "id": "CORPUS_01",
        "title": "Deep Learning Techniques in Healthcare and Medical Imaging",
        "filename": "deep_learning_healthcare.pdf",
        "text": """Machine learning techniques are increasingly used in modern healthcare applications. Convolutional neural networks have achieved remarkable accuracy in detecting anomalies from magnetic resonance imaging and computed tomography scans. Automated diagnostic tools improve early detection rate for cardiovascular diseases and malignant neoplasms. However, deploying deep neural networks in clinical environments requires rigorous validation, privacy compliance, and interpretability of model outputs."""
    },
    {
        "id": "CORPUS_02",
        "title": "Natural Language Processing for Automated Literature Review",
        "filename": "nlp_academic_survey.pdf",
        "text": """Natural language processing models enable automated extraction of key findings, methodology comparisons, and citation graph analysis across thousands of scientific publications. Transformer architectures demonstrate high semantic representations for academic text summarization. Standard evaluation metrics like ROUGE and BLEU provide benchmark measurements for document synthesis quality."""
    },
    {
        "id": "CORPUS_03",
        "title": "Blockchain Protocol Benchmarks for Distributed Ledger Security",
        "filename": "blockchain_consensus_study.pdf",
        "text": """Distributed consensus algorithms ensure data integrity across untrusted network nodes. Proof of Work relies on computational energy consumption, whereas Proof of Stake selects validators proportional to cryptocurrency holdings. Cryptographic hashing functions guarantee tamper-proof ledger records."""
    }
]

def get_ngrams(text: str, n: int = 5) -> set:
    words = re.findall(r'\b\w+\b', text.lower())
    if len(words) < n:
        return set([' '.join(words)])
    return set(' '.join(words[i:i+n]) for i in range(len(words) - n + 1))

def jaccard_similarity(set1: set, set2: set) -> float:
    if not set1 or not set2:
        return 0.0
    intersection = len(set1.intersection(set2))
    union = len(set1.union(set2))
    return intersection / union if union > 0 else 0.0

def split_into_paragraphs(text: str) -> List[str]:
    paras = [p.strip() for p in text.split('\n\n') if len(p.strip().split()) >= 8]
    if not paras:
        paras = [p.strip() for p in text.split('\n') if len(p.strip().split()) >= 8]
    return paras if paras else [text]

def analyze_plagiarism(text: str, corpus_docs: List[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
    if not corpus_docs or len(corpus_docs) == 0:
        corpus_docs = DEFAULT_CORPUS
    else:
        # Combine custom corpus with default reference corpus
        corpus_docs = corpus_docs + DEFAULT_CORPUS

    paragraphs = split_into_paragraphs(text)
    matches = []

    for idx, para in enumerate(paragraphs):
        para_ngrams = get_ngrams(para, n=5)
        
        # Calculate embeddings if sentence transformer is available
        para_embed = None
        if embed_model:
            try:
                para_embed = embed_model.encode([para])
            except Exception:
                para_embed = None

        for c_doc in corpus_docs:
            c_text = c_doc.get("text", "")
            if not c_text:
                continue

            c_ngrams = get_ngrams(c_text, n=5)
            ngram_sim = jaccard_similarity(para_ngrams, c_ngrams)
            
            # Semantic cosine similarity
            semantic_sim = 0.0
            if embed_model and para_embed is not None:
                try:
                    c_embed = embed_model.encode([c_text])
                    semantic_sim = float(cosine_similarity(para_embed, c_embed)[0][0])
                except Exception:
                    semantic_sim = 0.0
            else:
                # Word-overlap semantic fallback
                c_words = set(re.findall(r'\b\w+\b', c_text.lower()))
                p_words = set(re.findall(r'\b\w+\b', para.lower()))
                if p_words and c_words:
                    semantic_sim = len(p_words.intersection(c_words)) / max(len(p_words), 1)

            # Match criteria threshold
            if ngram_sim > 0.15 or semantic_sim > 0.70:
                matches.append({
                    "id": f"MATCH_{len(matches)+1}",
                    "paragraphIndex": idx + 1,
                    "submittedPassage": para,
                    "matchedSource": c_text[:250] + "...",
                    "sourceTitle": c_doc.get("title", c_doc.get("filename", "Reference Document")),
                    "ngramSimilarity": round(ngram_sim * 100, 1),
                    "semanticSimilarity": round(semantic_sim * 100, 1),
                    "matchScore": round(max(ngram_sim * 100, semantic_sim * 100), 1)
                })

    return matches
