# Content Tabs - Quick Start Guide

## What is this?

Every lesson page now has **three tabs**:
- **Original** - The lesson as written
- **Summary** - AI-generated summary (login required)
- **Personalized** - Content adapted to your learning style (login required)

## Quick Setup (5 minutes)

### 1. Set up environment variables

```bash
cd book-source
cp .env.local.example .env.local
```

Edit `.env.local` and add:
- Your PostgreSQL database URL (from Neon or other provider)
- Your OpenAI API key: `OPENAI_API_KEY="sk-..."`

### 2. Initialize the database

```bash
npm run db:init
```

This creates the necessary tables for storing summaries and personalized content.

### 3. Start the servers

```bash
npm run dev
```

This starts:
- Auth/API server on port 3001
- Docusaurus on port 3000

### 4. Try it out!

1. Go to `http://localhost:3000`
2. Navigate to any lesson (not a chapter README)
3. You'll see three tabs at the top
4. Click **Original** - shows lesson content (no login needed)
5. Click **Summary** or **Personalized** - shows "Login Required" message in the tab
6. Log in, then click the tab again - content generates!

## How It Works

### For Students

**Original Tab:**
- Default lesson content
- Always accessible
- No login required

**Summary Tab:**
- AI creates a concise summary (~200 words)
- Highlights key concepts and takeaways
- Same summary for everyone
- Generated once, cached forever
- Requires login

**Personalized Tab:**
- AI adapts the lesson to YOUR learning style
- Settings: Technical level, Learning style (visual/practical/balanced)
- Different for each user based on their preferences
- Cached per user + preferences
- Requires login

### First-Time Generation

When you first click Summary or Personalized:
1. Tab shows "Generating..." spinner
2. Content is sent to LLM (OpenAI GPT-4o-mini)
3. AI generates adapted content (~10-30 seconds)
4. Content is saved to database
5. You see the result!

### Subsequent Visits

On later visits:
1. Content loads from database instantly
2. No LLM call needed (saves time and money)
3. Unless you change personalization settings

## Customizing Personalization

On the **Personalized** tab:
1. Click the ⚙️ (Settings) button next to the tab name
2. Adjust your preferences:
   - **Technical Level**: Check for detailed explanations, uncheck for simpler
   - **Learning Style**:
     - Visual: Analogies and descriptions
     - Practical: Hands-on examples
     - Balanced: Mix of both
3. Click "Apply & Regenerate"
4. New personalized content generates based on your settings

## Troubleshooting

### Tabs not showing?

Check if the page is a lesson:
- Chapter README pages don't have tabs (by design)
- Quiz pages don't have tabs
- Only lesson pages (like `01-lesson-name.md`) have tabs

### "Login Required" message?

When you click Summary or Personalized tabs without being logged in:
1. The tab opens and shows "Login Required" message
2. Click "Go to Login" button in the message
3. Log in with GitHub, Google, or email
4. Return to the lesson page
5. Click the tab again - content will now generate!

### Content not loading?

Check:
1. Is the auth server running? (Should show "Better Auth API Server" in terminal)
2. Is your OpenAI API key valid?
3. Do you have API quota remaining?

Check browser console (F12) for error messages.

### Want to regenerate content?

**For Summaries:**
- Currently cached forever
- To regenerate, delete the database row:
  ```sql
  DELETE FROM page_summaries WHERE page_path = '/your/page/path';
  ```

**For Personalized Content:**
- Change your settings and click "Apply & Regenerate"
- Or delete the database row:
  ```sql
  DELETE FROM personalized_content
  WHERE user_id = 'your-id' AND page_path = '/your/page/path';
  ```

## Development Notes

### File Structure

```
book-source/
├── server.js                          # API endpoints
├── scripts/
│   └── init-content-db.js            # Database setup
├── src/
│   ├── components/
│   │   └── ContentTabs/              # Tab component
│   │       ├── ContentTabs.tsx       # Main component
│   │       ├── ContentTabs.module.css # Styles
│   │       └── index.ts              # Export
│   └── theme/
│       └── DocItem/
│           └── Content/
│               └── index.tsx         # Wrapper that adds tabs
└── CONTENT_TABS_SETUP.md            # Full documentation
```

### Key Functions

**server.js:**
- `POST /api/content/summary` - Generate summaries
- `POST /api/content/personalized` - Generate personalized content
- `generateWithLLM()` - Call OpenAI API

**ContentTabs.tsx:**
- `fetchSummary()` - Request summary from API
- `fetchPersonalized()` - Request personalized content
- `extractRawContent()` - Extract text from React components

### Database Tables

**page_summaries:**
- Stores one summary per page
- Shared across all users

**personalized_content:**
- Stores one entry per (user, page, settings) combination
- Each user can have multiple entries per page (different settings)

## Cost Estimation

Approximate OpenAI API costs (GPT-4o-mini):

**Per Generation:**
- Input: ~1000 tokens × $0.15/1M = $0.00015
- Output: ~300 tokens × $0.60/1M = $0.00018
- **Total: ~$0.0003 per generation**

**For 100 Lessons:**
- Summaries: 100 × $0.0003 = $0.03 (one-time)
- Personalized (per user): 100 × $0.0003 = $0.03 per user

**With Caching:**
- Each piece of content is generated once
- No repeated costs for the same content
- Very affordable for educational use!

## Next Steps

1. **Read full documentation**: See `CONTENT_TABS_SETUP.md`
2. **Customize styling**: Edit `ContentTabs.module.css`
3. **Add more settings**: Extend personalization options
4. **Try different LLMs**: Switch to Claude, Gemini, etc.
5. **Pre-generate content**: Run batch jobs to generate all summaries

## Support

Questions? Check:
1. Full documentation: `CONTENT_TABS_SETUP.md`
2. Code comments in `src/components/ContentTabs/`
3. Server logs for errors

Enjoy personalized learning! 🚀
