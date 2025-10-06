import google.generativeai as genai
from services.embed import embed_query
from db.mongo import get_database
from bson import ObjectId
import numpy as np
import os
from typing import AsyncGenerator, Dict, List

# Configure Gemini
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

CHAT_MODEL = os.getenv("CHAT_MODEL", "gemini-1.5-flash")

def cosine_similarity(a: List[float], b: List[float]) -> float:
    """Calculate cosine similarity between two vectors"""
    a_np = np.array(a)
    b_np = np.array(b)
    return np.dot(a_np, b_np) / (np.linalg.norm(a_np) * np.linalg.norm(b_np))

async def retrieve_relevant_chunks(doc_id: str, query: str, top_k: int = 6) -> List[Dict]:
    """Retrieve most relevant chunks using vector similarity"""
    db = get_database()
    
    # Embed query
    query_embedding = await embed_query(query)
    
    # Get all chunks for this document
    chunks = await db.chunks.find({"docId": doc_id}).to_list(length=None)
    
    # Calculate similarities
    scored_chunks = []
    for chunk in chunks:
        similarity = cosine_similarity(query_embedding, chunk["embedding"])
        scored_chunks.append({
            "chunkId": chunk["chunkId"],
            "page": chunk["page"],
            "text": chunk["text"],
            "score": float(similarity)
        })
    
    # Sort by score and return top K
    scored_chunks.sort(key=lambda x: x["score"], reverse=True)
    return scored_chunks[:top_k]

async def generate_rag_response(
    doc_id: str,
    doc_title: str,
    question: str,
    top_k: int = 6,
    temperature: float = 0.7
) -> AsyncGenerator[Dict, None]:
    """Generate streaming response with RAG using Gemini"""
    
    # Retrieve relevant chunks
    relevant_chunks = await retrieve_relevant_chunks(doc_id, question, top_k)
    
    # Build context
    context_parts = []
    for chunk in relevant_chunks:
        context_parts.append(f"[Page {chunk['page']}] {chunk['text']}")
    
    context = "\n\n".join(context_parts)
    
    # Build prompt for Gemini
    system_instruction = """You answer strictly using the provided document context. If the answer is not present, say you don't have enough information from this PDF and suggest exact sections/pages to check. Always cite page numbers. Prefer bullet points. Be concise and accurate."""
    
    prompt = f"""Document title: {doc_title}

Question: {question}

CONTEXT (from PDF, max ~{top_k} chunks):
{context}

Instructions: Answer the question using ONLY the context provided above. If the question asks for calculations/summaries, do them but only with context provided. Always cite page numbers. Avoid hallucinations."""
    
    model = genai.GenerativeModel(
        model_name=CHAT_MODEL,
        system_instruction=system_instruction,
        generation_config={
            "temperature": temperature,
            "max_output_tokens": 2048,
        }
    )
    
    # Stream response
    response = model.generate_content(prompt, stream=True)
    
    for chunk in response:
        if chunk.text:
            yield {"token": chunk.text}
    
    # Send sources
    sources = [
        {
            "chunkId": c["chunkId"],
            "page": c["page"],
            "score": c["score"],
            "text": c["text"][:200] + "..." if len(c["text"]) > 200 else c["text"]
        }
        for c in relevant_chunks
    ]
    
    yield {"sources": sources}
    yield {"done": True}
