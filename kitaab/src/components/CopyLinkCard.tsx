"use client";

import { useState } from "react";

export default function CopyLinkCard({
  uid,
  name,
}: {
  uid: string;
  name: string;
}) {
  const [copied, setCopied] = useState(false);

  function buildLink(): string {
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}#id=${encodeURIComponent(uid)}&name=${encodeURIComponent(name)}`;
  }

  async function copy() {
    const link = buildLink();
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy your link:", link);
    }
  }

  return (
    <div className="card">
      <h2>Your link</h2>
      <p className="sub">
        Open this link on another phone or browser to be recognized as you.
        Keep it somewhere private — it acts as your sign-in.
      </p>
      <button onClick={copy}>{copied ? "Copied ✓" : "Copy my link"}</button>
    </div>
  );
}
