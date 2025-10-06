from pydantic import BaseModel
from typing import List, Optional
from db.models import Source

class UploadResponse(BaseModel):
    docId: str
    title: str
    pageCount: int

class IngestResponse(BaseModel):
    status: str  # "queued" | "done"
    chunks: int

class STTResponse(BaseModel):
    text: str

class HealthResponse(BaseModel):
    status: str
    version: str
