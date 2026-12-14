"use client";

import type { FaqItem } from "@prisma/client";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

export function FaqSection({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <section
      id="faq"
      className="border-b border-metallic-800/70 bg-obsidian-900 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
            Întrebări Frecvente
          </p>
          <h2 className="mt-3 font-display text-3xl text-metallic-50 sm:text-5xl">
            FAQ & Informații Utile
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-metallic-400">
            Răspunsuri esențiale despre programări, tarife, pregătire și
            îngrijire. Editabile complet din panoul de administrare.
          </p>
        </div>

        <div className="mt-10 divide-y divide-metallic-800 border-y border-metallic-800">
          {items.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-btn-${item.id}`;

            return (
              <div key={item.id}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left transition hover:text-metallic-50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-metallic-400"
                  >
                    <span className="font-display text-base text-metallic-100 sm:text-lg">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-metallic-400 transition-transform duration-300 ${
                        isOpen ? "rotate-180 text-metallic-100" : ""
                      }`}
                    />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="pb-6 pr-8 text-sm leading-relaxed text-metallic-300"
                >
                  {item.answer}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
