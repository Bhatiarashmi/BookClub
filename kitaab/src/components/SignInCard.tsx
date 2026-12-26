"use client";

import { useState } from "react";

export default function SignInCard({
  onSignIn,
}: {
  onSignIn: (email: string) => Promise<boolean>;
}) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const ok = await onSignIn(email);
    setState(ok ? "sent" : "idle");
  }

  return (
    <div className="card">
      <h2>Open the mailbox</h2>
      <p className="sub">
        Enter your email and we’ll send a magic link to sign you in. No password
        needed.
      </p>
      {state === "sent" ? (
        <p className="note">
          Check your inbox — we sent a link to <strong>{email}</strong>. Click it
          to open the club.
        </p>
      ) : (
        <form onSubmit={submit}>
          <div className="row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <button type="submit" disabled={state === "sending"}>
              {state === "sending" ? "Sending…" : "Send link"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
