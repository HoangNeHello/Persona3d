<script setup>
// Core Vue APIs
import { ref, onMounted, watch, nextTick } from "vue";

// UI components
import ChatMessages from "../components/ChatMessages.vue";
import ChatInput from "../components/ChatInput.vue";
import AvatarCanvas from "../components/AvatarCanvas.vue";

// Backend health status (ok / error / checking)
const backendStatus = ref("checking");

// Conversation history shown in chat
const messages = ref([]);

const defaultGreeting = {
  role: "assistant",
  content: "Hi, I'm your Persona3D prototype. Say hi!",
};

// 1. Create a ref to link to the HTML element
const chatContainer = ref(null);

// 2. Watch the messages array. When it changes, scroll down.
watch(
  messages,
  async () => {
    // Wait for DOM to update
    await nextTick();
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight;
    }
  },
  { deep: true }
);

// Flags for async state
const isSending = ref(false);   // true while waiting for backend reply
const isSpeaking = ref(false);  // true while TTS is speaking
const wordCount = ref(0);

// Ping backend /health to check server status
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const checkBackend = async () => {
  backendStatus.value = "checking";
  try {
    const res = await fetch(`${API_URL}/health`);
    backendStatus.value = res.ok ? "ok" : "error";
  } catch (e) {
    backendStatus.value = "error";
  }
};

// History section
const loadHistory = async () => {
  try {
    // Ask backend for recent messages from default conversation
    const res = await fetch(`${API_URL}/history`);
    if (!res.ok) throw new Error("Failed to load history");
    const data = await res.json();

    if (Array.isArray(data.messages) && data.messages.length > 0) {
      // We have stored messages → use them
      messages.value = data.messages.map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      }));
    } else {
      // No history yet → start with default greeting
      messages.value = [defaultGreeting];
    }
  } catch (e) {
    console.error("History load failed:", e);
    // On error, still show something friendly
    messages.value = [defaultGreeting];
  }
};

const clearChatHistory = async() => {
  const confirmed = window.confirm(
    "Are you sure you want to delete the chat history?"
  );
  if (!confirmed)  return;

  try {
    await fetch(`${API_URL}/clear-history`, {
      method: "POST"
    });
  
  // Reset UI to default greeting
  messages.value = [defaultGreeting];
  } catch(err) {
    console.error("Failed to clear chat history:", err);
  }
}

const voiceEnabled = ref(true); // Toggle flag
// Voices option
const voices = ref([]);
const selectedVoice = ref("Microsoft David - English (United States) (en-US)");

// Simple browser TTS wrapper (no external API)
const speak = (text) => {
  if (!voiceEnabled.value) return;

  // Guard for unsupported browsers
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    console.warn("speechSynthesis not supported in this browser.");
    return;
  }

  // Stop any previous speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  // Applying voices choice
  const voice = voices.value.find((v) => v.name === selectedVoice.value);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  }
  // Check the index of each word
  utterance.onboundary = (e) => {
    if (e.name === "word") wordCount.value++;
  };

  // Update speaking flag for UI + avatar animation
  utterance.onstart = () => {
    isSpeaking.value = true;
  };

  utterance.onend = () => {
    isSpeaking.value = false;
  };

  utterance.onerror = () => {
    isSpeaking.value = false;
  };

  window.speechSynthesis.speak(utterance);
};

// Handle user sending a new chat message
const handleSendMessage = async (text) => {
  if (isSending.value) return; // prevent double-send

  const userMsg = { role: "user", content: text };
  messages.value.push(userMsg);
  isSending.value = true;

  try {
    // Call backend /chat endpoint with full message history
    const res = await fetch(`${API_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: messages.value,
      }),
    });

    if (!res.ok) {
      throw new Error("Chat request failed");
    }

    const data = await res.json();
    const replyText = data.reply ?? "[no reply from backend]";

    const assistantMsg = {
      role: "assistant",
      content: replyText,
    };

    // Show assistant reply in UI
    messages.value.push(assistantMsg);

    // Speak the reply using browser TTS
    speak(replyText);
  } catch (err) {
    console.error(err);

    const fallback = "Oops, something went wrong talking to the backend.";

    messages.value.push({
      role: "assistant",
      content: fallback,
    });

    speak(fallback);
  } finally {
    isSending.value = false;
  }
};

// Run backend health check when view is mounted
onMounted(() => {
  checkBackend();
  loadHistory();

  // Get the voices
  const loadVoices = () => (voices.value = window.speechSynthesis.getVoices());
  loadVoices();                                        // if already loaded
  window.speechSynthesis.onvoiceschanged = loadVoices; // if they arrive later
});

</script>

<template>
  <div class="app-page">
    <!-- Top bar: title + backend status -->
    <header class="app-header">
      <div class="logo">
        <span class="dot"></span> 
        <span>Persona3D Lab</span>
      </div>

      <div class="status">
        <span v-if="backendStatus === 'checking'">🟡 Backend: checking...</span>
        <span v-else-if="backendStatus === 'ok'">🟢 Backend: OK</span>
        <span v-else>🔴 Backend: offline</span>
        <button class="small-btn" @click="checkBackend">Retry</button>
      </div>
    </header>

    <main class="app-main">
      <!-- LEFT: 3D avatar area -->
      <section class="avatar-panel">
        <div class="avatar-wrapper">
          <!-- talking prop drives animation -->
          <AvatarCanvas :talking="isSpeaking" :wordCount="wordCount"/>
          <div class="avatar-caption">
            <h2>Persona Avatar</h2>
          </div>
        </div>
      </section>

      <!-- RIGHT: chat panel -->
      <section class="chat-panel">
        <div class="chat-header">
          <!-- <span> Chat </span> -->
           Chat


          <div class="chat-action">
          <!-- Show thinking/speaking state next to title -->
          <span v-if="isSending" class="typing-indicator">
            Persona is thinking…
          </span>
          <span v-else-if="isSpeaking" class="typing-indicator">
            Persona is speaking…
          </span>
          <!-- Voices option -->
          <select v-model="selectedVoice">
            <option v-for="v in voices" :key="v.voiceURI" :value="v.name">
              {{ v.name }} ({{ v.lang }})
            </option>
          </select>
                  <button class="small-btn" @click="voiceEnabled = !voiceEnabled">
          {{ voiceEnabled ? "🔊 Voice ON" : "🔇 Voice OFF" }}
        </button>

          <button class="clear-btn" @click="clearChatHistory">
            Clear chat
          </button>
          </div>
        </div>

        <div class="chat-messages" ref="chatContainer">
          <!-- Message list (user + assistant bubbles) -->
          <ChatMessages :messages="messages" />
        </div>

        <!-- Input box + send button -->
        <ChatInput @send="handleSendMessage" />
      </section>
    </main>
  </div>
</template>

<style scoped>
/* Small status text beside "Chat" */
.typing-indicator {
  margin-left: 0.5rem;
  font-size: 0.8rem;
  opacity: 0.7;
}

/* Page layout */
/* Make the whole app lock to viewport height */
.app-page {
  height: 100vh;      /* <-- change from min-height to height */
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Top header bar */
.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem 1.4rem;
  border-bottom: 1px solid #111827;
  background: rgba(3, 7, 18, 0.9);
}

/* Logo / title styling */
.logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: #4f46e5;
}

/* Backend status area */
.status {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9rem;
}

/* Small pill-style button */
.small-btn {
  padding: 0.3rem 0.7rem;
  border-radius: 999px;
  border: none;
  cursor: pointer;
  font-size: 0.8rem;
  background: #4f46e5;
  color: white;
}

/* Main two-column layout */
/* Allow the main grid to shrink inside the viewport */
.app-main {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.3fr);
  grid-template-rows: 1fr;   /* ✅ key: lock to one row only */
  gap: 1px;
  min-height: 0;
}

/* Shared padding for both panels */
/* Allow panels to shrink */
.chat-panel,
.avatar-panel {
  height: 100%;
  min-height: 0;
  overflow: hidden;
  box-sizing: border-box;   /* ✅ prevents padding from causing overflow */
}

/* Left: avatar panel layout */
.avatar-panel {
  border-right: 1px solid #111827;
  display: flex;
  align-items: stretch;
  justify-content: center;
}

.avatar-wrapper {
  width: 100%;
  max-width: 420px;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.avatar-caption h2 {
  margin: 0;
  font-size: 1rem;
}

.avatar-caption p {
  margin: 0.15rem 0 0;
  font-size: 0.8rem;
  opacity: 0.7;
}

/* Right: chat panel layout */
.chat-panel {
  display: flex;
  flex-direction: column;

  overflow: hidden;
}

.chat-header {
  font-weight: 600;
  margin-bottom: 0.75rem;

  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* Scrollable message area */
/* Most important: allow the scroll box to shrink instead of growing page */
.chat-messages {
  flex: 1;
  min-height: 0;      /* <-- add */
  overflow-y: auto;   /* already have */
}

/* Clear button */
.chat-action {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.clear-btn {
  padding: 0.25rem 0.6rem;
  font-size: 0.75rem;
  border-radius: 999px;
  border: 1px solid #374151;
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
}

.clear-btn:hover {
  color: #f87171;
  border-color: #f87171;
}

</style>
