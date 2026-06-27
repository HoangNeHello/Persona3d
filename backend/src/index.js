const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

const fetch = global.fetch || require("node-fetch");

const {
  initDb,
  getOrCreateDefaultConversation,
  saveMessage,
  getMessages,
  clearMessages,
} = require("./db");

async function callLLM(messages) {
  const apiKey = process.env.LLM_API_KEY;
  const apiBase =
    process.env.LLM_API_BASE || "https://api.groq.com/openai/v1/chat/completions";
  const model = process.env.LLM_MODEL || "llama-3.1-8b-instant";

  if (!apiKey || !apiBase) {
    throw new Error("LLM_API_KEY or LLM_API_BASE not configured");
  }

  const payload = {
    model,
    messages: [
      {
        role: "system",
        content:
          "You are Persona3D, a friendly AI persona speaking via a 3D avatar. Keep replies concise and conversational.",
      },
      ...messages.map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      })),
    ],
  };

  const res = await fetch(apiBase, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`LLM error: ${res.status} ${text}`);
  }

  const data = await res.json();
  return (
    data.choices?.[0]?.message?.content?.trim() ||
    "I couldn't think of a reply, sorry."
  );
}

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Persona3D backend is running");
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

app.post("/chat", async (req, res) => {
  const fallback =
    "I'm having some trouble talking to my brain (LLM service). This is a fallback reply.";
  try {
    const { messages = [] } = req.body || {};
    const conversationId = await getOrCreateDefaultConversation();

    const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
    const userText = lastUserMsg?.content ?? "";

    console.log("Incoming last user message:", userText);

    if (userText) {
      await saveMessage(conversationId, "user", userText);
    }

    let reply;
    try {
      reply = await callLLM(messages);
    } catch (err) {
      console.error("LLM call failed, using fallback:", err.message);
      reply = fallback;
    }

    await saveMessage(conversationId, "assistant", reply);
    res.json({ reply });
  } catch (err) {
    console.error("Chat error:", err);
    try {
      const conversationId = await getOrCreateDefaultConversation();
      await saveMessage(conversationId, "assistant", fallback);
    } catch (e) {
      console.error("Failed to save fallback message:", e.message);
    }
    res.status(500).json({ reply: fallback });
  }
});

app.get("/history", async (req, res) => {
  try {
    const conversationId = await getOrCreateDefaultConversation();
    const msgs = await getMessages(conversationId, 50);
    res.json({
      conversationId,
      messages: msgs.map((m) => ({
        role: m.role,
        content: m.content,
        created_at: m.created_at,
      })),
    });
  } catch (err) {
    console.error("History error:", err);
    res.status(500).json({ messages: [] });
  }
});

app.post("/clear-history", async (req, res) => {
  try {
    const conversationId = await getOrCreateDefaultConversation();
    await clearMessages(conversationId);
    res.json({ success: true });
  } catch (err) {
    console.error("Clear history error:", err);
    res.status(500).json({ success: false });
  }
});

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to initialise database:", err);
    process.exit(1);
  });
