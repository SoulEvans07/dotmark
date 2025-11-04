import { useEffect, useState, useMemo, useCallback } from "react";
import { createRoot } from "react-dom/client";
import { CommandPalette } from "./palette";
import twUrl from "./index.css?url";

function resolveExtUrl(url: string) {
  if (/^(https?:|chrome-extension:)/.test(url)) return url;      // dev or already absolute
  return chrome.runtime.getURL(url.replace(/^\//, ""));          // "assets/..." -> "chrome-extension://<id>/assets/..."
}

function mountShadowRoot() {
  const hostId = "__command_palette_host__";
  let host = document.getElementById(hostId);
  if (!host) {
    host = document.createElement("div");
    host.id = hostId;
    Object.assign(host.style, {
      all: "initial",
      position: "fixed",
      inset: "0",
      zIndex: "2147483647", // max
      pointerEvents: "none",
    });
    document.documentElement.appendChild(host);
  }
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  // style isolation for fonts etc.
  const styleReset = document.createElement("link");
  styleReset.rel = "stylesheet";
  // styleReset.href = chrome.runtime.getURL("src/command/index.css");
  styleReset.href = resolveExtUrl(twUrl);
  styleReset.id = "__command_palette_style_reset__";
  shadow.appendChild(styleReset);

  const mount = document.createElement("div");
  shadow.appendChild(mount);
  return { mount, host };
}

function App() {
  const [open, setOpen] = useState(false);

  const toggle = useCallback(() => setOpen((v) => !v), []);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onMsg = (msg: any) => {
      if (msg?.type === "TOGGLE_PALETTE") toggle();
    };
    chrome.runtime.onMessage.addListener(onMsg);
    return () => chrome.runtime.onMessage.removeListener(onMsg);
  }, [toggle]);

  // Also allow Escape to close while open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (open && e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, close]);

  // Pointer events only when open
  useEffect(() => {
    const host = (document.getElementById("__command_palette_host__") as HTMLDivElement) || null;
    if (host) host.style.pointerEvents = open ? "auto" : "none";
  }, [open]);

  const commands = useMemo(
    () => [
      { id: "copy-url", title: "Copy current URL", run: () => navigator.clipboard.writeText(location.href) },
      { id: "scroll-top", title: "Scroll to top", run: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
      {
        id: "scroll-bottom",
        title: "Scroll to bottom",
        run: () => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }),
      },
      { id: "reload", title: "Reload page", run: () => location.reload() },
    ],
    []
  );

  return (
    <>
      <div className="bg-emerald-900 text-emerald-50 font-bold">Hello Tailwind!</div>
      <CommandPalette open={open} onClose={close} commands={commands} placeholder="Type a command…" />
    </>
  );
}

(() => {
  const { mount } = mountShadowRoot();
  const root = createRoot(mount);
  root.render(<App />);
})();
