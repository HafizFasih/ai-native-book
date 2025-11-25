# Content Tabs Feature - Setup & Documentation

## Overview

This feature adds three-tab functionality to all lesson pages in the Docusaurus book:

1. **Original** - Shows the default lesson content (always accessible)
2. **Summary** - AI-generated summary of the lesson (requires login, cached in database)
3. **Personalized** - AI-adapted content based on user preferences (requires login, user-specific)

## Features

- ✅ Tab-based interface for lesson content
- ✅ All tabs clickable - shows login message when authentication required
- ✅ LLM-powered content generation (OpenAI GPT-4o-mini by default)
- ✅ Database caching to avoid regenerating content
- ✅ User-specific personalization settings (technical level, learning style)
- ✅ Automatic detection of lesson pages (excludes chapter READMEs, quizzes)
- ✅ Responsive design with mobile support
- ✅ Loading states and error handling

## Architecture

### Components

1. **ContentTabs Component** (`src/components/ContentTabs/`)
   - React component that renders the tab interface
   - Handles authentication state via Better Auth
   - Manages API calls for content generation
   - Provides personalization settings UI

2. **DocItem/Content Wrapper** (`src/theme/DocItem/Content/`)
   - Swizzled Docusaurus component
   - Wraps lesson content with ContentTabs
   - Auto-detects if page should have tabs

3. **API Endpoints** (`server.js`)
   - `POST /api/content/summary` - Generate/retrieve summary
   - `POST /api/content/personalized` - Generate/retrieve personalized content
   - Session verification for authenticated endpoints

4. **Database Schema** (`scripts/init-content-db.js`)
   - `page_summaries` - Stores summaries (shared across users)
   - `personalized_content` - Stores user-specific personalized content

## Setup Instructions

### Prerequisites

- Node.js >= 20.0
- PostgreSQL database (Neon recommended)
- LLM API key (OpenAI or Anthropic)
- Better Auth already configured

### Step 1: Environment Variables

Create or update `.env.local` in the `book-source` directory:

```bash
# Database (already configured for Better Auth)
POSTGRES_URL="postgresql://user:password@host/database?sslmode=require"

# LLM API Configuration (choose one)
OPENAI_API_KEY="sk-..."           # For OpenAI GPT models
# OR
ANTHROPIC_API_KEY="sk-ant-..."    # For Anthropic Claude (requires code update)

# Auth Server (already configured)
AUTH_SERVER_PORT=3001
```

### Step 2: Initialize Database

Run the database initialization script to create the content tables:

```bash
cd book-source
npm run content:init
```

Or initialize both auth and content tables:

```bash
npm run db:init
```

This creates two tables:
- `page_summaries` - Caches AI-generated summaries for each page
- `personalized_content` - Stores user-specific personalized content

### Step 3: Install Dependencies

All required dependencies are already in `package.json`. If you need to reinstall:

```bash
npm install
```

Key dependencies:
- `lucide-react` - Icons for UI
- `react-markdown` - Render markdown in tabs
- `better-auth` - Authentication (already configured)

### Step 4: Start Development Server

Start both the auth server and Docusaurus:

```bash
npm run dev
```

This runs:
- Auth/API server on `http://localhost:3001`
- Docusaurus dev server on `http://localhost:3000`

### Step 5: Test the Feature

1. Navigate to any lesson page (e.g., `/docs/01-Introducing-AI-Driven-Development/01-ai-development-revolution/01-moment_that_changed_everything`)
2. You should see three tabs: Original, Summary, Personalized
3. Original tab shows the lesson content immediately
4. Summary and Personalized tabs require login:
   - Click the tab → see "Login Required" message
   - Log in via your auth system
   - Return to the lesson page
   - Click Summary/Personalized → content generates and caches

## Configuration

### Excluding Pages from Tabs

To exclude specific pages from having tabs, add to frontmatter:

```yaml
---
title: "My Special Page"
hide_content_tabs: true
---
```

### Customizing LLM Provider

By default, the system uses OpenAI GPT-4o-mini. To switch to Anthropic Claude:

1. Update `server.js` in the `generateWithLLM` function
2. Replace OpenAI API call with Anthropic API call:

```javascript
// Example for Anthropic Claude
if (process.env.ANTHROPIC_API_KEY) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-3-haiku-20240307",
      max_tokens: 2000,
      system: systemMessage,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  const data = await response.json();
  return data.content[0].text;
}
```

### Customizing Personalization Options

Edit `ContentTabs.tsx` to add more personalization settings:

```typescript
interface PersonalizationSettings {
  isTechnical: boolean;
  learningStyle: 'visual' | 'practical' | 'balanced';
  // Add your custom settings:
  difficultyLevel?: 'beginner' | 'intermediate' | 'advanced';
  includeExamples?: boolean;
}
```

Then update the API endpoint in `server.js` to use these settings.

## API Reference

### POST /api/content/summary

Generate or retrieve a cached summary for a page.

**Request:**
```json
{
  "pagePath": "/docs/path/to/lesson",
  "content": "Full lesson content text..."
}
```

**Response:**
```json
{
  "summary": "AI-generated summary...",
  "cached": true,
  "generated_at": "2025-11-25T10:30:00Z"
}
```

**Status Codes:**
- `200` - Success
- `400` - Missing required fields
- `500` - LLM generation failed

### POST /api/content/personalized

Generate or retrieve personalized content (requires authentication).

**Headers:**
```
Authorization: Bearer <session_token>
```

**Request:**
```json
{
  "pagePath": "/docs/path/to/lesson",
  "content": "Full lesson content text...",
  "isTechnical": true,
  "learningStyle": "visual"
}
```

**Response:**
```json
{
  "personalizedContent": "AI-personalized content...",
  "cached": true,
  "generated_at": "2025-11-25T10:30:00Z"
}
```

**Status Codes:**
- `200` - Success
- `401` - Unauthorized (not logged in)
- `400` - Missing required fields
- `500` - LLM generation failed

## Database Schema

### page_summaries

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL | Primary key |
| page_path | TEXT | Unique page URL path |
| summary | TEXT | AI-generated summary |
| generated_at | TIMESTAMP | When summary was created |
| updated_at | TIMESTAMP | When summary was last updated |

**Indexes:**
- `idx_page_summaries_path` on `page_path`

### personalized_content

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL | Primary key |
| user_id | TEXT | References `users.id` |
| page_path | TEXT | Page URL path |
| is_technical | BOOLEAN | Technical level preference |
| learning_style | TEXT | Learning style (visual/practical/balanced) |
| personalized_text | TEXT | AI-personalized content |
| generated_at | TIMESTAMP | When content was created |
| updated_at | TIMESTAMP | When content was last updated |

**Indexes:**
- `idx_personalized_content_user` on `user_id`
- `idx_personalized_content_path` on `page_path`
- `idx_personalized_content_lookup` on `(user_id, page_path, is_technical, learning_style)`

**Constraints:**
- UNIQUE on `(user_id, page_path, is_technical, learning_style)`

## Styling

The component uses CSS modules (`ContentTabs.module.css`) with Docusaurus CSS variables for theming.

Key CSS variables used:
- `--ifm-color-primary` - Primary brand color
- `--ifm-background-surface-color` - Surface background
- `--ifm-color-emphasis-*` - Various emphasis levels
- `--ifm-color-content` - Text color

To customize, override these in your `custom.css`.

## Troubleshooting

### Tabs not showing on lesson pages

Check:
1. Page has `lesson: X` in frontmatter
2. Page path doesn't end with `/README` or `/index`
3. Page doesn't have `hide_content_tabs: true`

### "LLM API key not configured" error

Ensure you've set `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` in `.env.local`.

### Summary/Personalized content not loading

Check:
1. User is logged in (check browser console for auth errors)
2. Auth server is running on port 3001
3. Database connection is working
4. LLM API key is valid and has quota

### Content regenerates every time

Check database:
```sql
-- Check if summaries are being saved
SELECT * FROM page_summaries WHERE page_path = '/docs/your/page/path';

-- Check if personalized content is being saved
SELECT * FROM personalized_content WHERE user_id = 'your-user-id';
```

If rows exist but content still regenerates, check API response `cached` field.

## Performance Considerations

### Caching Strategy

- **Summaries**: Cached indefinitely per page (same for all users)
- **Personalized Content**: Cached per user + page + settings combination

### LLM Costs

- Each summary generation: ~500-1000 tokens (input) + ~200-400 tokens (output)
- Each personalized content generation: Similar token usage
- With caching, typical user only generates content once per page

### Database Size

Estimate storage requirements:
- ~1-2 KB per summary
- ~2-4 KB per personalized content entry
- For 100 lessons × 1000 users: ~400 MB (worst case)

## Future Enhancements

Potential improvements:
1. **Batch generation** - Pre-generate summaries for all pages
2. **Multiple LLM providers** - Support switching between OpenAI, Anthropic, Google
3. **Content versioning** - Regenerate when lesson content changes
4. **Export/Share** - Allow users to export personalized content
5. **Analytics** - Track which tabs users prefer
6. **A/B testing** - Test different LLM prompts
7. **Offline mode** - Cache generated content in browser

## License

This feature is part of the AI Native Software Development book project.

## Support

For issues or questions:
1. Check this documentation
2. Review the code comments in `src/components/ContentTabs/`
3. Check server logs for API errors
4. Open an issue in the project repository
