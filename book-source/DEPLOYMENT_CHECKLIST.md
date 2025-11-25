# Content Tabs - Deployment Checklist

## Pre-Deployment Setup

### 1. Environment Configuration

- [ ] Copy `.env.local.example` to `.env.local`
- [ ] Set `POSTGRES_URL` with production database URL
- [ ] Set `OPENAI_API_KEY` or `ANTHROPIC_API_KEY`
- [ ] Set `AUTH_SERVER_PORT` (default: 3001)
- [ ] Configure GitHub OAuth (optional): `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`
- [ ] Configure Google OAuth (optional): `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- [ ] Set `GA4_MEASUREMENT_ID` for analytics (optional)

### 2. Database Initialization

- [ ] Ensure PostgreSQL database is accessible
- [ ] Run `npm run auth:init` (if not already done)
- [ ] Run `npm run content:init` to create content tables
- [ ] Verify tables created:
  ```sql
  SELECT * FROM page_summaries LIMIT 1;
  SELECT * FROM personalized_content LIMIT 1;
  ```

### 3. Dependencies Installation

- [ ] Run `npm install` in `book-source/`
- [ ] Verify all dependencies installed successfully
- [ ] Check for any peer dependency warnings

## Development Testing

### 4. Local Development Server

- [ ] Start servers: `npm run dev`
- [ ] Verify auth server starts on port 3001
- [ ] Verify Docusaurus starts on port 3000
- [ ] Check terminal for any startup errors

### 5. Basic Functionality Tests

**Original Tab:**
- [ ] Navigate to any lesson page
- [ ] Verify three tabs appear: Original, Summary, Personalized
- [ ] Click "Original" tab
- [ ] Verify lesson content displays immediately
- [ ] Verify content is readable and formatted correctly

**Without Login:**
- [ ] Click "Summary" tab
- [ ] Verify tab opens (not disabled)
- [ ] Verify "Login Required" message appears inside the tab
- [ ] Verify "Go to Login" button is present
- [ ] Click "Personalized" tab
- [ ] Verify tab opens (not disabled)
- [ ] Verify "Login Required" message appears inside the tab

**With Login:**
- [ ] Log in via auth system (email or OAuth)
- [ ] Return to lesson page
- [ ] Click "Summary" tab
- [ ] Verify loading spinner appears
- [ ] Wait for content generation (10-30 seconds)
- [ ] Verify summary displays correctly
- [ ] Verify summary is formatted (markdown)
- [ ] Verify summary is concise (~200 words)

- [ ] Click "Personalized" tab
- [ ] Verify settings panel appears (⚙️ icon)
- [ ] Verify loading spinner appears
- [ ] Wait for content generation
- [ ] Verify personalized content displays
- [ ] Verify content is different from original

### 6. Personalization Settings Tests

- [ ] Click ⚙️ icon on Personalized tab
- [ ] Verify settings panel opens
- [ ] Check "Technical Level" checkbox
- [ ] Uncheck it
- [ ] Select different learning styles (Visual, Practical, Balanced)
- [ ] Click "Apply & Regenerate"
- [ ] Verify content regenerates
- [ ] Verify new content is different from previous

### 7. Caching Tests

- [ ] Refresh the page
- [ ] Click "Summary" tab again
- [ ] Verify content loads instantly (from cache)
- [ ] Verify no loading spinner (should be immediate)
- [ ] Click "Personalized" tab
- [ ] Verify content loads instantly
- [ ] Change settings and regenerate
- [ ] Return to original settings
- [ ] Verify cached content for original settings loads instantly

### 8. Error Handling Tests

**Invalid API Key:**
- [ ] Temporarily set invalid `OPENAI_API_KEY`
- [ ] Restart server
- [ ] Try to generate summary
- [ ] Verify error message displays
- [ ] Verify "Retry" button appears
- [ ] Restore valid API key

**Network Interruption:**
- [ ] Start content generation
- [ ] Stop auth server mid-generation
- [ ] Verify error message displays
- [ ] Restart server
- [ ] Click retry
- [ ] Verify content generates successfully

**Session Expiry:**
- [ ] Log in
- [ ] Wait for session to expire (or manually delete session in DB)
- [ ] Try to access Personalized tab
- [ ] Verify "Please log in again" message

### 9. Page Detection Tests

**Lesson Pages (should have tabs):**
- [ ] Navigate to a numbered lesson (e.g., `01-lesson-name.md`)
- [ ] Verify tabs appear
- [ ] Navigate to a page with `lesson: X` in frontmatter
- [ ] Verify tabs appear

**Chapter Pages (should NOT have tabs):**
- [ ] Navigate to a chapter README
- [ ] Verify NO tabs appear
- [ ] Verify content displays normally

**Quiz Pages (should NOT have tabs):**
- [ ] Navigate to a quiz page
- [ ] Verify NO tabs appear

**Custom Exclusion:**
- [ ] Add `hide_content_tabs: true` to a lesson's frontmatter
- [ ] Rebuild
- [ ] Navigate to that lesson
- [ ] Verify NO tabs appear

### 10. Responsive Design Tests

**Desktop:**
- [ ] Test on 1920x1080 screen
- [ ] Verify tabs display horizontally
- [ ] Verify content is readable
- [ ] Verify settings panel fits

**Tablet:**
- [ ] Test on tablet or resize browser to 768px
- [ ] Verify tabs adapt to smaller screen
- [ ] Verify content is readable
- [ ] Verify scrolling works

**Mobile:**
- [ ] Test on mobile or resize to 375px
- [ ] Verify tabs stack vertically (or adapt)
- [ ] Verify touch interactions work
- [ ] Verify content is readable without horizontal scroll

### 11. Browser Compatibility Tests

- [ ] Test in Chrome (latest)
- [ ] Test in Firefox (latest)
- [ ] Test in Safari (latest)
- [ ] Test in Edge (latest)
- [ ] Verify all features work consistently

## Production Deployment

### 12. Build Tests

- [ ] Run `npm run build`
- [ ] Verify build completes without errors
- [ ] Verify no TypeScript errors
- [ ] Verify no missing dependencies
- [ ] Check build size is reasonable

### 13. Production Environment

- [ ] Set production database URL in env vars
- [ ] Set production API keys
- [ ] Configure production OAuth callbacks
- [ ] Set up SSL/TLS for API server
- [ ] Configure CORS for production domain
- [ ] Update `trustedOrigins` in `server.js`

### 14. Database Migration

- [ ] Backup existing production database
- [ ] Run `npm run content:init` on production
- [ ] Verify tables created successfully
- [ ] Verify indexes created
- [ ] Test a few database queries

### 15. API Server Deployment

**Option 1: Same Server as Docusaurus**
- [ ] Update `server.js` for production paths
- [ ] Configure reverse proxy (nginx/Apache)
- [ ] Route `/api/*` to Express server
- [ ] Test API endpoints are accessible

**Option 2: Separate API Server**
- [ ] Deploy Express server separately
- [ ] Update `ContentTabs.tsx` API URLs for production
- [ ] Configure CORS properly
- [ ] Test cross-origin requests work

### 16. Docusaurus Deployment

- [ ] Deploy built static files
- [ ] Verify site loads
- [ ] Check all pages render
- [ ] Verify tabs appear on lesson pages

### 17. Post-Deployment Verification

**Functionality:**
- [ ] Navigate to production site
- [ ] Test Original tab on multiple lessons
- [ ] Log in with production credentials
- [ ] Test Summary generation
- [ ] Test Personalized generation
- [ ] Verify caching works

**Performance:**
- [ ] Check page load times (<3 seconds)
- [ ] Check API response times (<100ms for cached)
- [ ] Check LLM generation times (<30 seconds)
- [ ] Monitor database connection pool

**Security:**
- [ ] Verify HTTPS is enabled
- [ ] Verify API keys are not exposed in client code
- [ ] Verify session tokens are secure (httpOnly cookies)
- [ ] Test unauthorized access is blocked

## Monitoring & Maintenance

### 18. Set Up Monitoring

- [ ] Configure error tracking (Sentry, etc.)
- [ ] Set up uptime monitoring for API server
- [ ] Monitor database connection health
- [ ] Track LLM API usage and costs
- [ ] Set up alerts for:
  - [ ] API server downtime
  - [ ] Database connection failures
  - [ ] LLM API errors
  - [ ] High error rates

### 19. Analytics Setup

- [ ] Verify GA4 tracking works (if configured)
- [ ] Track tab click events (optional)
- [ ] Monitor which tabs are most used
- [ ] Track content generation success rates

### 20. Backup Strategy

- [ ] Set up automated database backups
- [ ] Test database restore procedure
- [ ] Document backup retention policy
- [ ] Store backups securely

## Troubleshooting

### Common Issues

**Tabs not appearing:**
1. Check if page is detected as lesson page
2. Verify `DocItem/Content/index.tsx` is being used
3. Check browser console for React errors
4. Verify build completed successfully

**API errors:**
1. Check server logs
2. Verify environment variables are set
3. Test database connection
4. Test LLM API key is valid

**Content not caching:**
1. Check database for saved entries
2. Verify indexes exist
3. Check API response includes `cached: true`
4. Check for database connection issues

**Slow generation:**
1. Check LLM API status
2. Monitor API rate limits
3. Check network latency to LLM provider
4. Consider switching to faster model (e.g., GPT-4o-mini)

## Performance Benchmarks

Expected metrics:

- **Original tab**: <50ms render time
- **Cached summary**: <100ms load time
- **Cached personalized**: <100ms load time
- **New summary generation**: 10-30 seconds
- **New personalized generation**: 10-30 seconds
- **Database query**: <20ms
- **API server response (cached)**: <50ms

## Cost Monitoring

Track monthly costs:

- [ ] LLM API usage (tokens/month)
- [ ] LLM API cost ($/month)
- [ ] Database storage (GB)
- [ ] Database queries (count)
- [ ] Server hosting costs

Expected costs (100 lessons, 1000 users):
- Initial generation: ~$60 (one-time)
- Ongoing: <$10/month (new users + regenerations)

## Documentation Updates

- [ ] Update main README with Content Tabs info
- [ ] Add Content Tabs to feature list
- [ ] Document for contributors
- [ ] Update user guide
- [ ] Create video tutorial (optional)

## Rollback Plan

If issues arise:

1. **Revert Code Changes:**
   ```bash
   git revert <commit-hash>
   git push
   ```

2. **Database Rollback:**
   ```sql
   DROP TABLE IF EXISTS personalized_content;
   DROP TABLE IF EXISTS page_summaries;
   ```

3. **Restore Service:**
   - Deploy previous working version
   - Verify site works without Content Tabs
   - Investigate issues offline

## Sign-Off

Deployment completed by: ___________________

Date: ___________________

Verified by: ___________________

Production URL: ___________________

Known issues: ___________________

Next steps: ___________________

---

**Checklist Complete!** ✓

All items checked = Ready for production deployment
