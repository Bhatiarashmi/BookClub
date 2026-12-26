"use client";

import { useState } from "react";

export default function JoinCard({
  onJoin,
}: {
  onJoin: (name: string) => Promise<void>;
}) {
  const [name, setName] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    await onJoin(n);
  }

  return (
    <div className="card">
      <h2>Who’s reading?</h2>
      <p className="sub">
        Your name shows on votes and RSVPs so your friends know it’s you.
      </p>
      <form onSubmit={submit}>
        <div className="row">
          <input
            placeholder="Your first name"
            maxLength={30}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit">Join</button>
        </div>
      </form>
    </div>
  );
}
