import re
import math
import numpy as np
from typing import List, Dict, Any

try:
    import torch
    from transformers import GPT2LMHeadModel, GPT2Tokenizer
    tokenizer = GPT2Tokenizer.from_pretrained('gpt2')
    model = GPT2LMHeadModel.from_pretrained('gpt2')
    model.eval()
    has_gpt2 = True
except Exception as e:
    print(f"Notice: GPT-2 model fallback mode: {e}")
    has_gpt2 = False

def calculate_perplexity_gpt2(text: str) -> float:
    if not has_gpt2 or not text.strip():
        return calculate_heuristic_perplexity(text)
        
    try:
        encodings = tokenizer(text, return_tensors='pt', truncation=True, max_length=512)
        input_ids = encodings.input_ids
        with torch.no_grad():
            outputs = model(input_ids, labels=input_ids)
            loss = outputs.loss
            return float(torch.exp(loss).item())
    except Exception:
        return calculate_heuristic_perplexity(text)

def calculate_heuristic_perplexity(text: str) -> float:
    # Heuristic statistical predictability score based on vocabulary variance & sentence structures
    words = re.findall(r'\b\w+\b', text.lower())
    if not words:
        return 50.0
    unique_ratio = len(set(words)) / len(words)
    avg_len = sum(len(w) for w in words) / len(words)
    # Natural human text has higher lexical variance and variable sentence structures
    base_ppl = 30.0 + (unique_ratio * 40.0) + (avg_len * 2.5)
    return round(float(base_ppl), 2)

def calculate_burstiness(paragraph_text: str) -> float:
    # Sentence length variance calculation (Burstiness)
    sentences = [s.strip() for s in re.split(r'[.!?]+', paragraph_text) if s.strip()]
    if len(sentences) <= 1:
        return 0.12
    lengths = [len(s.split()) for s in sentences]
    mean_len = np.mean(lengths)
    std_len = np.std(lengths)
    if mean_len == 0:
        return 0.0
    return round(float(std_len / mean_len), 3)

def analyze_ai_content(text: str) -> Dict[str, Any]:
    paragraphs = [p.strip() for p in text.split('\n\n') if len(p.strip().split()) >= 6]
    if not paragraphs:
        paragraphs = [p.strip() for p in text.split('\n') if len(p.strip().split()) >= 6]
    if not paragraphs:
        paragraphs = [text]

    paragraph_results = []
    elevated_count = 0
    medium_count = 0

    for idx, para in enumerate(paragraphs):
        ppl = calculate_perplexity_gpt2(para)
        burstiness = calculate_burstiness(para)
        
        # Lower perplexity (< 35) + lower burstiness (< 0.25) indicates more uniform/predictable text structure
        if ppl < 30.0 or (ppl < 42.0 and burstiness < 0.20):
            indicator = "Elevated"
            elevated_count += 1
        elif ppl < 60.0 or burstiness < 0.35:
            indicator = "Medium"
            medium_count += 1
        else:
            indicator = "Low"

        paragraph_results.append({
            "paragraphIndex": idx + 1,
            "text": para,
            "perplexity": round(ppl, 1),
            "burstiness": burstiness,
            "indicator": indicator
        })

    # Overall indicator
    total = len(paragraph_results)
    elevated_ratio = elevated_count / total if total > 0 else 0
    medium_ratio = medium_count / total if total > 0 else 0

    if elevated_ratio > 0.35:
        overall_indicator = "Elevated"
        overall_ai_score = round(70 + (elevated_ratio * 30), 1)
    elif (elevated_ratio + medium_ratio) > 0.40:
        overall_indicator = "Medium"
        overall_ai_score = round(50 + (medium_ratio * 30), 1)
    else:
        overall_indicator = "Low"
        overall_ai_score = round(20 + (elevated_ratio * 30), 1)

    return {
        "overallIndicator": overall_indicator,
        "aiContentScore": overall_ai_score,
        "paragraphs": paragraph_results
    }
