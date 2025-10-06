from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING
import os
from typing import Optional

client: Optional[AsyncIOMotorClient] = None
database = None

async def connect_to_mongo():
    global client, database
    mongodb_uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    db_name = os.getenv("MONGODB_DB", "pdf_qa_rag")
    
    client = AsyncIOMotorClient(mongodb_uri)
    database = client[db_name]
    
    # Create indexes
    await database.documents.create_index([("ownerId", ASCENDING), ("createdAt", DESCENDING)])
    await database.chunks.create_index([("docId", ASCENDING), ("page", ASCENDING)])
    await database.threads.create_index([("docId", ASCENDING), ("createdAt", DESCENDING)])
    await database.messages.create_index([("threadId", ASCENDING), ("createdAt", ASCENDING)])
    
    print(f"Connected to MongoDB: {db_name}")

async def close_mongo_connection():
    global client
    if client:
        client.close()
        print("Closed MongoDB connection")

def get_database():
    return database
