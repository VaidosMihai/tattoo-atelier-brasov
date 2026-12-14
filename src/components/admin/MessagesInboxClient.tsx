"use client";

import type { ContactMessage } from "@prisma/client";
import { Check, Trash2 } from "lucide-react";
import { useState } from "react";
import { apiRequest } from "@/lib/api-client";

export function MessagesInboxClient({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function markRead(id: string, isRead: boolean) {
    setErrorMsg(null);
    const res = await apiRequest<{ message: ContactMessage }>(
      `/api/admin/messages/${id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead }),
      }
    );
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? res.data.message : m))
    );
  }

  async function remove(msg: ContactMessage) {
    if (!window.confirm(`Ștergi mesajul de la „${msg.fullName}”?`)) return;
    setErrorMsg(null);
    const res = await apiRequest<{ ok: boolean }>(
      `/api/admin/messages/${msg.id}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setMessages((prev) => prev.filter((m) => m.id !== msg.id));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-metallic-50">
          Mesaje de Contact
        </h1>
        <p className="mt-1 text-sm text-metallic-400">
          Mesajele trimise de vizitatori prin formularul din secțiunea Contact.
        </p>
      </div>

      {errorMsg && (
        <p role="alert" className="border border-red-900 bg-red-950/40 px-4 py-2 text-xs text-red-200">
          {errorMsg}
        </p>
      )}

      {messages.length === 0 ? (
        <div className="metallic-surface p-8 text-center text-sm text-metallic-400">
          Nu există mesaje primite momentan.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <article key={m.id} className="metallic-surface space-y-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-metallic-800 pb-3">
                <div>
                  <span className="border border-metallic-700 px-2 py-0.5 text-[10px] uppercase tracking-widest text-metallic-300">
                    {m.isRead ? "Citit" : "Necitit"}
                  </span>
                  <h2 className="mt-2 font-display text-lg text-metallic-50">
                    {m.subject || "Mesaj fără subiect"} — {m.fullName}
                  </h2>
                  <p className="text-xs text-metallic-400">
                    {m.email} {m.phone ? `• ${m.phone}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => markRead(m.id, !m.isRead)}
                    className="inline-flex items-center gap-1.5 border border-metallic-700 px-3 py-1.5 text-xs text-metallic-200"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {m.isRead ? "Marchează necitit" : "Marchează citit"}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(m)}
                    aria-label={`Șterge mesajul de la ${m.fullName}`}
                    className="border border-metallic-800 p-2 text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-metallic-300">
                {m.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
