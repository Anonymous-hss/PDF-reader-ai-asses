# PDF Q&A with Voice - RAG Application

A production-ready web application that lets users upload PDF documents and ask conversational questions about their content using Retrieval-Augmented Generation (RAG). Features include voice input (STT) and voice output (TTS) for hands-free interaction.

## Features

- **PDF Upload & Processing**: Upload PDFs up to 25MB, automatic text extraction and chunking
- **RAG-Powered Q&A**: Ask questions and get accurate answers grounded in the document with page citations
- **Voice Input**: Use Web Speech API for speech-to-text (browser-based, no API needed)
- **Voice Output**: Text-to-speech responses using browser's Speech Synthesis API
- **Streaming Responses**: Real-time token streaming for fast user experience
- **Source Citations**: Click on page references to view relevant excerpts
- **Responsive UI**: Mobile-friendly interface built with Next.js 15 and Tailwind CSS
- **Dark Mode**: Full dark mode support

## Tech Stack

### Frontend

- **Next.js 15** (App Router, TypeScript)
- **Tailwind CSS v4** + shadcn/ui components
- **React 19** with hooks
- Deployed on **Vercel**

### Backend

- **FastAPI** (Python 3.11)
- **MongoDB Atlas** with Vector Search
- **Google Gemini API**: gemini-1.5-flash (chat), text-embedding-004 (embeddings)
- Containerized with **Docker**
- Deploy to **Railway**, **Render**, or **Fly.io**

## Architecture

\`\`\`
┌─────────────┐ ┌──────────────┐ ┌─────────────┐
│ Next.js │ ◄─────► │ FastAPI │ ◄─────► │ MongoDB │
│ Frontend │ REST │ Backend │ │ Atlas │
│ (Vercel) │ SSE │ (Railway) │ │ (Vector) │
└─────────────┘ └──────────────┘ └─────────────┘
│
▼
┌──────────┐
│ Gemini │
│ API │
└──────────┘
\`\`\`

## Prerequisites

- **Node.js** 18+ and pnpm
- **Python** 3.11+
- **MongoDB Atlas** account (free tier works)
- **Google Gemini API** key (free tier available)

## Local Development Setup

### 1. Get Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the API key (starts with `AIza...`)

**Free Tier Limits:**

- 1,500 embedding requests per day
- 15 chat requests per minute
- Perfect for development!

### 2. Backend Setup

#### Install Python Dependencies

\`\`\`bash
cd backend
python -m venv venv
source venv/bin/activate # On Windows: venv\Scripts\activate
pip install -r requirements.txt
\`\`\`

#### Configure Environment Variables

Create `backend/.env`:

\`\`\`env

# MongoDB Atlas

MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=pdf_qa_rag

# Google Gemini API

GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# Models

EMBEDDING_MODEL=models/text-embedding-004
CHAT_MODEL=gemini-1.5-flash

# CORS

ALLOWED_ORIGINS=http://localhost:3000

# Upload limits

MAX_UPLOAD_MB=25
\`\`\`

#### Create MongoDB Atlas Vector Search Index

1. Go to MongoDB Atlas → Database → Browse Collections
2. Create database `pdf_qa_rag` with collections: `documents`, `chunks`, `threads`, `messages`
3. Go to Atlas Search → Create Search Index
4. Choose **JSON Editor** and use this configuration:

**IMPORTANT**: Gemini embeddings are **768 dimensions** (not 1536 like OpenAI)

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

5. Name it `vector_search_index`

#### Run Backend Server

\`\`\`bash
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
\`\`\`

Backend will be available at `http://localhost:8000`

Test it: Open `http://localhost:8000/api/health` - should return `{"status": "healthy"}`

### 3. Frontend Setup

#### Install Dependencies

\`\`\`bash

# In project root

pnpm install
\`\`\`

#### Configure Environment Variables

Create `.env.local`:

\`\`\`env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
\`\`\`

#### Run Development Server

\`\`\`bash
pnpm dev
\`\`\`

Frontend will be available at `http://localhost:3000`

## Testing the Application

1. **Upload a PDF**: Go to `http://localhost:3000` and drag-drop a PDF (10+ pages recommended)
2. **Wait for Processing**: The app will extract text, chunk it, and generate embeddings
3. **Ask Questions**: Type or use voice input to ask questions about the document
4. **View Sources**: Click on page badges to see relevant excerpts
5. **Listen to Answers**: Click the speaker icon to hear the response (uses browser TTS)

## API Endpoints

### Health Check

\`\`\`
GET /health
\`\`\`

### Upload PDF

\`\`\`
POST /api/upload
Content-Type: multipart/form-data
Body: file (PDF)

Response: { docId, title, pageCount }
\`\`\`

### Ingest Document

\`\`\`
POST /api/ingest/{docId}

Response: { status: "done", chunks: 42 }
\`\`\`

### Chat (Streaming)

\`\`\`
POST /api/chat
Content-Type: application/json
Body: { docId, message, topK?, temperature? }

Response: Server-Sent Events (SSE)
data: {"token": "Hello"}
data: {"sources": [...]}
data: {"done": true}
\`\`\`

### Speech-to-Text

\`\`\`
POST /api/stt
Note: Not needed - voice input handled by browser's Web Speech API
\`\`\`

### Text-to-Speech

\`\`\`
POST /api/tts
Note: Not needed - voice output handled by browser's Speech Synthesis API
\`\`\`

## Deployment

### Deploy Backend (Railway)

1. Install Railway CLI: `npm i -g @railway/cli`
2. Login: `railway login`
3. Create project: `railway init`
4. Add environment variables in Railway dashboard:
   - `MONGODB_URI`
   - `MONGODB_DB`
   - `GEMINI_API_KEY`
   - `EMBEDDING_MODEL`
   - `CHAT_MODEL`
   - `ALLOWED_ORIGINS`
5. Deploy:

\`\`\`bash
cd backend
railway up
\`\`\`

6. Note your backend URL (e.g., `https://your-app.railway.app`)

### Deploy Frontend (Vercel)

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com) → Import Project
3. Select your repository
4. Add environment variable:
   - `NEXT_PUBLIC_API_URL`: Your Railway backend URL + `/api`
5. Deploy

## Project Structure

\`\`\`
pdf-qa-rag/
├── backend/
│ ├── main.py # FastAPI app entry point
│ ├── requirements.txt # Python dependencies
│ ├── Dockerfile # Container configuration
│ ├── routers/ # API route handlers
│ │ ├── upload.py
│ │ ├── ingest.py
│ │ ├── chat.py
│ │ └── tts.py
│ ├── services/ # Business logic
│ │ ├── pdf.py # PDF extraction
│ │ ├── chunk.py # Text chunking
│ │ ├── embed.py # Embeddings
│ │ ├── rag.py # RAG pipeline
│ │ └── tts.py # Text-to-speech
│ ├── db/ # Database layer
│ │ ├── mongo.py
│ │ └── models.py
│ └── schemas/ # Pydantic models
│ ├── requests.py
│ └── responses.py
├── app/ # Next.js pages
│ ├── page.tsx # Upload page
│ ├── chat/[threadId]/page.tsx
│ └── layout.tsx
├── components/ # React components
│ ├── file-upload.tsx
│ ├── chat-window.tsx
│ ├── message.tsx
│ ├── source-panel.tsx
│ ├── voice-recorder.tsx
│ ├── audio-player.tsx
│ └── ui/ # shadcn components
├── lib/
│ ├── api.ts # API client functions
│ └── types.ts # TypeScript types
└── README.md
\`\`\`

## How It Works

### 1. PDF Upload & Ingestion

- User uploads PDF → stored temporarily
- Text extracted per page using pypdf
- Text split into 800-token chunks with 150-token overlap
- Each chunk embedded using Gemini text-embedding-004 (768 dimensions)
- Chunks + embeddings stored in MongoDB with vector index

### 2. Question Answering (RAG)

- User asks question → embedded using same model
- Vector similarity search finds top 6 relevant chunks
- Chunks formatted as context with page numbers
- Sent to Gemini 1.5 Flash with system instruction enforcing citation
- Response streamed token-by-token to frontend
- Sources returned with similarity scores

### 3. Voice Features

- **STT**: Browser's Web Speech API (Chrome/Edge/Safari)
- **TTS**: Browser's Speech Synthesis API (all modern browsers)
- No backend API calls needed - saves costs and improves privacy!

## Environment Variables Reference

### Backend (.env)

| Variable          | Description                     | Example                     |
| ----------------- | ------------------------------- | --------------------------- |
| `MONGODB_URI`     | MongoDB Atlas connection string | `mongodb+srv://...`         |
| `MONGODB_DB`      | Database name                   | `pdf_qa_rag`                |
| `GEMINI_API_KEY`  | Google Gemini API key           | `AIzaSy...`                 |
| `EMBEDDING_MODEL` | Embedding model                 | `models/text-embedding-004` |
| `CHAT_MODEL`      | Chat model                      | `gemini-1.5-flash`          |
| `ALLOWED_ORIGINS` | CORS origins (comma-separated)  | `http://localhost:3000`     |
| `MAX_UPLOAD_MB`   | Max PDF size in MB              | `25`                        |

### Frontend (.env.local)

| Variable              | Description          | Example                     |
| --------------------- | -------------------- | --------------------------- |
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:8000/api` |

## Troubleshooting

### Backend won't start

- Check MongoDB connection string is correct
- Ensure Gemini API key is valid (starts with `AIza`)
- Verify Python 3.11+ is installed
- Check all environment variables are set in `.env`

### Vector search not working

- Confirm Atlas Search index is created on `chunks.embedding`
- Check index name matches `vector_search_index`
- **IMPORTANT**: Ensure `numDimensions: 768` for Gemini embeddings (not 1536)
- Wait a few minutes after creating the index

### Voice input not working

- Chrome/Edge/Safari: Web Speech API should work automatically
- Check microphone permissions in browser (click lock icon in address bar)
- Voice input requires HTTPS in production (localhost is OK for development)

### Voice output not working

- All modern browsers support Speech Synthesis API
- Check system volume is not muted
- Try different browser if issues persist

### CORS errors

- Add frontend URL to `ALLOWED_ORIGINS` in backend .env
- Restart backend after changing environment variables
- For production, add your Vercel domain

### "Failed to extract text" error

- PDF might be image-based (scanned document)
- Try a different PDF with selectable text
- Consider adding OCR support for scanned PDFs

## Performance Considerations

- **Chunking**: 800 tokens with 150 overlap balances context and retrieval
- **Top-K**: 6 chunks provides good context without overwhelming the LLM
- **Streaming**: SSE provides real-time feedback for better UX
- **Embeddings**: Gemini's 768-dim embeddings are faster and cheaper than 1536-dim
- **Voice**: Browser-based STT/TTS eliminates API latency and costs

## Cost Comparison

**Gemini API (Free Tier):**

- 1,500 embedding requests/day (free)
- 15 chat requests/minute (free)
- No STT/TTS costs (browser-based)

**Perfect for:**

- Personal projects
- Prototypes
- Small teams
- Development/testing

## Security Notes

- PDF size limited to 25MB to prevent abuse
- Input validation on all endpoints
- CORS configured to allow only specified origins
- Secrets stored in environment variables, never committed
- User input delimited in prompts to prevent injection
- Voice processing happens in browser (no audio sent to backend)

## Future Enhancements

- [ ] Multi-document chat with cross-doc search
- [ ] PDF viewer with highlighted excerpts
- [ ] Table extraction and CSV export
- [ ] User authentication and private documents
- [ ] Rate limiting and usage analytics
- [ ] Suggested questions based on document structure
- [ ] Export chat history as PDF/Markdown
- [ ] OCR support for scanned PDFs
- [ ] Support for other document formats (DOCX, TXT, etc.)

## Why Gemini?

- **Free Tier**: Generous limits for development and small projects
- **Fast**: Gemini 1.5 Flash is optimized for speed
- **Accurate**: Competitive with GPT-4o-mini for RAG tasks
- **Cost-Effective**: Lower costs at scale compared to OpenAI
- **Easy Setup**: Single API key, no complex configuration

## License

MIT

## Support

For issues or questions:

- Check `SETUP-GUIDE.md` for detailed setup instructions
- Check `ARCHITECTURE.md` for system design details
- Open a GitHub issue
- Check Gemini API docs: https://ai.google.dev/docs

## Quick Start Summary

\`\`\`bash

# 1. Get Gemini API key from https://makersuite.google.com/app/apikey

# 2. Setup MongoDB Atlas and create vector search index (768 dimensions)

# 3. Backend

cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Create .env with GEMINI_API_KEY and MONGODB_URI

uvicorn main:app --reload

# 4. Frontend

pnpm install

# Create .env.local with NEXT_PUBLIC_API_URL

pnpm dev

# 5. Open http://localhost:3000 and upload a PDF!

\`\`\`

Happy coding! 🚀
