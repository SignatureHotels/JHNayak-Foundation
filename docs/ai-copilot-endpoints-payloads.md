# AI Copilot URLs, Payloads, and Responses

This document is for the backend / external AI team. It shows how the frontend sends questions, which NestJS endpoints receive them, what payload is forwarded to external services, and what response shape the UI expects.

Important:
- Do not put real API keys or JWT tokens in shared screenshots or logs.
- The Nest backend does not use a global `/api` prefix in code. Local direct API paths are like `/ai-integration/chat/stream`.
- In deployed environments a proxy may expose these as `/api/...` or `/api/v1/...`.
- After the VAPT 3.3 fix, the backend does not trust frontend `username`. It uses the authenticated JWT email for internal session ownership checks, removes `username` from the body, and forwards the logged-in user's existing bearer token to Argus AI in `Authorization`.

## URL Mapping

| Layer | Base URL | Example |
| --- | --- | --- |
| Frontend local dev proxy | `http://localhost:3000/api/v1` | `POST /api/v1/ai-integration/chat/stream` |
| Backend local direct | `http://localhost:8080` | `POST /ai-integration/chat/stream` |
| Deployed app proxy | `https://dev.argus.bernailab.com/api` | `POST /api/ai-integration/chat/stream` |
| External Argus AI service | `CHATROOM_ARGUS_AI_URL` | `POST <CHATROOM_ARGUS_AI_URL>/chat/stream` |
| External chatroom sentiment service | `CHATROOM_API_BASE_URL` | `POST <CHATROOM_API_BASE_URL>/sentiment/filtered-sentiment` |

`CHATROOM_ARGUS_AI_URL` supports either style:

```env
CHATROOM_ARGUS_AI_URL=https://nonrecitative-grayce-limicolous.ngrok-free.dev
```

or the exact streaming endpoint:

```env
CHATROOM_ARGUS_AI_URL=https://nonrecitative-grayce-limicolous.ngrok-free.dev/chat/stream
```

When the exact streaming endpoint is configured, the backend will not append `/chat/stream` again.

## Auth Headers

Browser to Nest backend:

```http
Authorization: Bearer <user_jwt>
Content-Type: application/json
Accept: text/event-stream
```

Nest backend to external Argus AI:

```http
Authorization: Bearer <logged_in_user_jwt_from_incoming_request>
Content-Type: application/json
Accept: text/event-stream
ngrok-skip-browser-warning: 1
```

The Nest backend does not generate a separate Argus AI token and does not use `CHATROOM_ARGUS_AI_API` for per-user chat. The AI service should validate the forwarded logged-in user JWT and extract the user from claims like:

```json
{
  "sub": "support@bernailab.com",
  "preferred_username": "support@bernailab.com",
  "email": "support@bernailab.com"
}
```

Required backend config:

```env
CHATROOM_ARGUS_AI_URL=https://nonrecitative-grayce-limicolous.ngrok-free.dev
```

Do not configure `CHATROOM_ARGUS_AI_API` for this flow. A static token causes all rows in Argus AI storage to be associated with the static token subject, for example `alice`, instead of the actual logged-in application user.

## Common Chat Payload

Shared TypeScript type:

```ts
interface ChatRequestPayload {
  question: string;
  stock_id?: number;
  username?: string;
  session_id?: string;
  chat_time?: string;
  chatbot_mode?: string;
}
```

Security behavior:

```ts
// Frontend should omit username.
// If username is sent, backend removes it before calling Argus AI.
delete forwardedPayload.username;

// Backend forwards the incoming logged-in user's bearer token to Argus AI.
headers['Authorization'] = incomingRequest.headers.authorization;
```

## 1. Streaming Chat Endpoint

Used by:
- Research Copilot stock chat
- Analytics Copilot global chat
- Chatroom / Argus AI chat

Browser endpoint:

```http
POST /ai-integration/chat/stream
```

Deployed proxy example:

```http
POST https://dev.argus.bernailab.com/api/ai-integration/chat/stream
```

Backend forwards to:

```http
POST <CHATROOM_ARGUS_AI_URL>/chat/stream
```

### Research Copilot - Stock Mode Payload

```json
{
  "question": "How strong are this company's fundamentals?",
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "chat_time": "2026-06-01T08:00:00.000Z",
  "chatbot_mode": "stock",
  "stock_id": 8540
}
```

Forwarded payload to Argus AI:

```json
{
  "question": "How strong are this company's fundamentals?",
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "chat_time": "2026-06-01T08:00:00.000Z",
  "chatbot_mode": "stock",
  "stock_id": 8540
}
```

Forwarded identity:

```http
Authorization: Bearer <logged-in user JWT whose sub/preferred_username/email identifies support@bernailab.com>
```

Argus AI should validate the JWT and use `sub` / `preferred_username` / `email` as the stored chat `user_id` instead of using a fixed service-token subject such as `alice`.

### Analytics Copilot - Global Mode Payload

```json
{
  "question": "What's the current state of my portfolio?",
  "session_id": "550e8400-e29b-41d4-a716-446655440001",
  "chat_time": "2026-06-01T08:00:00.000Z",
  "chatbot_mode": "global"
}
```

### Chatroom / Argus AI - Chatroom Mode Payload

```json
{
  "question": "What happened to this stock today?",
  "stock_id": 8540,
  "session_id": "550e8400-e29b-41d4-a716-446655440002",
  "chat_time": "2026-06-01T08:00:00.000Z",
  "chatbot_mode": "chatroom"
}
```

### Streaming Response Expected By UI

Content type:

```http
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
X-Accel-Buffering: no
```

The frontend accepts SSE events in this style:

```text
data: {"event_type":"start","message":"Starting..."}

data: {"event_type":"step_complete","message":"Searching relevant information..."}

data: {"data_type":"answer_creation_complete","data":{"final_answer":"Final user-facing answer.","session_id":"550e8400-e29b-41d4-a716-446655440000","sources":["source name"],"source_urls":["https://example.com"],"main_source_urls":["https://example.com/article"],"causality_analysis":"Optional causality text.","relevant_messages":[],"chat_data_filename":"chat-data.json","csv_download_url":"/stock-comments/download/result.csv"}}

data: [DONE]
```

The final event can also be shaped like this:

```json
{
  "event_type": "final",
  "answer": "Final user-facing answer.",
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "sources": ["source name"],
  "source_urls": ["https://example.com"],
  "main_source_urls": ["https://example.com/article"],
  "causality_analysis": "Optional causality text.",
  "relevant_messages": [],
  "chat_data_filename": "chat-data.json"
}
```

For VAPT 3.4, external AI should not stream internal implementation details such as:
- SQL queries
- database table or view names
- chain-of-thought / hidden reasoning
- backend workflow details
- tool execution traces
- Python code execution output
- confidence scores or model internals not meant for users

## 2. Synchronous Chat Endpoint

Browser endpoint:

```http
POST /ai-integration/chat
```

Backend forwards to:

```http
POST <CHATROOM_ARGUS_AI_URL>/chat
```

Payload is the same `ChatRequestPayload` used for streaming.

Example response:

```json
{
  "answer": "Final user-facing answer.",
  "sources": ["source name"],
  "source_urls": ["https://example.com"],
  "main_source_urls": ["https://example.com/article"],
  "stock_id": 8540,
  "causality_analysis": "Optional causality text.",
  "chat_data_filename": "chat-data.json",
  "sentiment_analysis": {}
}
```

## 3. Chat Data File Endpoint

Browser endpoint:

```http
GET /ai-integration/chat/data/:filename
```

Backend forwards to:

```http
GET <CHATROOM_ARGUS_AI_URL>/chat/data/:filename
```

Example:

```http
GET /ai-integration/chat/data/chat-data.json
```

Example response:

```json
{
  "total_found": 2,
  "results": [
    {
      "message_id": "123",
      "text": "Matched message text",
      "source_name": "Reddit",
      "main_source_url": "https://example.com/thread"
    }
  ],
  "csv_download_url": "/stock-comments/download/results.csv"
}
```

## 4. Research Copilot History Endpoints

These endpoints read persisted copilot history from our database views.

After the VAPT 3.3 fix:
- The backend ignores the query `username`.
- The backend uses the authenticated JWT email.
- A user can only read/delete sessions belonging to their own account.
- If a submitted `session_id` belongs to another user, backend returns `403 Forbidden`.

### Stock Chat History

```http
GET /research-copilot/history/:stockId?limit=500&offset=0&sessionId=<session_id>&username=<ignored>
```

Example response:

```json
[
  {
    "chat_id": "1001",
    "user_id": "authenticated-user@example.com",
    "session_id": "550e8400-e29b-41d4-a716-446655440000",
    "conversation": {
      "question": "How strong are fundamentals?",
      "answer": "Final answer text"
    },
    "stock_id": 8540,
    "message_time": "2026-06-01T08:00:00.000Z",
    "context": {},
    "metadata": {}
  }
]
```

### Portfolio / Global Chat History

```http
GET /research-copilot/history/portfolio/global?limit=500&offset=0&sessionId=<session_id>&username=<ignored>
```

Example response:

```json
[
  {
    "chat_id": "2001",
    "user_id": "authenticated-user@example.com",
    "session_id": "550e8400-e29b-41d4-a716-446655440001",
    "conversation": {
      "question": "What's the current state of my portfolio?",
      "answer": "Final answer text"
    },
    "message_time": "2026-06-01T08:00:00.000Z",
    "context": {},
    "metadata": {}
  }
]
```

### Delete Chat Session

```http
DELETE /research-copilot/history/:sessionId
```

Success response:

```http
204 No Content
```

Forbidden response when the session belongs to another user:

```json
{
  "statusCode": 403,
  "message": "You can only access chat sessions associated with your account",
  "error": "Forbidden"
}
```

## 5. Research Copilot Data Endpoints

These are database-backed endpoints used to populate the Research Copilot page.

| Method | Endpoint | Payload | Response |
| --- | --- | --- | --- |
| `GET` | `/research-copilot/executive-summary/:stockId` | None | `CompanyExecutiveSummary[]` |
| `GET` | `/research-copilot/prompt-suggestions/:stockId` | None | `PromptSuggestion[]` |
| `GET` | `/research-copilot/growth-history/:stockId` | None | `CompanyGrowthHistory[]` |
| `GET` | `/research-copilot/user-prompts/:stockId` | None | `UserPrompt[]` |
| `GET` | `/research-copilot/reports/:promptId` | None | `ResearchReport[]` |
| `GET` | `/research-copilot/report-sharing/:reportId` | None | `ReportSharing[]` |
| `GET` | `/research-copilot/get-report?stockId=8540&date=2026-06-01` | None | PDF stream |

Report endpoint forwards to:

```http
GET <EXECUTIVE_SUMMARY_STOCK_REPORT_URL>/get-report?date=2026-06-01&stock_id=8540
```

## 6. Chatroom Filtered Sentiment Endpoint

Browser endpoint:

```http
POST /chatroom-listening/external/filtered-sentiment
```

Backend forwards to:

```http
POST <CHATROOM_API_BASE_URL>/sentiment/filtered-sentiment
```

Browser payload:

```json
{
  "stock_id": 8540,
  "dates": ["2026-06-01"],
  "filters": {
    "source_names": ["Reddit"],
    "influencers": ["some-author"],
    "platforms": ["Social"],
    "countries": ["United States"],
    "main_source_urls": ["https://example.com/thread"]
  },
  "include_messages": true,
  "include_keyword_samples": true
}
```

Forwarded payload:

```json
{
  "stock_id": "8540",
  "dates": ["2026-06-01"],
  "filters": {
    "source_names": ["Reddit"],
    "influencers": ["some-author"],
    "platforms": ["Social"],
    "countries": ["United States"],
    "main_source_urls": ["https://example.com/thread"]
  },
  "include_messages": true,
  "include_keyword_samples": true
}
```

Example response:

```json
{
  "success": true,
  "stock_id": "8540",
  "ticker": "ARX",
  "company_name": "Example Company",
  "filters_applied": {
    "source_names": ["Reddit"],
    "influencers": ["some-author"],
    "platforms": ["Social"],
    "countries": ["United States"],
    "main_source_urls": ["https://example.com/thread"]
  },
  "date_results": [
    {
      "date": "2026-06-01",
      "total_messages": 10,
      "avg_sentiment_score": 0.35,
      "sentiment_label": "positive",
      "messages": []
    }
  ],
  "total_dates": 1,
  "total_messages": 10,
  "overall_avg_sentiment": 0.35,
  "overall_sentiment_label": "positive",
  "overall_weighted_sentiment": 0.42,
  "overall_weighted_label": "positive",
  "wordcloud": []
}
```

## 7. Chatroom Metadata Endpoint

Browser endpoint:

```http
GET /chatroom-listening/external/metadata/:stockId
```

Backend forwards to:

```http
POST <CHATROOM_API_BASE_URL>/sentiment/stock-metadata/metadata
```

Forwarded payload:

```json
{
  "stock_id": "8540"
}
```

Example response:

```json
{
  "success": true,
  "stock_id": "8540",
  "ticker": "ARX",
  "company_name": "Example Company",
  "source_names": ["Reddit", "X"],
  "influencers": ["some-author"],
  "platforms": ["Social"],
  "countries": ["United States"],
  "main_source_urls": ["https://example.com/thread"],
  "available_dates": ["2026-06-01"],
  "total_messages": 100,
  "total_influencer_messages": 25,
  "date_range": {}
}
```

## 8. Stock Comment Search Endpoint

Browser endpoint:

```http
POST /chatroom-listening/stock-comments/search
```

Backend forwards to:

```http
POST <CHATROOM_API_BASE_URL>/stock-comments/search
```

Payload:

```json
{
  "stock_id": 8540,
  "text": "show similar comments about today's price move",
  "top_k": 20
}
```

Example response:

```json
{
  "match_count": 2,
  "results": [
    {
      "message_id": "123",
      "text": "Matched comment text",
      "similarity": 0.92,
      "source": "Reddit"
    }
  ],
  "csv_download_url": "/stock-comments/download/results.csv"
}
```

## 9. Chatroom DB Endpoints Used By UI

These endpoints are served by our Nest backend from database views.

| Method | Endpoint | Query/Payload | Response |
| --- | --- | --- | --- |
| `GET` | `/chatroom-listening/filters` | None | `StocksChatroomFilters[]` |
| `GET` | `/chatroom-listening/sentiment-analysis/:stockId` | `startDate`, `endDate`, `sentimentLabel` | `StocksSentimentAnalysis[]` |
| `GET` | `/chatroom-listening/price-data-history/:stockId` | `startDate`, `endDate` | `StocksPriceDataHistory[]` |
| `GET` | `/chatroom-listening/word-cloud-metrics/:stockId` | None | `StocksWordCloudMetrics[]` |
| `GET` | `/chatroom-listening/stocks-alerts/:stockId` | `limit`, `offset`, `startDate`, `endDate`, `alertType`, `excludeAlertTypes` | Paginated alerts |
| `GET` | `/chatroom-listening/ai-chat-interactions/:stockId` | `limit`, `offset`, `session_id`, `username` | Paginated chat interactions |
| `GET` | `/chatroom-listening/stocks-news-chat/:stockId` | `limit`, `offset` | Paginated news chat |
| `GET` | `/chatroom-listening/chat-sentiments/:stockId` | `startDate`, `endDate` | `ChatroomStocksChatSentiments[]` |
| `GET` | `/chatroom-listening/sentiment-latest/:stockId` | None | `StocksSentimentLatest[]` |
| `GET` | `/chatroom-listening/stock-comments/download/:filename` | None | CSV file |
| `DELETE` | `/chatroom-listening/ai-chat-interactions/:sessionId` | None | No content |

## External AI Team Checklist

For VAPT 3.2 and 3.4, the external AI service should ensure:

1. User prompts cannot directly invoke backend tools like `execute_python_code`.
2. Python/code execution tools are disabled for normal user chat or isolated behind strict allowlists.
3. Responses do not expose runtime information such as UID, hostname, OS, Python version, file paths, environment variables, or internal service names.
4. Responses do not expose SQL queries, table/view names, backend workflow traces, hidden reasoning, confidence internals, or intermediate analysis.
5. Streamed events separate safe user-facing status from internal trace data.
6. Final response should be a concise user-facing answer plus approved metadata only.
