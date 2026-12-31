import React, { useEffect, useRef, useState } from "react";
import profileImage from "./profileimage.png"
import profileimage from "./profile/profile.png"
import "./App.css";

const welcome = {
  role: "assistant",
  text: "Hello! Ask me about Hemant's skills, experience, projects or share a job description."
};

const profile = {
  name: "Hemant Kumar",
  role: "Full Stack Developer",

  about:
    "I'm a developer interested in building responsive and user-friendly web applications.",

  skills: [
    "React.js",
    "JavaScript",
    "Node.js",
    "Express.js",
    "MongoDB",
    "SQL",
    "HTML",
    "CSS",
    "Tailwind CSS",
    "REST APIs",
    "Redux",
    "TypeScript"
  ],

  experience: [
    {
      company: "Infopro Learning, Inc.",
      role: "Frontend Developer",
      duration: "Apr 2026 – Sep 2026",
      details:
        "Built React interfaces for e-learning platforms and integrated REST APIs."
    },
    {
      company: "UXDLab Software",
      role: "Frontend Developer",
      duration: "Apr 2025 – Oct 2025",
      details:
        "Worked on five applications including inventory, CRM and property management."
    },
    {
      company: "Cognifyz",
      role: "Frontend Developer Intern",
      duration: "Dec 2024 – Jan 2025",
      details:
        "Developed a pizza ordering website using React, HTML and CSS."
    }
  ],

  projects: [
    {
      name: "CivicPulse",
      description:
        "Bilingual civic grievance portal with role-based dashboards and interactive maps.",
      stack: "React, Vite, Tailwind CSS, Leaflet.js",
      link: "https://github.com/hemantkr2929/civicpulse"
    },
    {
      name: "EHR Diet Management",
      description:
        "Diet tracking with weekly graphs and JWT-secured data access.",
      stack: "React, REST APIs, JWT"
    },
    {
      name: "IBY Outlet",
      description: "Metal-parts inventory dashboard.",
      stack: "React, REST APIs"
    }
  ],

  education: [
    {
      degree: "MCA",
      institute:
        "Hi-Tech Institute of Engineering & Technology (AKTU)",
      year: "2022 – 2024"
    },
    {
      degree: "BCA",
      institute: "HR Institute of Technology (CCSU)",
      year: "2016 – 2019"
    }
  ]
};

// LocalStorage key
const storageKey = "resume-book-chats-v1";

// Backend API URL (local dev -> Flask 127.0.0.1:5000, production/Vercel -> /api/chat)
const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://127.0.0.1:5000/api/chat" : "/api/chat");

// Create unique chat
const newChat = () => ({
  id: crypto.randomUUID(),
  title: "New conversation",
  messages: [welcome]
});

// Load previous chats
function loadChats() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(storageKey)
    );

    if (
      Array.isArray(saved) &&
      saved.length > 0 &&
      saved.every(
        (c) =>
          c.id &&
          typeof c.title === "string" &&
          Array.isArray(c.messages)
      )
    ) {
      return saved;
    }
  } catch (error) {
    console.error("Chat history loading error:", error);
  }

  return [];
}

// Check whether a chat contains any user message
function hasUserMessages(chat) {
  return chat.messages.some(
    (message) => message.role === "user"
  );
}

// Decide which chat should open after refresh
function getInitialChatState() {
  const previousChats = loadChats();

  // No previous chats: create the first chat
  if (previousChats.length === 0) {
    const firstChat = newChat();

    return {
      chats: [firstChat],
      activeId: firstChat.id
    };
  }

  // Latest chat is blank: reuse it
  const latestChat = previousChats[0];

  if (!hasUserMessages(latestChat)) {
    return {
      chats: previousChats,
      activeId: latestChat.id
    };
  }

  // Latest chat has user messages: create a new chat
  const freshChat = newChat();

  return {
    chats: [freshChat, ...previousChats],
    activeId: freshChat.id
  };
}

export default function App() {

  // Create a fresh chat on every page load
 const [initialState] = useState(
  () => getInitialChatState()
);

const [chats, setChats] = useState(
  initialState.chats
);

const [activeId, setActiveId] = useState(
  initialState.activeId
);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [recentOpen, setRecentOpen] = useState(true);
  const [showProfile, setShowProfile] = useState(false);
  const [tab, setTab] = useState("About");
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [copied, setCopied] = useState(null);

  const endRef = useRef(null);
  const inputRef = useRef(null);

  const chat =
    chats.find((c) => c.id === activeId) || chats[0];

  const messages = chat.messages;

  // Save chats to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(chats)
      );
    } catch (error) {
      console.error("Chat saving error:", error);
    }
  }, [chats]);

  // Auto scroll
  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end"
    });
  }, [messages, loading, activeId]);

  // Start new chat
  function startNewChat() {
    if (loading) return;

    const c = newChat();

    setChats((prev) => [c, ...prev]);
    setActiveId(c.id);

    setMessage("");
    setEditing(null);
    setSearch("");
    setRecentOpen(true);
    setCopied(null);
  }

  // Select old chat
  function selectChat(c) {
    if (loading) return;

    setActiveId(c.id);
    setMessage("");
    setEditing(null);
    setCopied(null);
  }

  // Delete chat
  function deleteChat(id) {
    if (
      loading ||
      !window.confirm("Delete this chat permanently?")
    ) {
      return;
    }

    const remaining = chats.filter(
      (c) => c.id !== id
    );

    if (remaining.length === 0) {
      remaining.push(newChat());
    }

    setChats(remaining);

    if (activeId === id) {
      setActiveId(remaining[0].id);
      setMessage("");
      setEditing(null);
      setCopied(null);
    }
  }

  // Send message to Flask backend
  async function sendMessage(event, suggestion) {
    event?.preventDefault();

    const question = (
      suggestion ?? message
    ).trim();

    if (!question || loading) return;

    const id = chat.id;

    const base =
      editing !== null && suggestion == null
        ? messages.slice(0, editing)
        : messages;

    const updated = [
      ...base,
      {
        role: "user",
        text: question
      }
    ];

    setChats((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              title:
                c.title === "New conversation" ||
                (editing === 1 && suggestion == null)
                  ? question.slice(0, 35)
                  : c.title,
              messages: updated
            }
          : c
      )
    );

    setMessage("");
    setEditing(null);
    setLoading(true);

      let answer = "";
    let hasStreamed = false;

    try {

      const response = await fetch(API_URL, {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          message: question
        })
      });

      // Check HTTP status
      if (!response.ok) {
        throw new Error(
          `Server Error: ${response.status}`
        );
      }

      if (response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          if (!chunk) continue;

          answer += chunk;

          if (!hasStreamed) {
            hasStreamed = true;
            setLoading(false);
          }

          setChats((prev) =>
            prev.map((c) =>
              c.id === id
                ? {
                    ...c,
                    messages: [
                      ...updated,
                      {
                        role: "assistant",
                        text: answer
                      }
                    ]
                  }
                : c
            )
          );
        }
      } else {
        answer = await response.text();
      }

      if (!answer.trim()) {
        answer = "No answer received.";
        hasStreamed = false;
      }

      // Detect backend streaming error
      if (answer.includes("[Error: Unable to complete")) {
        console.error("Groq backend response:", answer);
      }

    } catch (error) {

      console.error("Chat API Error:", error);

      answer =
        "Could not connect to the assistant. Please check that the backend is running.\n\n" +
        "Error: " + error.message;
      hasStreamed = false;

    } finally {

      if (!hasStreamed) {
        setChats((prev) =>
          prev.map((c) =>
            c.id === id
              ? {
                  ...c,
                  messages: [
                    ...updated,
                    {
                      role: "assistant",
                      text: answer
                    }
                  ]
                }
              : c
          )
        );
      }

      setLoading(false);
    }
  }
  // Copy message
  async function copyMessage(text, index) {
    try {
      await navigator.clipboard.writeText(text);

      setCopied(index);

      setTimeout(() => {
        setCopied(null);
      }, 1800);

    } catch (error) {
      console.error("Copy error:", error);

      alert(
        "Copy failed. Please select and copy the text."
      );
    }
  }

  // Edit message
  function editMessage(index, text) {
    setEditing(index);
    setMessage(text);

    inputRef.current?.focus();
  }

  // Profile content
  function profileContent() {

    if (tab === "Skills") {
      return (
        <div className="skill-list">
          {profile.skills.map((s) => (
            <span className="skill-chip" key={s}>
              {s}
            </span>
          ))}
        </div>
      );
    }

    if (tab === "Experience") {
      return profile.experience.map((e) => (
        <div className="timeline-item" key={e.company}>
          <div className="timeline-dot" />

          <div>
            <h4>{e.role}</h4>
            <strong>{e.company}</strong>
            <small>{e.duration}</small>
            <p>{e.details}</p>
          </div>
        </div>
      ));
    }

    if (tab === "Projects") {
      return profile.projects.map((p) => (
        <div className="project-card" key={p.name}>
          <h4>{p.name}</h4>
          <p>{p.description}</p>
          <span>{p.stack}</span>

          {p.link && (
            <a
              href={p.link}
              target="_blank"
              rel="noreferrer"
            >
              View Project ↗
            </a>
          )}
        </div>
      ));
    }

    if (tab === "Education") {
      return profile.education.map((e) => (
        <div className="education-card" key={e.degree}>
          <h4>{e.degree}</h4>
          <p>{e.institute}</p>
          <small>{e.year}</small>
        </div>
      ));
    }

    return (
      <>
        <h3>About Me</h3>
        <p>{profile.about}</p>

        <h3 className="sub-heading">
          Key Skills
        </h3>

        <div className="skill-list">
          {profile.skills.map((s) => (
            <span className="skill-chip" key={s}>
              {s}
            </span>
          ))}
        </div>

        <h3 className="sub-heading">
          Social Links
        </h3>

        <div className="social-links">
          <a
            href="https://github.com/hemantkr2929"
            target="_blank"
            rel="noreferrer"
          >
            GitHub ↗
          </a>

          <a
            href="https://www.linkedin.com/in/hemant-kumar28"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn ↗
          </a>
        </div>
      </>
    );
  }

  // Main UI
  return (
    <div className="app-shell">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">◈</div>

          <div>
            <h2>Hemant's</h2>
            <h2>AI Assistant</h2>
            <small>Explore · Ask · Connect</small>
          </div>
        </div>

        <button
          className="new-chat-btn"
          onClick={startNewChat}
          disabled={loading}
        >
          <span>＋</span> New Chat
        </button>

        <div className="search-box">
          <span>⌕</span>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search chats..."
          />
        </div>

        <div className="recent-heading">
          <button
            type="button"
            aria-expanded={recentOpen}
            aria-controls="recent-chat-list"
            onClick={() =>
              setRecentOpen((open) => !open)
            }
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              background: "transparent",
              border: "none",
              color: "inherit",
              cursor: "pointer",
              padding: "8px 0",
              font: "inherit",
              textAlign: "left"
            }}
          >
            <span style={{ fontWeight: 600 }}>
              Recent Chats
            </span>

            <span aria-hidden="true">
              {recentOpen ? "▾" : "▸"}
            </span>
          </button>
        </div>

        {recentOpen && (
          <div
            id="recent-chat-list"
            className="chat-list"
            style={{
              maxHeight: "45vh",
              overflowY: "auto",
              pointerEvents: "auto"
            }}
          >

            {chats.filter((c) =>
              c.title.toLowerCase().includes(
                search.toLowerCase()
              )
            ).length === 0 && (
              <small>No chats found.</small>
            )}

            {chats
              .filter((c) =>
                c.title.toLowerCase().includes(
                  search.toLowerCase()
                )
              )
              .map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4
                  }}
                >

                  <button
                    type="button"
                    className={
                      "chat-history-item " +
                      (c.id === activeId ? "selected" : "")
                    }
                    onClick={() => selectChat(c)}
                    disabled={loading}
                    style={{
                      cursor: loading ? "wait" : "pointer",
                      pointerEvents: "auto",
                      flex: 1,
                      minWidth: 0
                    }}
                  >
                    <span className="chat-history-icon">
                      ▤
                    </span>

                    <span className="chat-history-text">
                      <strong>{c.title}</strong>

                      <small>
                        {c.messages.length} messages
                      </small>
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-label={`Delete chat: ${c.title}`}
                    title="Delete chat"
                    disabled={loading}
                    onClick={() => deleteChat(c.id)}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "inherit",
                      cursor: "pointer",
                      padding: 8,
                      flexShrink: 0
                    }}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 10v6M14 10v6" />
                    </svg>
                  </button>

                </div>
              ))}
          </div>
        )}

        <div className="sidebar-download-box">
          <a
            className="sidebar-download"
            href="/resume.pdf"
            download="Hemant_Kumar_Resume.pdf"
          >
            ↓ Download Resume
          </a>
        </div>

        <div className="sidebar-user">
        <img src={profileImage} alt="Profile" />

          <div>
            <strong>{profile.name}</strong>
            <small>{profile.role}</small>
          </div>
        </div>

      </aside>

      {/* Main Chat Area */}
      <main className="main-area">

        <header className="topbar">
          <div className="assistant-title">

            <span className="assistant-symbol">
              ✦
            </span>

            <div>
              <h2>Hemant AI</h2>
              <p>Personal Resume Assistant</p>
            </div>

          </div>
        </header>

        {/* Conversation */}
        <div className="conversation">

          {messages.map((item, index) => (
            <div
              className={"message-row " + item.role}
              key={index}
            >

              <div className="message-avatar">
                {item.role === "assistant" ? "✦" : "U"}
              </div>

              <div className="message-content">

                <div className="message-label">
                  {item.role === "assistant"
                    ? "Hemant AI"
                    : "You"}
                </div>

                <div className="message-bubble">
                  {item.text}
                </div>

                {item.role === "user" && (
                  <div className="message-actions">

                    <button
                      type="button"
                      onClick={() =>
                        copyMessage(item.text, index)
                      }
                    >
                      {copied === index
                        ? "Copied"
                        : "▢ Copy"}
                    </button>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() =>
                        editMessage(index, item.text)
                      }
                    >
                      ✎ Edit
                    </button>

                  </div>
                )}

              </div>
            </div>
          ))}

          {loading && (
            <div className="message-row assistant">
              <div className="message-avatar">✦</div>
              <div className="message-bubble">
                Thinking...
              </div>
            </div>
          )}

          <div ref={endRef} />

        </div>

        {/* Chat Footer */}
        <div className="chat-footer">

          {editing !== null && (
            <div className="editing-indicator">
              Editing message

              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setMessage("");
                }}
              >
                Cancel
              </button>
            </div>
          )}

          <form
            className="message-form"
            onSubmit={sendMessage}
          >

            <input
              ref={inputRef}
              value={message}
              onChange={(e) =>
                setMessage(e.target.value)
              }
              placeholder={
                editing !== null
                  ? "Edit your message..."
                  : "Ask about my resume..."
              }
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
              aria-label="Send"
            >
              ➤
            </button>

          </form>

          <div className="suggestion-row">

            {[
              "About my skills",
              "My projects",
              "Experience details",
              "JD matching"
            ].map((q) => (
              <button
                key={q}
                type="button"
                className="suggestion-btn"
                disabled={loading}
                onClick={() => sendMessage(null, q)}
              >
                {q}
              </button>
            ))}

            <button
              className="suggestion-btn profile-toggle"
              type="button"
              onClick={() =>
                setShowProfile((v) => !v)
              }
            >
              {showProfile
                ? "Hide Profile"
                : "Show Profile"}
            </button>

          </div>
        </div>

      </main>

      {/* Profile Panel */}
      {showProfile && (
        <aside className="profile-panel">

          <button
            className="close-profile"
            type="button"
            onClick={() => setShowProfile(false)}
            aria-label="Close profile"
          >
            ×
          </button>

          <div className="profile-hero">

            <img src={profileimage} alt="Profile" />

            <div>
              <h2>{profile.name}</h2>
              <p>{profile.role}</p>
            </div>

          </div>

          <div className="profile-actions">

            <a
              href="/resume.pdf"
              download="Hemant_Kumar_Resume.pdf"
            >
              ↓ Download Resume
            </a>

            <a
              className="contact-btn"
              href="mailto:hemantkr2929@gmail.com"
            >
              Contact
            </a>

          </div>

          <nav className="profile-tabs">

            {[
              "About",
              "Skills",
              "Experience",
              "Projects",
              "Education"
            ].map((t) => (
              <button
                key={t}
                type="button"
                className={tab === t ? "active" : ""}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}

          </nav>

          <div className="profile-details">
            <section className="profile-section">
              {profileContent()}
            </section>
          </div>

        </aside>
      )}

    </div>
  );
}
