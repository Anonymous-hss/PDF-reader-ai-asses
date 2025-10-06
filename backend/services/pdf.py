from pypdf import PdfReader
import aiofiles
from datetime import datetime
from typing import Dict, List
import os

UPLOAD_DIR = os.path.join(os.getcwd(), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

async def save_pdf(doc_id: str, content: bytes) -> str:
    """Save PDF file to temporary storage"""
    pdf_path = os.path.join(UPLOAD_DIR, f"{doc_id}.pdf")
    
    async with aiofiles.open(pdf_path, 'wb') as f:
        await f.write(content)
    
    return pdf_path

async def get_pdf_metadata(pdf_path: str) -> Dict:
    """Extract metadata from PDF"""
    reader = PdfReader(pdf_path)
    
    return {
        "pages": len(reader.pages),
        "createdAt": datetime.utcnow()
    }

async def extract_text_from_pdf(pdf_path: str) -> List[Dict[str, any]]:
    """Extract text from each page of PDF"""
    reader = PdfReader(pdf_path)
    pages_text = []
    
    for page_num, page in enumerate(reader.pages, start=1):
        text = page.extract_text()
        
        # Normalize whitespace
        text = " ".join(text.split())
        
        pages_text.append({
            "page": page_num,
            "text": text
        })
    
    return pages_text
