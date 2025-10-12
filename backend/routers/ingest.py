from fastapi import APIRouter, HTTPException
from schemas.responses import IngestResponse
from services.pdf import extract_text_from_pdf
from services.chunk import chunk_text
from services.embed import embed_chunks
from db.mongo import get_database
from bson import ObjectId
import os

router = APIRouter()

@router.post("/ingest/{doc_id}", response_model=IngestResponse)
async def ingest_document(doc_id: str):
    db = get_database()
    
    # Check if document exists
    doc = await db.documents.find_one({"_id": ObjectId(doc_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Extract text from PDF
    pdf_path = os.path.join("uploads", f"{doc_id}.pdf")
    if not os.path.exists(pdf_path):
        raise HTTPException(status_code=404, detail="PDF file not found")
    
    pages_text = await extract_text_from_pdf(pdf_path)
    
    # Chunk text
    chunks = await chunk_text(pages_text, doc_id)
    
    # Embed chunks
    embedded_chunks = await embed_chunks(chunks)
    
    # Store chunks in database
    if embedded_chunks:
        await db.chunks.insert_many(embedded_chunks)
    
    return IngestResponse(
        status="done",
        chunks=len(embedded_chunks)
    )
