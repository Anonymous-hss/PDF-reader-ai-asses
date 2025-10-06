import tiktoken
from typing import List, Dict
from bson import ObjectId

# Token-aware chunking parameters
CHUNK_SIZE = 800  # tokens
OVERLAP = 150  # tokens

async def chunk_text(pages_text: List[Dict], doc_id: str) -> List[Dict]:
    """Split text into overlapping chunks with token awareness"""
    encoding = tiktoken.get_encoding("cl100k_base")
    chunks = []
    
    for page_data in pages_text:
        page_num = page_data["page"]
        text = page_data["text"]
        
        # Tokenize
        tokens = encoding.encode(text)
        
        # Create overlapping chunks
        start = 0
        while start < len(tokens):
            end = start + CHUNK_SIZE
            chunk_tokens = tokens[start:end]
            chunk_text = encoding.decode(chunk_tokens)
            
            chunk_id = str(ObjectId())
            chunks.append({
                "docId": doc_id,
                "page": page_num,
                "text": chunk_text,
                "tokens": len(chunk_tokens),
                "chunkId": chunk_id
            })
            
            # Move to next chunk with overlap
            start += CHUNK_SIZE - OVERLAP
            
            # Break if we've covered the text
            if end >= len(tokens):
                break
    
    return chunks
