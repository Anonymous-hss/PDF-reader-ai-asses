from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from schemas.requests import ChatRequest
from services.rag import generate_rag_response
from db.mongo import get_database
from bson import ObjectId
import json

router = APIRouter()

@router.post("/chat")
async def chat(request: ChatRequest):
    db = get_database()
    
    # Verify document exists
    doc = await db.documents.find_one({"_id": ObjectId(request.docId)})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Create or get thread
    if request.threadId:
        thread = await db.threads.find_one({"_id": ObjectId(request.threadId)})
        if not thread:
            raise HTTPException(status_code=404, detail="Thread not found")
        thread_id = request.threadId
    else:
        thread_result = await db.threads.insert_one({
            "docId": request.docId,
            "userId": request.userId
        })
        thread_id = str(thread_result.inserted_id)
    
    # Store user message
    await db.messages.insert_one({
        "threadId": thread_id,
        "role": "user",
        "text": request.message
    })
    
    # Generate streaming response
    async def event_generator():
        full_response = ""
        sources = []
        
        async for chunk in generate_rag_response(
            doc_id=request.docId,
            doc_title=doc["title"],
            question=request.message,
            top_k=request.topK,
            temperature=request.temperature
        ):
            if chunk.get("token"):
                full_response += chunk["token"]
                yield f"data: {json.dumps(chunk)}\n\n"
            elif chunk.get("sources"):
                sources = chunk["sources"]
                yield f"data: {json.dumps(chunk)}\n\n"
            elif chunk.get("done"):
                yield f"data: {json.dumps(chunk)}\n\n"
        
        # Store assistant message
        await db.messages.insert_one({
            "threadId": thread_id,
            "role": "assistant",
            "text": full_response,
            "sources": sources
        })
    
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream"
    )
