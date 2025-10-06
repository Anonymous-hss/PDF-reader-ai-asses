# Architecture & Design Decisions

## Overview

This document explains the architectural choices, trade-offs, and design decisions made in building the PDF Q&A RAG application.

## Technology Choices

### Why MongoDB Atlas Vector Search?

**Chosen over**: Pinecone, Weaviate, Qdrant, pgvector

**Reasons**:
1. **Unified Database**: Store documents, chunks, threads, and messages in one place
2. **Native Vector Search**: Atlas Search provides HNSW indexing with cosine similarity
3. **Filtering**: Can filter by `docId` during vector search for multi-doc support
4. **Scalability**: Managed service with automatic scaling
5. **Free Tier**: Generous free tier for development and small projects
6. **Familiarity**: MongoDB is widely known, reducing learning curve

**Trade-offs**:
- Not as specialized as pure vector databases
- Slightly higher latency than dedicated vector DBs
- Limited to MongoDB's vector search capabilities

### Why FastAPI?

**Chosen over**: Express.js, Flask, Django

**Reasons**:
1. **Async Support**: Native async/await for concurrent operations
2. **Type Safety**: Pydantic models provide runtime validation
3. **Performance**: Fast, comparable to Node.js
4. **OpenAPI**: Automatic API documentation
5. **Python Ecosystem**: Easy integration with ML/AI libraries
6. **Streaming**: Built-in support for Server-Sent Events

**Trade-offs**:
- Separate deployment from Next.js frontend
- Python runtime required (vs. unified Node.js stack)

### Why Next.js 15 App Router?

**Chosen over**: React SPA, Remix, SvelteKit

**Reasons**:
1. **Server Components**: Optimize initial load and SEO
2. **File-based Routing**: Intuitive project structure
3. **Vercel Integration**: Seamless deployment
4. **TypeScript**: Type safety across the stack
5. **Performance**: Automatic code splitting and optimization

### Why OpenAI APIs?

**Chosen over**: Anthropic Claude, Google Gemini, open-source models

**Reasons**:
1. **Quality**: GPT-4o-mini provides excellent accuracy for RAG
2. **Speed**: Fast response times for streaming
3. **Embeddings**: text-embedding-3-small is cost-effective and accurate
4. **Voice**: Whisper (STT) and TTS in one ecosystem
5. **Reliability**: High uptime and consistent performance

**Trade-offs**:
- Cost per request (though gpt-4o-mini is affordable)
- Vendor lock-in
- Data sent to third-party

## RAG Pipeline Design

### Chunking Strategy

**Token-aware sliding window**: 800 tokens, 150 overlap

**Why this approach?**
- **800 tokens**: Balances context size and retrieval precision
  - Too small: Loses context, requires more chunks
  - Too large: Dilutes relevance, increases noise
- **150 token overlap**: Ensures continuity across chunk boundaries
- **Token-based**: More accurate than character-based for LLM context

**Alternatives considered**:
- Semantic chunking (sentence boundaries): More complex, minimal benefit
- Fixed character chunks: Inaccurate for token limits
- Recursive splitting: Overkill for most PDFs

### Retrieval: Top-K = 6

**Why 6 chunks?**
- Provides ~4800 tokens of context (6 × 800)
- Fits comfortably in GPT-4o-mini's context window
- Balances coverage and noise
- Empirically tested for accuracy

**Alternatives**:
- Top-3: Too little context, misses relevant info
- Top-10: Too much noise, slower responses

### Embedding Model: text-embedding-3-small

**Why not text-embedding-3-large?**
- Small: 1536 dimensions, $0.02/1M tokens
- Large: 3072 dimensions, $0.13/1M tokens
- Small provides 95% of Large's accuracy at 15% of cost
- Faster vector search with lower dimensions

### Prompt Engineering

**System Prompt**:
\`\`\`
You answer strictly using the provided document context. 
If the answer is not present, say you don't have enough 
information from this PDF and suggest exact sections/pages 
to check. Always cite page numbers. Prefer bullet points. 
Be concise and accurate.
\`\`\`

**Why this works**:
- **"Strictly using"**: Reduces hallucinations
- **"Say you don't have enough"**: Handles missing info gracefully
- **"Cite page numbers"**: Enforces attribution
- **"Bullet points"**: Improves readability
- **"Concise"**: Reduces token usage and latency

## Voice Features

### STT: Web Speech API + Whisper Fallback

**Why dual approach?**
1. **Web Speech API** (Chrome/Edge):
   - Zero latency (runs in browser)
   - No API costs
   - Works offline
   - Limited browser support

2. **Whisper Fallback** (all browsers):
   - Universal support
   - Higher accuracy
   - Requires backend call
   - Small API cost

**Implementation**:
- Try Web Speech API first
- On error or unsupported browser, use MediaRecorder → Whisper

### TTS: OpenAI TTS

**Why not browser TTS?**
- Browser TTS: Robotic, inconsistent across devices
- OpenAI TTS: Natural, consistent, multiple voices
- Trade-off: API cost vs. quality (quality wins)

**Optimization**:
- Cache audio URLs to avoid regenerating
- Stream audio for faster playback

## Streaming Architecture

### Why Server-Sent Events (SSE)?

**Chosen over**: WebSockets, polling

**Reasons**:
1. **Simplicity**: HTTP-based, no connection management
2. **Unidirectional**: Perfect for streaming responses
3. **Automatic Reconnection**: Built into EventSource API
4. **Firewall-friendly**: Works through proxies

**Trade-offs**:
- One-way only (fine for our use case)
- Less efficient than WebSockets for bidirectional

### Token Streaming

**Why stream tokens?**
- **Perceived Performance**: User sees response immediately
- **Engagement**: Keeps user engaged during generation
- **Cancellation**: Can stop generation early if needed

## Database Schema

### Collections

1. **documents**: Metadata about uploaded PDFs
2. **chunks**: Text chunks with embeddings
3. **threads**: Chat sessions
4. **messages**: Chat history

**Why separate collections?**
- **Normalization**: Avoid data duplication
- **Scalability**: Can query/index independently
- **Flexibility**: Easy to add features (e.g., multi-doc threads)

### Why store messages?

**Benefits**:
- Chat history for users
- Analytics and debugging
- Future: conversation context for follow-up questions

**Trade-off**: Storage cost (minimal for text)

## Security Considerations

### Input Validation

- **File size limit**: 25MB prevents abuse
- **File type check**: Only PDFs allowed
- **Pydantic validation**: All API inputs validated

### Prompt Injection Prevention

- **Context delimiting**: Clear separation between user input and context
- **System prompt**: Instructs model to stay grounded
- **No direct interpolation**: User input never directly concatenated

### CORS Configuration

- **Explicit origins**: Only allow specified frontend URLs
- **Credentials**: Allow cookies for future auth

### Secrets Management

- **Environment variables**: All secrets in .env
- **.gitignore**: Prevents committing secrets
- **Vercel/Railway**: Secure secret storage

## Performance Optimizations

### Frontend

1. **React Query**: Cache API responses, reduce redundant calls
2. **Lazy Loading**: Components loaded on demand
3. **Debouncing**: Prevent excessive API calls
4. **Audio Caching**: Reuse generated TTS audio

### Backend

1. **Async I/O**: Non-blocking database and API calls
2. **Batch Embedding**: Process chunks in batches of 100
3. **Connection Pooling**: MongoDB connection reuse
4. **Streaming**: Send tokens as generated, don't wait for completion

### Database

1. **Indexes**: On docId, threadId, createdAt for fast queries
2. **Vector Index**: HNSW for efficient similarity search
3. **Projection**: Only fetch needed fields

## Deployment Strategy

### Frontend: Vercel

**Why Vercel?**
- Built for Next.js
- Global CDN
- Automatic HTTPS
- Preview deployments
- Zero config

### Backend: Railway/Render/Fly.io

**Why containerized?**
- Consistent environment
- Easy scaling
- Portable across platforms

**Why Railway?**
- Simple deployment
- Built-in PostgreSQL/Redis if needed
- Automatic HTTPS
- Generous free tier

### Database: MongoDB Atlas

**Why managed?**
- No ops overhead
- Automatic backups
- Global distribution
- Vector search included

## Scalability Considerations

### Current Limits

- **Single backend instance**: Handles ~100 concurrent users
- **MongoDB free tier**: 512MB storage (~50K chunks)
- **OpenAI rate limits**: 3,500 RPM (gpt-4o-mini)

### Scaling Path

1. **Horizontal scaling**: Add more backend instances (Railway auto-scaling)
2. **Database**: Upgrade Atlas tier for more storage/throughput
3. **Caching**: Add Redis for frequently accessed chunks
4. **CDN**: Cache static assets and audio files
5. **Rate limiting**: Implement per-user limits

## Testing Strategy

### Unit Tests

- Chunking logic
- Embedding adapter
- Vector similarity calculation
- Prompt formatting

### Integration Tests

- Upload → Ingest → Chat flow
- STT/TTS endpoints
- Database operations

### E2E Tests (Playwright)

- Full user journey
- Voice input/output
- Source panel interaction

## Future Architecture Improvements

1. **Conversation Context**: Use thread history for follow-up questions
2. **Hybrid Search**: Combine vector + keyword search
3. **Reranking**: Use cross-encoder to rerank retrieved chunks
4. **Caching**: Cache embeddings for common queries
5. **Multi-tenancy**: User accounts and private documents
6. **Observability**: Add logging, tracing, and metrics

## Lessons Learned

1. **Token-aware chunking is crucial**: Character-based chunking caused context overflow
2. **Streaming improves UX significantly**: Users prefer seeing partial responses
3. **Web Speech API is underrated**: Zero-latency STT is a game-changer
4. **Prompt engineering matters**: Clear instructions reduce hallucinations
5. **MongoDB Atlas Vector Search is production-ready**: Performs well for our scale

## Conclusion

This architecture prioritizes:
- **Developer Experience**: Simple setup, clear structure
- **User Experience**: Fast responses, voice features, mobile-friendly
- **Cost Efficiency**: Affordable at scale with smart model choices
- **Maintainability**: Clear separation of concerns, type safety

Trade-offs were made favoring simplicity and speed-to-market over premature optimization. The system is designed to scale when needed without major refactoring.
