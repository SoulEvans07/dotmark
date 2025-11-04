import React, { useEffect, useMemo, useRef, useState } from "react";

type Command = { id: string; title: string; run: () => void };
type Props = {
  open: boolean;
  onClose: () => void;
  commands: Command[];
  placeholder?: string;
};

export function CommandPalette({ open, onClose, commands, placeholder }: Props) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setIndex(0);
      // focus after mount
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands
      .map((c) => ({ c, score: score(c.title.toLowerCase(), q) }))
      .filter((x) => x.score > -Infinity)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.c);
  }, [commands, query]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const cmd = filtered[index];
      if (cmd) {
        cmd.run();
        onClose();
      }
    }
  }

  if (!open) return null;

  return (
    <>
      <div className="cp-backdrop" onClick={onClose} />
      <div className="cp-wrap" role="dialog" aria-modal="true" aria-label="Command palette">
        <div className="cp-card">
          <input
            ref={inputRef}
            className="cp-input"
            placeholder={placeholder ?? "Search…"}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
          />
          <ul className="cp-list">
            {filtered.length === 0 ? (
              <li className="cp-empty">No matches</li>
            ) : (
              filtered.map((cmd, i) => (
                <li
                  key={cmd.id}
                  className={`cp-item ${i === index ? "active" : ""}`}
                  onMouseEnter={() => setIndex(i)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    cmd.run();
                    onClose();
                  }}
                >
                  {cmd.title}
                </li>
              ))
            )}
          </ul>
          <div className="cp-help">
            <kbd>↑</kbd>/<kbd>↓</kbd> to navigate • <kbd>Enter</kbd> to run • <kbd>Esc</kbd> to close
          </div>
        </div>
      </div>
    </>
  );
}

// very small “contains with bonus for order” scorer
function score(text: string, query: string) {
  if (text === query) return 1000;
  let t = 0;
  let lastIndex = -1;
  for (const ch of query) {
    const idx = text.indexOf(ch, lastIndex + 1);
    if (idx === -1) return -Infinity;
    t += 10 - Math.min(9, idx - lastIndex - 1); // prefer compact matches
    lastIndex = idx;
  }
  return t - text.length * 0.01; // tiny penalty for long strings
}
