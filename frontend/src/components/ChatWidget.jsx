import { useEffect, useMemo, useRef, useState } from "react";
import { createChatSession, getChatMessages, sendChatMessage } from "../api";
import { useAuth } from "../context/AuthContext";

const CHAT_SESSION_KEY = "mobilestore_chat_session_id";

function ChatWidget() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [canPlayAudio, setCanPlayAudio] = useState(false);
  const listRef = useRef(null);
  const openRef = useRef(open);
  const knownMessageIdsRef = useRef(new Set());
  const hasHydratedMessagesRef = useRef(false);
  const baseTitleRef = useRef("");

  useEffect(() => {
    baseTitleRef.current = document.title;

    return () => {
      document.title = baseTitleRef.current;
    };
  }, []);

  useEffect(() => {
    openRef.current = open;
    if (open) {
      setUnreadCount(0);
    }
  }, [open]);

  useEffect(() => {
    if (!baseTitleRef.current) return;

    if (unreadCount > 0 && !open) {
      document.title = `(${unreadCount}) New message - ${baseTitleRef.current}`;
      return;
    }

    document.title = baseTitleRef.current;
  }, [unreadCount, open]);

  useEffect(() => {
    let active = true;

    const initializeSession = async () => {
      try {
        const stored = localStorage.getItem(CHAT_SESSION_KEY) || "";
        const payload = {
          sessionId: stored,
          customerName: user?.name || "",
          customerEmail: user?.email || ""
        };
        const result = await createChatSession(payload);

        if (!active) return;
        localStorage.setItem(CHAT_SESSION_KEY, result.sessionId);
        setSessionId(result.sessionId);
        setInitialized(true);
      } catch (initError) {
        if (!active) return;
        setError(initError.message);
      }
    };

    initializeSession();

    return () => {
      active = false;
    };
  }, [user?.email, user?.name]);

  useEffect(() => {
    if (!initialized || !sessionId) return undefined;

    let active = true;

    const loadMessages = async () => {
      try {
        const rows = await getChatMessages(sessionId);
        if (!active) return;

        if (!hasHydratedMessagesRef.current) {
          knownMessageIdsRef.current = new Set(rows.map((message) => message.id));
          hasHydratedMessagesRef.current = true;
        } else {
          const incoming = rows.filter((message) => !knownMessageIdsRef.current.has(message.id));
          const incomingAdminMessages = incoming.filter((message) => message.sender === "admin");

          if (incomingAdminMessages.length > 0) {
            if (openRef.current) {
              setUnreadCount(0);
            } else {
              setUnreadCount((count) => count + incomingAdminMessages.length);
            }

            if (canPlayAudio) {
              playNotificationTone();
            }
          }

          for (const message of incoming) {
            knownMessageIdsRef.current.add(message.id);
          }
        }

        setMessages(rows);
      } catch (_error) {
        if (!active) return;
      }
    };

    loadMessages();
    const timer = setInterval(loadMessages, 3000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [initialized, sessionId]);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, open]);

  const canSend = useMemo(() => text.trim().length > 0 && !sending, [text, sending]);

  if (user?.role === "admin") {
    return null;
  }

  const handleSend = async (event) => {
    event.preventDefault();
    if (!canSend || !sessionId) return;

    if (!canPlayAudio) {
      setCanPlayAudio(true);
    }

    setSending(true);
    setError("");

    try {
      const message = await sendChatMessage({
        sessionId,
        text,
        customerName: user?.name || "Guest Customer",
        customerEmail: user?.email || ""
      });
      setMessages((previous) => [...previous, message]);
      knownMessageIdsRef.current.add(message.id);
      setText("");
    } catch (sendError) {
      setError(sendError.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="chat-widget-shell">
      {open && (
        <section className="chat-widget" aria-label="Customer Support Chat">
          <header className="chat-widget-header">
            <div>
              <h3>Live Chat</h3>
              <p>Message our admin team</p>
            </div>
            <button type="button" className="chat-close-btn" onClick={() => setOpen(false)}>
              x
            </button>
          </header>

          <div className="chat-widget-messages" ref={listRef}>
            {messages.length === 0 && (
              <p className="muted">No messages yet. Start the conversation.</p>
            )}
            {messages.map((message) => (
              <article
                key={message.id}
                className={`chat-bubble ${message.sender === "customer" ? "chat-bubble-customer" : "chat-bubble-admin"}`}
              >
                <p>{message.text}</p>
                <time>{new Date(message.createdAt).toLocaleTimeString()}</time>
              </article>
            ))}
          </div>

          <form className="chat-widget-form" onSubmit={handleSend}>
            <input
              type="text"
              placeholder="Type your message..."
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
            <button type="submit" disabled={!canSend}>
              {sending ? "Sending..." : "Send"}
            </button>
          </form>
          {error && <p className="error">{error}</p>}
        </section>
      )}

      <button
        type="button"
        className="chat-fab"
        onClick={() => {
          setCanPlayAudio(true);
          setOpen((current) => !current);
        }}
      >
        {unreadCount > 0 && !open && <span className="chat-fab-badge">{unreadCount}</span>}
        {open ? "Close Chat" : "Chat with us"}
      </button>
    </div>
  );
}

function playNotificationTone() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const context = new AudioCtx();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 880;
    gain.gain.value = 0.05;

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start();
    oscillator.stop(context.currentTime + 0.12);
  } catch (_error) {
    // Ignore audio errors when browser blocks autoplay.
  }
}

export default ChatWidget;
