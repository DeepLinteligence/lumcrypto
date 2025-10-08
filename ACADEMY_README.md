# Academy Hub - Server-Side Binance Academy Integration

## Architecture Overview

The Academy Hub fetches educational content from Binance Academy using a **server-side API proxy with intelligent fallback** to avoid CORS issues.

### How It Works

```
Client (/learn or /academy)
   ↓ (fetches from)
Server API Route (/api/academy)
   ↓ (tries)
1. JSON Endpoint (https://academy.binance.com/en/articles.json)
   ↓ (if fails, tries)
2. HTML Parsing (https://academy.binance.com/en/articles)
   ↓ (extracts article links)
3. Returns normalized data with 60-minute cache
```

## Implementation

### 1. **Server API Route** (`/app/api/academy/route.ts`)

- **Runtime**: Node.js (`export const runtime = "nodejs"`)
- **Caching**: 60-minute in-memory cache
- **Purpose**: Fetches from Binance Academy server-side to avoid CORS
- **Fallback**: Tries JSON → HTML parsing → friendly error

**Key Features:**
- ✅ No CORS issues (server-to-server request)
- ✅ **Timeout protection** (8s for JSON, 10s for HTML)
- ✅ **Retry logic** (2 retries for JSON endpoint)
- ✅ **HTML fallback** (parses article links if JSON fails)
- ✅ **60-minute cache** (reduces API calls)
- ✅ Normalized data structure (id, title, summary, url, thumbnail, tags, category)
- ✅ Friendly error messages

**Response Format:**
```json
{
  "source": "Binance Academy",
  "items": [
    {
      "id": "what-is-bitcoin",
      "title": "What is Bitcoin?",
      "summary": "...",
      "url": "https://academy.binance.com/en/articles/what-is-bitcoin",
      "thumbnail": "...",
      "tags": ["bitcoin", "cryptocurrency"],
      "publishedAt": "2024-01-01T00:00:00Z",
      "category": "Crypto Basics"
    }
  ]
}
```

### 2. **Learn Page** (`/app/learn/page.tsx`)

- **Fetching**: Client-side fetch to `/api/academy`
- **Search**: Real-time filtering by title, summary, or tags
- **Layout**: Responsive card grid with images
- **Features**:
  - Loading skeletons
  - Error handling
  - XP display for authenticated users
  - Links to lesson reader with quiz panel

### 3. **Lesson Reader** (`/app/academy/read/[id]/page.tsx`)

- Displays lesson in sandboxed iframe
- Shows quiz panel below content
- Tracks quiz attempts and awards XP
- Only allows Binance Academy URLs for security

## API Strategy

### Primary Source: JSON Endpoint
**URL**: `https://academy.binance.com/en/articles.json`
- 8-second timeout
- 2 retries with 1-second delay
- Validates content-type is JSON
- Normalizes response structure

### Fallback: HTML Parsing
**URL**: `https://academy.binance.com/en/articles`
- 10-second timeout
- Regex pattern: `/href="(\/en\/articles\/[^"]+)"[^>]*>(?:<[^>]*>)*([^<]+)/gi`
- Extracts up to 50 article links
- Deduplicates results
- HTML entity decoding

### Error Handling
If both sources fail:
```json
{
  "source": "Binance Academy",
  "items": [],
  "error": "Unable to fetch lessons from Binance Academy. This could be due to network issues or API changes. Please try again later.",
  "timestamp": "2025-10-06T12:00:00.000Z"
}
```

### Caching
- **Duration**: 60 minutes
- **Storage**: In-memory (process-level)
- **Benefits**: Reduces load on Binance, faster response times
- **Console logs**: Shows cache hits/misses for debugging

## Security Features

### CORS Prevention
- ✅ Client **never** fetches external URLs directly
- ✅ Server acts as proxy (no CORS restrictions)
- ✅ Client only fetches from same-origin `/api/academy`

### Content Security
- ✅ Lesson iframes are sandboxed
- ✅ Only Binance Academy URLs allowed in reader
- ✅ XSS protection via Next.js built-in escaping

## Database Integration

### Quiz System
- Quizzes stored in `quizzes` table linked to `academy_lessons`
- Users earn XP for correct answers (tracked in `quiz_attempts`)
- XP stored in `users.xp` column

### Pre-seeded Data
5 sample quizzes included covering crypto basics, trading, and security.

## Testing

### Test the API Route
```bash
curl http://localhost:3000/api/academy
```

## Deployment Checklist

- [x] Server API route configured with Node.js runtime
- [x] CORS handled via server-side proxy
- [x] Error handling for failed fetches
- [x] Frontend never fetches external URLs directly
- [x] Quiz system integrated with XP rewards
- [x] Database schema created and seeded
- [x] Proper attribution to Binance Academy

## Summary

✅ **Server-side API proxy** with Node.js runtime
✅ **Timeout + retry logic** (8s timeout, 2 retries)
✅ **Intelligent fallback** (JSON → HTML parsing)
✅ **60-minute cache** reduces API load
✅ **No CORS issues** - client only calls `/api/academy`
✅ **Friendly error messages** when both sources fail
✅ **HTML parsing** extracts up to 50 articles as fallback
✅ **Quiz system** fully functional with XP rewards

## Expected Behavior

### Scenario 1: JSON Endpoint Works
- Server fetches JSON successfully
- Returns full article metadata (title, summary, thumbnail, tags)
- Caches for 60 minutes
- **Best case** ✅

### Scenario 2: JSON Fails, HTML Works
- Server retries JSON 2 times
- Falls back to HTML parsing
- Extracts article titles and URLs
- No summaries/thumbnails (limitations of HTML parsing)
- Caches for 60 minutes
- **Still works** ⚠️

### Scenario 3: Both Fail
- Returns friendly error message
- Shows "Unable to fetch lessons..." on frontend
- No crashes or blank screens
- User can refresh to try again
- **Graceful degradation** 🔄

## Console Logs (for debugging)

```
[Academy API] Cache miss, fetching fresh data...
[Academy API] Attempt 1/3: Fetching JSON endpoint...
[Academy API] ✓ JSON endpoint returned 45 articles
[Academy API] ✓ Successfully fetched 45 articles, cached for 60 minutes
```

Or if JSON fails:
```
[Academy API] Attempt 1/3: Fetching JSON endpoint...
[Academy API] Attempt 1 failed: fetch failed
[Academy API] Attempt 2/3: Fetching JSON endpoint...
[Academy API] JSON endpoint returned 404, skipping...
[Academy API] JSON endpoint failed, trying HTML fallback...
[Academy API] Fallback: Parsing HTML for article links...
[Academy API] ✓ HTML parsing extracted 50 articles
[Academy API] ✓ Successfully fetched 50 articles, cached for 60 minutes
```
