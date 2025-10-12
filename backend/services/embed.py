import google.generativeai as genai
import os
from typing import List, Dict
import asyncio
from dotenv import load_dotenv

load_dotenv() 

# Configure Gemini
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "models/text-embedding-004")
BATCH_SIZE = 100

async def embed_chunks(chunks: List[Dict]) -> List[Dict]:
    """Generate embeddings for chunks in batches using Gemini"""
    embedded_chunks = []
    
    # Process in batches
    for i in range(0, len(chunks), BATCH_SIZE):
        batch = chunks[i:i + BATCH_SIZE]
        
        # Get embeddings for each chunk in batch
        for chunk in batch:
            result = genai.embed_content(
                model=EMBEDDING_MODEL,
                content=chunk["text"],
                task_type="retrieval_document"
            )
            chunk["embedding"] = result["embedding"]
            embedded_chunks.append(chunk)
        
        # Small delay to avoid rate limits
        if i + BATCH_SIZE < len(chunks):
            await asyncio.sleep(0.1)
    
    return embedded_chunks

async def embed_query(query: str) -> List[float]:
    """Generate embedding for a query using Gemini"""
    result = genai.embed_content(
        model=EMBEDDING_MODEL,
        content=query,
        task_type="retrieval_query"
    )
    
    return result["embedding"]
