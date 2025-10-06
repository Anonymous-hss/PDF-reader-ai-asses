# Complete Setup Guide - PDF Q&A with Gemini API

This guide walks you through setting up the PDF Q&A application with Google Gemini API from scratch.

## Step 1: Get Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the API key (starts with `AIza...`)
5. Keep it safe - you'll need it later

**Note**: Gemini API has a generous free tier:

- 1,500 embedding requests per day
- 15 chat requests per minute
- Perfect for development and small projects

## Step 2: MongoDB Atlas Setup

### Create Cluster

1. Go to [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)
2. Sign up for free account
3. Create a **FREE M0 cluster** (512MB storage)
4. Choose a cloud provider and region close to you
5. Click **"Create Cluster"** (takes 3-5 minutes)

### Create Database & Collections

1. Click **"Browse Collections"**
2. Click **"Add My Own Data"**
3. Database name: `pdf_qa_rag`
4. Collection name: `documents`
5. Click **"Create"**
6. Add more collections: `chunks`, `threads`, `messages`

### Create Vector Search Index

**IMPORTANT**: Gemini embeddings are **768 dimensions** (not 1536 like OpenAI)

1. Go to **"Atlas Search"** tab
2. Click **"Create Search Index"**
3. Choose **"JSON Editor"**
4. Select database: `pdf_qa_rag`
5. Select collection: `chunks`
6. Paste this configuration:

\`\`\`json
{
"fields": [
{
"type": "vector",
"path": "embedding",
"numDimensions": 768,
"similarity": "cosine"
},
{
"type": "filter",
"path": "docId"
}
]
}
\`\`\`

7. Index name: `vector_search_index`
8. Click **"Create Search Index"**

### Get Connection String

1. Click **"Connect"** on your cluster
2. Choose **"Connect your application"**
3. Driver: **Python**, Version: **3.11 or later**
4. Copy the connection string:
   \`\`\`
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   \`\`\`
5. Replace `<username>` and `<password>` with your credentials

### Setup Network Access

1. Go to **"Network Access"** in left sidebar
2. Click **"Add IP Address"**
3. For development: Click **"Allow Access from Anywhere"** (0.0.0.0/0)
4. For production: Add your server's IP address

## Step 3: Install Prerequisites

### Install Node.js & pnpm

\`\`\`bash

# Check if Node.js is installed

node --version # Should be 18+

# If not installed, download from nodejs.org

# Install pnpm globally

npm install -g pnpm
\`\`\`

### Install Python

\`\`\`bash

# Check if Python is installed

python --version # Should be 3.11+

# If not installed, download from python.org

\`\`\`

## Step 4: Backend Setup

### Navigate to Backend

\`\`\`bash
cd backend
\`\`\`

### Create Virtual Environment

**macOS/Linux:**
\`\`\`bash
python3 -m venv venv
source venv/bin/activate
\`\`\`

**Windows:**
\`\`\`bash
python -m venv venv
venv\Scripts\activate
\`\`\`

### Install Dependencies

\`\`\`bash
pip install -r requirements.txt
\`\`\`

This installs:

- FastAPI (web framework)
- google-generativeai (Gemini API)
- motor (async MongoDB driver)
- pypdf (PDF processing)
- tiktoken (token counting)
- And more...

### Create Environment File

\`\`\`bash
cp .env.example .env
\`\`\`

### Edit .env File

Open `backend/.env` and fill in:

\`\`\`env

# MongoDB connection string from Step 2

MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority

# Database name

MONGODB_DB=pdf_qa_rag

# Gemini API key from Step 1

GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# Models (use these defaults)

EMBEDDING_MODEL=models/text-embedding-004
CHAT_MODEL=gemini-1.5-flash

# CORS (allow frontend to connect)

ALLOWED_ORIGINS=http://localhost:3000

# Upload limit

MAX_UPLOAD_MB=25
\`\`\`

### Start Backend Server

\`\`\`bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
\`\`\`

You should see:
\`\`\`
INFO: Uvicorn running on http://0.0.0.0:8000
INFO: Application startup complete.
\`\`\`

**Test it**: Open http://localhost:8000/api/health in your browser
You should see: `{"status": "healthy"}`

## Step 5: Frontend Setup

### Open New Terminal

Keep the backend running, open a new terminal window.

### Navigate to Project Root

\`\`\`bash
cd /path/to/project
\`\`\`

### Install Dependencies

\`\`\`bash
pnpm install
\`\`\`

This installs:

- Next.js 15
- React 19
- Tailwind CSS
- shadcn/ui components
- TypeScript
- And more...

### Create Environment File

\`\`\`bash
cp .env.example .env.local
\`\`\`

### Edit .env.local File

Open `.env.local` and add:

\`\`\`env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
\`\`\`

### Start Frontend Server

\`\`\`bash
pnpm dev
\`\`\`

You should see:
\`\`\`
▲ Next.js 15.x.x

- Local: http://localhost:3000
- Ready in 2.5s
  \`\`\`

## Step 6: Test the Application

### Open Browser

Go to: http://localhost:3000

### Upload a PDF

1. Click **"Choose PDF"** or drag & drop
2. Select a PDF file (10+ pages recommended)
3. Wait for upload (shows progress)
4. Wait for processing (shows progress bar)

### Ask Questions

1. Type a question in the chat input
2. Press Enter or click Send
3. Watch the response stream in real-time
4. Click page badges to see source excerpts

### Try Voice Features

**Voice Input:**

1. Click the microphone icon
2. Allow microphone access (browser will ask)
3. Speak your question
4. Click stop when done

**Voice Output:**

1. Click the speaker icon on any message
2. Listen to the response
3. Uses your browser's built-in TTS

## Troubleshooting

### Backend Won't Start

**Error: "GEMINI_API_KEY not found"**

- Check `.env` file exists in `backend/` directory
- Verify API key is correct
- Make sure there are no spaces around the `=` sign

**Error: "MongoDB connection failed"**

- Check connection string is correct
- Verify username and password
- Check Network Access in MongoDB Atlas
- Make sure you replaced `<username>` and `<password>`

**Error: "Port 8000 already in use"**

- Kill the process: `lsof -ti:8000 | xargs kill -9` (macOS/Linux)
- Or use a different port: `uvicorn main:app --port 8001`

### Frontend Won't Start

**Error: "Port 3000 already in use"**

- Kill the process or use different port:
  \`\`\`bash
  pnpm dev -p 3001
  \`\`\`
- Update `ALLOWED_ORIGINS` in backend `.env` to include new port

**Error: "Failed to fetch"**

- Make sure backend is running on port 8000
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Try opening http://localhost:8000/api/health directly

### Upload Issues

**Error: "File too large"**

- Check `MAX_UPLOAD_MB` in backend `.env`
- Default is 25MB

**Error: "Failed to extract text"**

- PDF might be image-based (scanned)
- Try a different PDF with selectable text

### Vector Search Not Working

**Error: "No relevant chunks found"**

- Check vector search index is created
- Verify index name is `vector_search_index`
- **IMPORTANT**: Ensure `numDimensions: 768` (Gemini uses 768, not 1536)
- Wait a few minutes after creating index

### Voice Not Working

**Microphone not working:**

- Check browser permissions (click lock icon in address bar)
- Voice input requires HTTPS in production (localhost is OK)
- Try Chrome or Edge for best compatibility

**TTS not working:**

- Check browser supports Speech Synthesis API
- Try different browser
- Check system volume is not muted

## Next Steps

### Customize the App

- Edit `app/page.tsx` to change home page
- Modify `components/chat-window.tsx` for chat UI
- Update `backend/services/rag.py` to adjust RAG behavior

### Deploy to Production

See `README.md` for deployment instructions:

- Backend: Railway or Render
- Frontend: Vercel
- Database: MongoDB Atlas (already cloud-hosted)

### Add Features

- User authentication
- Multiple document support
- Export chat history
- Custom embeddings
- Fine-tuned models

## Getting Help

- Check `README.md` for API documentation
- Check `ARCHITECTURE.md` for system design
- Open an issue on GitHub
- Check Gemini API docs: https://ai.google.dev/docs

## Summary

You now have a fully functional PDF Q&A system with:

- ✅ Google Gemini API for embeddings and chat
- ✅ MongoDB Atlas for vector search
- ✅ FastAPI backend
- ✅ Next.js frontend
- ✅ Voice input/output
- ✅ Source citations
- ✅ Streaming responses

Happy coding! 🚀
