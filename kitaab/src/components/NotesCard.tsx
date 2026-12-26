"use client";

import { useEffect, useRef, useState } from "react";
import type { Note } from "@/types";

export default function NotesCard({
  title,
  note,
  onSave,
}: {
  title: string;
  note?: Note;
  onSave: (text: string) => Promise<boolean>;
}) {
  const [text, setText] = useState(note?.text ?? "");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setText(note?.text ?? "");
    setStatus("idle");
  }, [note?.id, note?.text]);

  function handle(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const v = e.target.value;
    setText(v);
    setStatus("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const ok = await onSave(v);
      setStatus(ok ? "saved" : "error");
    }, 700);
  }

  const label =
    status === "saving"
      ? "Saving…"
      : status === "error"
      ? "Couldn’t save"
      : status === "saved"
      ? "Saved"
      : "";

  return (
    <div className="card">
      <h2>Your private notes</h2>
      <p className="sub">{title}</p>
      <textarea
        placeholder="Thoughts, questions, favorite lines… only you can see this."
        value={text}
        onChange={handle}
      />
      <span className="tag">{label}</span>
    </div>
  );
}
