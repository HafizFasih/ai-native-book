/**
 * Express Server for Better Auth API
 * Runs alongside Docusaurus dev server
 * Handles authentication endpoints at http://localhost:3001/api/auth/*
 */

const express = require("express");
const cors = require("cors");
require("dotenv").config({ path: ".env.local" });

const app = express();
const PORT = process.env.AUTH_SERVER_PORT || 3001;

// Middleware
app.use(cors({
  origin: ["http://localhost:3000", "https://ai-native.panaversity.org"],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Lazy load auth configuration (to handle dynamic imports)
let authInstance = null;

async function getAuthInstance() {
  if (authInstance) return authInstance;

  const { betterAuth } = require("better-auth");
  const { Pool } = require("pg");
  const { Kysely, PostgresDialect } = require("kysely");

  // Create PostgreSQL connection pool for Neon
  const pool = new Pool({
    connectionString: process.env.POSTGRES_URL,
    ssl: {
      rejectUnauthorized: false,
    },
  });

  // Create Kysely instance
  const db = new Kysely({
    dialect: new PostgresDialect({
      pool,
    }),
  });

  // Initialize Better Auth
  authInstance = betterAuth({
    database: db,
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
    },
    socialProviders: {
      github: {
        clientId: process.env.GITHUB_CLIENT_ID || "",
        clientSecret: process.env.GITHUB_CLIENT_SECRET || "",
      },
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID || "",
        clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      },
    },
    trustedOrigins: [
      "http://localhost:3000",
      "https://ai-native.panaversity.org",
    ],
  });

  return authInstance;
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Better Auth API Server is running",
    port: PORT,
  });
});

// Better Auth handler - handles all auth routes
app.all("/api/auth/*", async (req, res) => {
  try {
    const auth = await getAuthInstance();

    // Better Auth expects req/res in a specific format
    return auth.handler(req, res);
  } catch (error) {
    console.error("Auth handler error:", error);
    res.status(500).json({
      error: "Internal server error",
      message: error.message,
    });
  }
});

// ==================== CONTENT PERSONALIZATION ENDPOINTS ====================

// Lazy load database pool
let dbPool = null;
async function getDbPool() {
  if (dbPool) return dbPool;
  const { Pool } = require("pg");
  dbPool = new Pool({
    connectionString: process.env.POSTGRES_URL,
    ssl: { rejectUnauthorized: false },
  });
  return dbPool;
}

// Helper: Verify user session
async function verifySession(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.substring(7);
  const pool = await getDbPool();

  try {
    const result = await pool.query(
      "SELECT user_id FROM sessions WHERE token = $1 AND expires_at > NOW()",
      [token]
    );
    return result.rows.length > 0 ? result.rows[0].user_id : null;
  } catch (error) {
    console.error("Session verification error:", error);
    return null;
  }
}

// Helper: Generate content with LLM (placeholder - integrate your LLM service)
async function generateWithLLM(prompt, systemMessage) {
  // TODO: Replace with actual LLM API call (OpenAI, Anthropic, etc.)
  // For now, return a placeholder
  if (!process.env.OPENAI_API_KEY && !process.env.ANTHROPIC_API_KEY) {
    throw new Error("LLM API key not configured. Set OPENAI_API_KEY or ANTHROPIC_API_KEY in .env.local");
  }

  // Example using OpenAI (you can switch to Anthropic)
  if (process.env.OPENAI_API_KEY) {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemMessage },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  }

  throw new Error("No LLM provider configured");
}

// GET /api/content/summary/:pagePath - Get or generate summary
app.get("/api/content/summary/*", async (req, res) => {
  try {
    const pagePath = req.params[0];
    if (!pagePath) {
      return res.status(400).json({ error: "Page path is required" });
    }

    const pool = await getDbPool();

    // Check if summary already exists
    const existing = await pool.query(
      "SELECT summary, generated_at FROM page_summaries WHERE page_path = $1",
      [pagePath]
    );

    if (existing.rows.length > 0) {
      return res.json({
        summary: existing.rows[0].summary,
        cached: true,
        generated_at: existing.rows[0].generated_at,
      });
    }

    // Generate new summary (requires page content in request body for first-time generation)
    return res.status(404).json({
      error: "Summary not found",
      message: "Use POST to generate a new summary",
    });
  } catch (error) {
    console.error("Summary retrieval error:", error);
    res.status(500).json({ error: "Failed to retrieve summary", message: error.message });
  }
});

// POST /api/content/summary - Generate and cache summary
app.post("/api/content/summary", async (req, res) => {
  try {
    const { pagePath, content } = req.body;

    if (!pagePath || !content) {
      return res.status(400).json({ error: "pagePath and content are required" });
    }

    const pool = await getDbPool();

    // Check if summary already exists
    const existing = await pool.query(
      "SELECT summary, generated_at FROM page_summaries WHERE page_path = $1",
      [pagePath]
    );

    if (existing.rows.length > 0) {
      return res.json({
        summary: existing.rows[0].summary,
        cached: true,
        generated_at: existing.rows[0].generated_at,
      });
    }

    // Generate summary using LLM
    const systemMessage = `You are an expert at creating concise, accurate summaries of educational content.
Your summaries should:
- Capture the key learning objectives and main concepts
- Be clear and easy to understand
- Be between 150-300 words
- Use bullet points for key takeaways`;

    const prompt = `Please create a comprehensive summary of the following lesson content:\n\n${content}`;

    const summary = await generateWithLLM(prompt, systemMessage);

    // Store in database
    await pool.query(
      "INSERT INTO page_summaries (page_path, summary) VALUES ($1, $2) ON CONFLICT (page_path) DO UPDATE SET summary = $2, updated_at = CURRENT_TIMESTAMP",
      [pagePath, summary]
    );

    res.json({
      summary,
      cached: false,
      generated_at: new Date(),
    });
  } catch (error) {
    console.error("Summary generation error:", error);
    res.status(500).json({ error: "Failed to generate summary", message: error.message });
  }
});

// POST /api/content/personalized - Generate personalized content
app.post("/api/content/personalized", async (req, res) => {
  try {
    // Verify authentication
    const userId = await verifySession(req);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized", message: "Please log in to access personalized content" });
    }

    const { pagePath, content, isTechnical, learningStyle } = req.body;

    if (!pagePath || !content) {
      return res.status(400).json({ error: "pagePath and content are required" });
    }

    const pool = await getDbPool();

    // Check if personalized content already exists for this user/page/preferences
    const existing = await pool.query(
      `SELECT personalized_text, generated_at FROM personalized_content
       WHERE user_id = $1 AND page_path = $2 AND is_technical = $3 AND learning_style = $4`,
      [userId, pagePath, isTechnical ?? true, learningStyle ?? "balanced"]
    );

    if (existing.rows.length > 0) {
      return res.json({
        personalizedContent: existing.rows[0].personalized_text,
        cached: true,
        generated_at: existing.rows[0].generated_at,
      });
    }

    // Generate personalized content using LLM
    const technicalLevel = isTechnical ? "technical and detailed" : "beginner-friendly with simple explanations";
    const styleGuide = learningStyle === "visual"
      ? "Use analogies and visual descriptions"
      : learningStyle === "practical"
      ? "Focus on hands-on examples and practical applications"
      : "Balance theory with practical examples";

    const systemMessage = `You are an adaptive learning assistant that personalizes educational content based on the learner's preferences.
Create content that is ${technicalLevel}.
${styleGuide}.
Maintain the educational value while adjusting the presentation style.`;

    const prompt = `Please adapt the following lesson content for a learner who prefers ${technicalLevel} content:\n\n${content}`;

    const personalizedText = await generateWithLLM(prompt, systemMessage);

    // Store in database
    await pool.query(
      `INSERT INTO personalized_content (user_id, page_path, is_technical, learning_style, personalized_text)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id, page_path, is_technical, learning_style)
       DO UPDATE SET personalized_text = $5, updated_at = CURRENT_TIMESTAMP`,
      [userId, pagePath, isTechnical ?? true, learningStyle ?? "balanced", personalizedText]
    );

    res.json({
      personalizedContent: personalizedText,
      cached: false,
      generated_at: new Date(),
    });
  } catch (error) {
    console.error("Personalized content generation error:", error);
    res.status(500).json({ error: "Failed to generate personalized content", message: error.message });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: "Not Found",
    message: `Endpoint ${req.method} ${req.path} not found`,
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(500).json({
    error: "Internal Server Error",
    message: err.message,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════╗
║  🔐 Better Auth API Server                            ║
║                                                        ║
║  Status: Running                                       ║
║  Port: ${PORT}                                            ║
║  URL: http://localhost:${PORT}                            ║
║                                                        ║
║  Endpoints:                                            ║
║  - Health: http://localhost:${PORT}/api/health            ║
║  - Auth: http://localhost:${PORT}/api/auth/*              ║
║                                                        ║
║  Database: ${process.env.POSTGRES_URL ? 'Connected (Neon)' : 'Not configured'}                             ║
║  GitHub OAuth: ${process.env.GITHUB_CLIENT_ID ? 'Configured' : 'Not configured'}                        ║
║  Google OAuth: ${process.env.GOOGLE_CLIENT_ID ? 'Configured' : 'Not configured'}                        ║
╚════════════════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\n🛑 Shutting down auth server...");
  process.exit(0);
});
