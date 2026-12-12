import io
from pypdf import PdfReader
import docx

def extract_text_from_bytes(content: bytes, filename: str) -> str:
    filename_lower = filename.lower()
    if filename_lower.endswith('.pdf'):
        try:
            reader = PdfReader(io.BytesIO(content))
            text_parts = []
            for page in reader.pages:
                t = page.extract_text()
                if t:
                    text_parts.append(t)
            return "\n\n".join(text_parts) if text_parts else content.decode('utf-8', errors='ignore')
        except Exception:
            return content.decode('utf-8', errors='ignore')
            
    elif filename_lower.endswith('.docx'):
        try:
            doc = docx.Document(io.BytesIO(content))
            paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
            return "\n\n".join(paragraphs) if paragraphs else content.decode('utf-8', errors='ignore')
        except Exception:
            return content.decode('utf-8', errors='ignore')
            
    else:
        return content.decode('utf-8', errors='ignore')

def clean_text(text: str) -> str:
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    return "\n".join(lines)
