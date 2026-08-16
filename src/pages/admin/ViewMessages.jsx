// src/pages/admin/ViewMessages.jsx

import { useState, useEffect } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { getAllMessages, deleteMessage, markMessageRead } from "../../firebase/messages";

export default function ViewMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    loadMessages();
  }, []);

  async function loadMessages() {
    setLoading(true);
    try {
      const data = await getAllMessages();
      setMessages(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load messages.");
    } finally {
      setLoading(false);
    }
  }

  async function handleToggle(msg) {
    const isOpening = expandedId !== msg.id;
    setExpandedId(isOpening ? msg.id : null);

    // Mark as read only when actually opening an unread message —
    // this is what makes the navbar badge count go down.
    if (isOpening && !msg.read) {
      try {
        await markMessageRead(msg.id);
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, read: true } : m))
        );
      } catch (err) {
        console.error("Failed to mark message as read:", err);
      }
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm("Delete this message? This cannot be undone.");
    if (!confirmed) return;

    try {
      await deleteMessage(id);
      loadMessages();
    } catch (err) {
      console.error(err);
      setError("Failed to delete message.");
    }
  }

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--color-ink)] mb-1">Contact Messages</h1>
        <p className="text-[var(--color-muted)]">Messages submitted through the Contact page.</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 mb-4 border border-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-center text-[var(--color-muted)] py-10">Loading messages...</p>
      ) : messages.length === 0 ? (
        <div className="bg-white rounded-xl border border-[var(--color-border)] p-10 text-center text-[var(--color-muted)] shadow-sm">
          No messages yet.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => {
            const isOpen = expandedId === msg.id;
            return (
              <div
                key={msg.id}
                className={`bg-white rounded-xl border shadow-sm transition-colors ${
                  isOpen ? "border-[var(--color-primary)]" : "border-[var(--color-border)]"
                }`}
              >
                <button
                  onClick={() => handleToggle(msg)}
                  className="w-full text-left p-5 flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {!msg.read && (
                      <span
                        className="mt-1.5 w-2 h-2 rounded-full bg-[var(--color-accent)] shrink-0"
                        title="Unread"
                      />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`truncate ${
                          msg.read
                            ? "font-medium text-[var(--color-text)]"
                            : "font-semibold text-[var(--color-ink)]"
                        }`}
                      >
                        {msg.subject}
                      </p>
                      {msg.courseTitle && (
                        <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] mt-1 mb-0.5">
                          {msg.courseTitle}
                        </span>
                      )}
                      <p className="text-sm text-[var(--color-muted)] truncate">
                        {msg.name} &lt;{msg.email}&gt;
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--color-muted)] shrink-0 whitespace-nowrap">
                    {new Date(msg.createdAt).toLocaleDateString()}
                  </p>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 border-t border-[var(--color-border)]">
                    <p className="text-[var(--color-text)] text-sm mt-4 mb-4 whitespace-pre-wrap">
                      {msg.message}
                    </p>

                    {msg.courseId && (
                      <p className="text-xs text-[var(--color-muted)] mb-4">
                        Interested in: <span className="font-semibold text-[var(--color-primary)]">{msg.courseTitle}</span>
                        {" — "}share that course's access code with them once payment is confirmed.
                      </p>
                    )}

                    <div className="flex items-center gap-4">
                      <a
                        href={`mailto:${msg.email}?subject=${encodeURIComponent(
                          `Re: ${msg.subject}`
                        )}`}
                        className="text-[var(--color-primary)] text-sm font-medium hover:underline"
                      >
                        Reply by Email
                      </a>
                      <button
                        onClick={() => handleDelete(msg.id)}
                        className="text-red-600 text-sm font-medium hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
}
