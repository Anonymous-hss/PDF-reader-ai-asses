from pydantic import BaseModel, Field
from typing import Optional

class ChatRequest(BaseModel):
    docId: str
    threadId: Optional[str] = None
    message: str
    topK: int = Field(default=6, ge=1, le=20)
    temperature: float = Field(default=0.7, ge=0.0, le=2.0)
    userId: Optional[str] = None

class TTSRequest(BaseModel):
    text: str
    voice: str = "alloy"  # alloy, echo, fable, onyx, nova, shimmer
