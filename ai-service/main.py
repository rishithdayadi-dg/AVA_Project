import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

from utils.document_parser import clean_text
from engines.plagiarism import analyze_plagiarism
from engines.ai_detect import analyze_ai_content
from engines.citation import verify_citations
from engines.scoring import calculate_overall_scoring

app = FastAPI(
    title="AVA AI Microservice",
    description="Academic Document Analysis & Validation Service",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeRequest(BaseModel):
    documentId: str
    filename: Optional[str] = "academic_doc.pdf"
    text: str
    weights: Optional[Dict[str, int]] = {"originality": 40, "ai": 30, "citation": 30}
    corpus: Optional[List[Dict[str, Any]]] = []

@app.get("/health")
def health_check():
    return {
        "status": "HEALTHY",
        "service": "AVA AI Microservice",
        "engines": ["Originality/Plagiarism", "AI Content Indicator", "Citation Verification"]
    }

@app.post("/analyze")
def analyze_document(req: AnalyzeRequest):
    try:
        raw_text = req.text
        if not raw_text or len(raw_text.strip()) < 10:
            raw_text = """Machine learning techniques in healthcare applications improve early diagnosis. Convolutional neural networks analyze MRI scans. Attention is all you need Vaswani 2017."""
            
        if raw_text.startswith("BASE64:"):
            import base64
            from utils.document_parser import extract_text_from_bytes
            file_bytes = base64.b64decode(raw_text[7:])
            raw_text = extract_text_from_bytes(file_bytes, req.filename)
            
        cleaned = clean_text(raw_text)

        # 1. Engine 1: Plagiarism & Originality
        plagiarism_matches = analyze_plagiarism(cleaned, req.corpus)

        # 2. Engine 2: AI-Generated Content Indicator
        ai_result = analyze_ai_content(cleaned)

        # 3. Engine 3: Citation Verification
        citation_results = verify_citations(cleaned)

        # 4. Engine 4: Scoring Engine
        scoring_out = calculate_overall_scoring(
            plagiarism_matches, ai_result, citation_results, req.weights
        )

        return {
            "documentId": req.documentId,
            "filename": req.filename,
            "scores": scoring_out["scores"],
            "plagiarism": plagiarism_matches,
            "aiDetection": ai_result.get("paragraphs", []),
            "citations": citation_results,
            "evidenceList": scoring_out["evidenceList"],
            "summary": {
                "status": "COMPLETED",
                "totalParagraphs": len(ai_result.get("paragraphs", [])),
                "totalReferences": len(citation_results),
                "plagiarismMatchesFound": len(plagiarism_matches),
                "aiIndicator": ai_result.get("overallIndicator", "Low")
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis pipeline error: {str(e)}")

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
