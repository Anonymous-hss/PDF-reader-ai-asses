from fastapi import APIRouter, UploadFile, File, HTTPException
from schemas.responses import UploadResponse
from services.pdf import save_pdf, get_pdf_metadata
from db.mongo import get_database
from bson import ObjectId
import os

router = APIRouter()

MAX_UPLOAD_MB = int(os.getenv("MAX_UPLOAD_MB", "25"))

@router.post("/upload", response_model=UploadResponse)
async def upload_pdf(file: UploadFile = File(...)):
    # Validate file type
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")
    
    # Read file content
    content = await file.read()
    file_size_mb = len(content) / (1024 * 1024)
    
    if file_size_mb > MAX_UPLOAD_MB:
        raise HTTPException(
            status_code=400, 
            detail=f"File size exceeds {MAX_UPLOAD_MB}MB limit"
        )
    
    # Save PDF temporarily
    doc_id = str(ObjectId())
    pdf_path = await save_pdf(doc_id, content)
    
    # Get metadata
    metadata = await get_pdf_metadata(pdf_path)
    
    # Store document in database
    db = get_database()
    document = {
        "_id": ObjectId(doc_id),
        "title": file.filename,
        "pages": metadata["pages"],
        "createdAt": metadata["createdAt"]
    }
    await db.documents.insert_one(document)
    
    return UploadResponse(
        docId=doc_id,
        title=file.filename,
        pageCount=metadata["pages"]
    )
