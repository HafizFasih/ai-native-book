# Content Tabs - Architecture Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                          USER INTERFACE                              │
│                        (Docusaurus Page)                             │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      ContentTabs Component                           │
│                     (src/components/ContentTabs)                     │
│                                                                       │
│  ┌───────────┐  ┌──────────┐  ┌──────────────┐                     │
│  │ Original  │  │ Summary  │  │ Personalized │                     │
│  │   Tab     │  │   Tab    │  │     Tab      │                     │
│  │           │  │  [Lock]  │  │   [Lock]     │                     │
│  └─────┬─────┘  └────┬─────┘  └──────┬───────┘                     │
│        │             │                │                              │
│        │             │                └──────┐                       │
│        │             │                       │                       │
└────────┼─────────────┼───────────────────────┼───────────────────────┘
         │             │                       │
         │             │                       │
    ┌────▼─────┐  ┌───▼────────────────┐  ┌──▼─────────────────┐
    │ Display  │  │ Check Auth         │  │ Check Auth         │
    │ Original │  │ Session            │  │ Session            │
    │ Content  │  └────┬───────────────┘  └──┬─────────────────┘
    └──────────┘       │                      │
                       │                      │
                  ┌────▼──────────────────────▼────┐
                  │   Better Auth (Session Check)  │
                  │   (src/lib/auth-client.ts)     │
                  └────┬──────────────────────┬────┘
                       │                      │
                ┌──────▼──────────┐    ┌─────▼───────────────┐
                │ Not Logged In   │    │ Logged In           │
                │ Show Lock UI    │    │ Proceed to API      │
                └─────────────────┘    └─────┬───────────────┘
                                             │
                    ┌────────────────────────┼────────────────────────┐
                    │                        │                        │
          ┌─────────▼─────────┐    ┌────────▼────────┐    ┌─────────▼─────────┐
          │  API: Summary     │    │ API: Personalized│    │  Auth: Verify     │
          │  POST /summary    │    │ POST /personalized│   │  Session Token    │
          └─────────┬─────────┘    └────────┬─────────┘    └───────────────────┘
                    │                       │
                    │                       │
┌───────────────────┴───────────────────────┴──────────────────────────┐
│                      Express API Server                               │
│                        (server.js)                                    │
│                    Port 3001 (Development)                           │
└───────────────────┬───────────────────────┬──────────────────────────┘
                    │                       │
          ┌─────────▼─────────┐    ┌────────▼─────────┐
          │ Check Database    │    │ Verify User Auth │
          │ for Cached Content│    │ Check Session    │
          └─────────┬─────────┘    └──────────────────┘
                    │
            ┌───────┴───────┐
            │               │
      ┌─────▼─────┐   ┌─────▼─────┐
      │  Found    │   │ Not Found │
      │  Return   │   │ Generate  │
      │  Cached   │   │ New       │
      └───────────┘   └─────┬─────┘
                            │
                  ┌─────────▼─────────┐
                  │  LLM API Call     │
                  │  (OpenAI/Claude)  │
                  └─────────┬─────────┘
                            │
                  ┌─────────▼─────────┐
                  │ AI-Generated      │
                  │ Content           │
                  └─────────┬─────────┘
                            │
                  ┌─────────▼─────────┐
                  │ Save to Database  │
                  │ Return to Client  │
                  └───────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      PostgreSQL Database (Neon)                      │
│                                                                       │
│  ┌─────────────────────┐        ┌───────────────────────┐          │
│  │  page_summaries     │        │ personalized_content  │          │
│  ├─────────────────────┤        ├───────────────────────┤          │
│  │ id (PK)             │        │ id (PK)               │          │
│  │ page_path (UNIQUE)  │        │ user_id (FK)          │          │
│  │ summary             │        │ page_path             │          │
│  │ generated_at        │        │ is_technical          │          │
│  │ updated_at          │        │ learning_style        │          │
│  └─────────────────────┘        │ personalized_text     │          │
│                                  │ generated_at          │          │
│  ┌─────────────────────┐        │ updated_at            │          │
│  │  users (existing)   │        └───────────────────────┘          │
│  ├─────────────────────┤                                            │
│  │ id (PK)             │◄───────────────┐                           │
│  │ email               │                │                           │
│  │ name                │                │                           │
│  │ ...                 │                │                           │
│  └─────────────────────┘                │                           │
│                                          │                           │
│  ┌─────────────────────┐                │                           │
│  │  sessions (existing)│                │                           │
│  ├─────────────────────┤                │                           │
│  │ id (PK)             │                │                           │
│  │ user_id (FK)        │────────────────┘                           │
│  │ token (UNIQUE)      │                                            │
│  │ expires_at          │                                            │
│  │ ...                 │                                            │
│  └─────────────────────┘                                            │
└───────────────────────────────────────────────────────────────────────┘
```

## Component Flow Diagram

### Original Tab (No Auth Required)

```
User clicks "Original" tab
         │
         ▼
Display content immediately
         │
         ▼
Done ✓
```

### Summary Tab (Auth Required)

```
User clicks "Summary" tab
         │
         ├─ Not logged in?
         │       │
         │       ▼
         │  Show "Login Required" message
         │       │
         │       ▼
         │  User clicks "Go to Login"
         │       │
         │       ▼
         │  Redirect to auth page
         │       │
         │       ▼
         │  User logs in
         │       │
         │       ▼
         │  Redirect back to lesson
         │
         ├─ Logged in?
         │       │
         │       ▼
         │  Check if summary in component state
         │       │
         │       ├─ Yes? Display it
         │       │
         │       ├─ No? Fetch from API
         │             │
         │             ▼
         │        POST /api/content/summary
         │             │
         │             ▼
         │        Server checks DB cache
         │             │
         │             ├─ Cached? Return it
         │             │
         │             ├─ Not cached?
         │                   │
         │                   ▼
         │              Call LLM API
         │                   │
         │                   ▼
         │              Generate summary
         │                   │
         │                   ▼
         │              Save to DB
         │                   │
         │                   ▼
         │              Return to client
         │
         ▼
    Display summary
         │
         ▼
    Done ✓
```

### Personalized Tab (Auth + Settings)

```
User clicks "Personalized" tab
         │
         ├─ Not logged in?
         │       │
         │       ▼
         │  Show "Login Required" message
         │       │
         │       ▼
         │  (Same login flow as Summary)
         │
         ├─ Logged in?
         │       │
         │       ▼
         │  Show settings panel
         │       │
         │       ├─ User adjusts settings
         │       │       │
         │       │       ▼
         │       │  Update settings state
         │       │       │
         │       │       ▼
         │       │  Clear cached content
         │       │
         │       ▼
         │  User clicks "Apply & Regenerate"
         │       │
         │       ▼
         │  Check if content in state with current settings
         │       │
         │       ├─ Yes? Display it
         │       │
         │       ├─ No? Fetch from API
         │             │
         │             ▼
         │        POST /api/content/personalized
         │             │
         │             ▼
         │        Server verifies auth token
         │             │
         │             ├─ Invalid? Return 401
         │             │
         │             ├─ Valid?
         │                   │
         │                   ▼
         │              Check DB cache (user + page + settings)
         │                   │
         │                   ├─ Cached? Return it
         │                   │
         │                   ├─ Not cached?
         │                         │
         │                         ▼
         │                    Call LLM API with settings
         │                         │
         │                         ▼
         │                    Generate personalized content
         │                         │
         │                         ▼
         │                    Save to DB (linked to user)
         │                         │
         │                         ▼
         │                    Return to client
         │
         ▼
    Display personalized content
         │
         ▼
    Done ✓
```

## Data Flow Diagram

### Summary Generation

```
┌──────────────┐
│ Lesson Page  │
│ (Markdown)   │
└──────┬───────┘
       │
       │ 1. Extract text content
       ▼
┌──────────────┐
│ ContentTabs  │
│ Component    │
└──────┬───────┘
       │
       │ 2. POST { pagePath, content }
       ▼
┌──────────────┐
│ API Server   │
│ /summary     │
└──────┬───────┘
       │
       │ 3. Check cache
       ▼
┌──────────────┐        ┌──────────────┐
│ Database     │◄──────►│ Found?       │
│ Query        │        │ Return cached│
└──────────────┘        └──────┬───────┘
       │                       │
       │ 4. Not found          │ 6. Return to client
       ▼                       │
┌──────────────┐               │
│ LLM API      │               │
│ (OpenAI)     │               │
└──────┬───────┘               │
       │                       │
       │ 5. Generated content  │
       ▼                       │
┌──────────────┐               │
│ Save to DB   │               │
└──────┬───────┘               │
       │                       │
       └───────────────────────┘
                │
                ▼
       ┌──────────────┐
       │ Display to   │
       │ User         │
       └──────────────┘
```

### Personalized Content Generation

```
┌──────────────┐
│ User         │
│ Settings     │
└──────┬───────┘
       │
       │ 1. Technical level + Learning style
       ▼
┌──────────────┐
│ ContentTabs  │
│ Component    │
└──────┬───────┘
       │
       │ 2. POST { pagePath, content, settings }
       │    + Authorization: Bearer <token>
       ▼
┌──────────────┐
│ API Server   │
│/personalized │
└──────┬───────┘
       │
       │ 3. Verify session token
       ▼
┌──────────────┐
│ Check user   │
│ in sessions  │
└──────┬───────┘
       │
       ├─ Invalid? Return 401
       │
       ├─ Valid?
       │   │
       │   │ 4. Check cache (user + page + settings)
       │   ▼
       │ ┌──────────────┐        ┌──────────────┐
       │ │ Database     │◄──────►│ Found?       │
       │ │ Query        │        │ Return cached│
       │ └──────────────┘        └──────┬───────┘
       │        │                       │
       │        │ 5. Not found          │ 8. Return to client
       │        ▼                       │
       │ ┌──────────────┐               │
       │ │ LLM API      │               │
       │ │ with custom  │               │
       │ │ prompt       │               │
       │ └──────┬───────┘               │
       │        │                       │
       │        │ 6. Personalized       │
       │        ▼                       │
       │ ┌──────────────┐               │
       │ │ Save to DB   │               │
       │ │ (user_id)    │               │
       │ └──────┬───────┘               │
       │        │                       │
       │        └───────────────────────┘
       │                 │
       │                 ▼
       │        ┌──────────────┐
       │        │ Display to   │
       │        │ User         │
       │        └──────────────┘
       │
       ▼
     Done
```

## State Management

### ContentTabs Component State

```typescript
interface ContentTabsState {
  activeTab: 'original' | 'summary' | 'personalized';
  summaryContent: string | null;
  personalizedContent: string | null;
  isLoading: boolean;
  error: string | null;
  showSettings: boolean;
  settings: {
    isTechnical: boolean;
    learningStyle: 'visual' | 'practical' | 'balanced';
  };
}
```

### State Transitions

```
Initial State:
  activeTab = 'original'
  summaryContent = null
  personalizedContent = null
  isLoading = false
  error = null

User clicks Summary tab:
  activeTab = 'summary'
  isLoading = true
  → Fetch summary from API
  → On success:
      summaryContent = <AI-generated>
      isLoading = false
  → On error:
      error = <error message>
      isLoading = false

User clicks Personalized tab:
  activeTab = 'personalized'
  isLoading = true
  → Fetch personalized from API
  → On success:
      personalizedContent = <AI-generated>
      isLoading = false
  → On error:
      error = <error message>
      isLoading = false

User changes settings:
  settings = <new values>
  personalizedContent = null  // Clear cache
  → (Re-fetch on next "Apply")
```

## Caching Strategy

### Summary Cache

```
Key: page_path
Value: summary text
Scope: Global (all users see same summary)
Invalidation: Manual (delete DB row)
TTL: Infinite (cached forever)
```

### Personalized Cache

```
Key: (user_id, page_path, is_technical, learning_style)
Value: personalized text
Scope: Per-user (each user has their own)
Invalidation: Settings change triggers new generation
TTL: Infinite (cached until settings change)
```

### Cache Hit Rates

```
First visit:
  - Summary: Cache MISS → Generate → Store
  - Personalized: Cache MISS → Generate → Store

Subsequent visits (same user, same settings):
  - Summary: Cache HIT → Return instantly
  - Personalized: Cache HIT → Return instantly

Settings change:
  - Summary: Cache HIT (unaffected)
  - Personalized: Cache MISS → Generate → Store new entry
```

## Security Model

### Authentication Flow

```
Client Request
     │
     ▼
Include session token in Authorization header
     │
     ▼
Server receives request
     │
     ▼
Extract token from header
     │
     ▼
Query sessions table
     │
     ├─ Token not found? → 401 Unauthorized
     ├─ Token expired? → 401 Unauthorized
     ├─ Token valid?
           │
           ▼
      Retrieve user_id
           │
           ▼
      Process request with user context
           │
           ▼
      Return response
```

### Authorization Levels

```
Original Tab:
  - No authentication required
  - Public access

Summary Tab:
  - Authentication required
  - Any logged-in user can access
  - Content shared across users

Personalized Tab:
  - Authentication required
  - Content isolated per user
  - User can only access their own personalized content
```

## Performance Considerations

### Loading Times

```
Original Tab:
  - Instant (no API call)
  - Render time: <50ms

Summary Tab (cached):
  - Database query: ~10-20ms
  - Total time: ~50-100ms

Summary Tab (not cached):
  - LLM API call: ~10-30 seconds
  - Database save: ~10-20ms
  - Total time: ~10-30 seconds

Personalized Tab (cached):
  - Database query: ~10-20ms
  - Total time: ~50-100ms

Personalized Tab (not cached):
  - LLM API call: ~10-30 seconds
  - Database save: ~10-20ms
  - Total time: ~10-30 seconds
```

### Optimization Techniques

1. **Lazy Loading**: Content only fetched when tab clicked
2. **Component State Caching**: Avoid re-fetching during same session
3. **Database Indexes**: Fast lookups on common queries
4. **Connection Pooling**: Reuse database connections
5. **API Rate Limiting**: Prevent abuse (to be added)

## Error Handling Matrix

| Error Type | Location | Handler | User Message |
|------------|----------|---------|--------------|
| Network error | API call | try/catch | "Failed to connect. Check your internet." |
| Auth error | API call | 401 response | "Please log in to continue" |
| LLM API error | Server | try/catch | "Failed to generate content. Try again later." |
| Database error | Server | try/catch | "Database error. Contact support." |
| Invalid token | Server | Session check | "Session expired. Please log in again." |
| Missing env vars | Server startup | Check on boot | Server won't start, log error |

---

This architecture provides a scalable, maintainable, and user-friendly system for delivering personalized educational content.
