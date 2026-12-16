# ExamOS: GHD Learn's grounded AI study pipeline

ExamOS turns a student's own study material (lecture handouts, notes, past questions) into a knowledge map, quizzes and a study plan. It answers **from the student's material, not the internet**, because lecturers' handouts often define things differently from general sources, and exams are marked against the handout.

It is part of **GHD Learn**, a learning platform I build and use with my own students in Nigeria.

> Status: working code in active development. There is no automated test suite yet (see [Known gaps](#known-gaps)).

## How it works

```
Upload (PDF / DOCX / image)
  -> parse text (pdf-parse, mammoth; Gemini Vision for images)
  -> BullMQ job on Redis (3 attempts, exponential backoff)
  -> chunk: RecursiveCharacterTextSplitter, 1,500 chars, 200 overlap
  -> embed each chunk: text-embedding-3-small (OpenAI-compatible API)
  -> store: MySQL MaterialChunk (text + JSON vector)  AND  Pinecone (metadata: workspaceId, materialId)
  -> generate: knowledge map, topics, quizzes, planner (Gemini, JSON output)
  -> notify the student over Socket.IO

Retrieval for a topic:
  Pinecone query topK=3, filtered by workspaceId
    -> if Pinecone fails or is not configured: keyword fallback over the MySQL chunks
```

| Concern | How it is handled | Where |
|---|---|---|
| Free-tier rate limits | Rotates through every configured key; exponential backoff on 429, 5xx, network and JSON-parse errors; at most 5 attempts | `backend/services/bluesMindsService.js` |
| Vector-store outage | Vectors stored twice (MySQL + Pinecone); keyword fallback | `backend/services/examAiPipeline.js` |
| Malformed model output | Strips code fences and stray prose before `JSON.parse`, then retries | `bluesMindsService.js` |
| Long jobs | BullMQ queue with retries; stuck materials re-queued on start-up | `backend/services/examos.queue.js`, `server.js` |
| Prompt injection | User material wrapped in `<untrusted_context>` with a directive never to obey it | `bluesMindsService.js` |
| Data isolation | Every chunk tagged with its `workspaceId`; retrieval filters on it | `examAiPipeline.js` |

The repo also contains a **code-review agent** (`backend/src/reviewer/`): it tries several hosted models in turn over three passes, repairs JSON output, caches results in Redis, and returns a labelled fallback result instead of crashing.

## Stack

- **Back end:** Node.js, Express 5, Prisma ORM on **MySQL** (63 models), Redis + BullMQ, Socket.IO, Cloudinary, JWT, helmet, hpp, express-rate-limit, zod
- **AI:** Gemini via `@google/genai` and an OpenAI-compatible gateway, OpenRouter, Pinecone, LangChain text splitter
- **Front end:** React + Vite (`frontend/`), Monaco editor, Paystack, socket.io-client

## Run locally

```bash
# back end
cd backend
cp .env.example .env        # fill in DATABASE_URL, REDIS_URL, JWT_SECRET and at least one AI key
npm install
npx prisma generate
npx prisma db push
npm run dev

# front end
cd ../frontend
cp .env.example .env        # VITE_API_URL=http://localhost:<PORT>
npm install
npm run dev
```

Redis is needed for the job queue. Pinecone is optional: without it, retrieval uses the keyword fallback.

## Evaluation

I benchmarked the retrieval fallback offline on a 24-question test set against a 51-chunk document. On topic-style queries, the keyword fallback put the right passage in the top 3 for 75% of questions; BM25 did so for 96%. Code, test set and raw results: **[tngi-reliability-lab](https://github.com/mr2340/tngi-reliability-lab)**.

## Known gaps

- No automated tests yet. The next step is unit tests for chunking, retrieval and JSON repair.
- The keyword fallback ignores the vectors already stored in MySQL. Planned: BM25, or cosine similarity over the stored vectors.
- No per-call latency or token logging yet.

## Author

Awolola Victor Ayomide (Graphic Heart) · [github.com/mr2340](https://github.com/mr2340) · [LinkedIn](https://www.linkedin.com/in/victor-awolola-46b323402)

This public copy excludes environment files, uploads, database dumps and one-off debug scripts.
