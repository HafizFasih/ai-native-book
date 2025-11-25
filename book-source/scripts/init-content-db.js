/**
 * Initialize content personalization database tables in Neon
 * Run this script to set up tables for summaries and personalized content
 *
 * Usage: node scripts/init-content-db.js
 */

const { Pool } = require("pg");
require("dotenv").config({ path: ".env.local" });

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

const createContentTables = async () => {
  const client = await pool.connect();

  try {
    console.log("🚀 Starting content personalization database initialization...");

    // Create page_summaries table (shared across all users for same page)
    await client.query(`
      CREATE TABLE IF NOT EXISTS page_summaries (
        id SERIAL PRIMARY KEY,
        page_path TEXT UNIQUE NOT NULL,
        summary TEXT NOT NULL,
        generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("✅ Page summaries table created");

    // Create personalized_content table (user-specific personalized content)
    await client.query(`
      CREATE TABLE IF NOT EXISTS personalized_content (
        id SERIAL PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        page_path TEXT NOT NULL,
        is_technical BOOLEAN DEFAULT true,
        learning_style TEXT,
        personalized_text TEXT NOT NULL,
        generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, page_path, is_technical, learning_style)
      );
    `);
    console.log("✅ Personalized content table created");

    // Create indexes for better performance
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_page_summaries_path ON page_summaries(page_path);
      CREATE INDEX IF NOT EXISTS idx_personalized_content_user ON personalized_content(user_id);
      CREATE INDEX IF NOT EXISTS idx_personalized_content_path ON personalized_content(page_path);
      CREATE INDEX IF NOT EXISTS idx_personalized_content_lookup
        ON personalized_content(user_id, page_path, is_technical, learning_style);
    `);
    console.log("✅ Indexes created");

    console.log("\n🎉 Content personalization database initialization complete!");
    console.log("Tables created:");
    console.log("  - page_summaries: Stores generated summaries for pages (shared)");
    console.log("  - personalized_content: Stores user-specific personalized content");
  } catch (error) {
    console.error("❌ Error creating content tables:", error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
};

createContentTables().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
