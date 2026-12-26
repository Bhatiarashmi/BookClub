"use client";

import { useRef, useState } from "react";

export default function CopyLinkCard({
  uid,
  name,
}: {
  uid: string;
  name: string;
}) {
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function buildLink(): string {
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}#id=${encodeURIComponent(uid)}&name=${encodeURIComponent(name)}`;
  }

  const link = buildLink();

  function legacyCopy(text: string): boolean {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  async function copy() {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(link);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      ok = legacyCopy(link);
    }
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } else {
      // Last resort: select the visible text so you can copy it manually.
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }

  return (
    <div className="card">
      <h2>Your link</h2>
      <p className="sub">
        Open this link on another phone or browser to be recognized as you. Keep
        it somewhere private — it acts as your sign-in.
      </p>
      <div className="row">
        <input
          ref={inputRef}
          readOnly
          value={link}
          onFocus={(e) => e.currentTarget.select()}
        />
        <button onClick={copy}>{copied ? "Copied ✓" : "Copy"}</button>
      </div>
    </div>
  );
}
