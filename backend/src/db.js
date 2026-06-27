const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
});

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS conversations (
      id INTEGER PRIMARY KEY,
      title TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      conversation_id INTEGER NOT NULL REFERENCES conversations(id),
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
}

async function getOrCreateDefaultConversation() {
  await pool.query(
    `INSERT INTO conversations (id, title) VALUES (1, 'Default Conversation') ON CONFLICT (id) DO NOTHING`
  );
  return 1;
}

async function saveMessage(conversationId, role, content) {
  await pool.query(
    "INSERT INTO messages (conversation_id, role, content) VALUES ($1, $2, $3)",
    [conversationId, role, content]
  );
}

async function getMessages(conversationId, limit = 50) {
  const { rows } = await pool.query(
    `SELECT role, content, created_at
     FROM messages
     WHERE conversation_id = $1
     ORDER BY created_at ASC, id ASC
     LIMIT $2`,
    [conversationId, limit]
  );
  return rows;
}

async function clearMessages(conversationId) {
  await pool.query("DELETE FROM messages WHERE conversation_id = $1", [conversationId]);
}

module.exports = { pool, initDb, getOrCreateDefaultConversation, saveMessage, getMessages, clearMessages };
