"use client";

import { useState } from "react";
import type { Book, Month } from "@/types";

export default function BookPile({
  books,
  months,
  onAdd,
}: {
  books: Book[];
  months: Month[];
  onAdd: (title: string, author: string) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const used = new Set(
    months.filter((m) => m.book_id).map((m) => m.book_id as string)
  );

  async function add() {
    if (!title.trim()) return;
    await onAdd(title, author);
    setTitle("");
    setAuthor("");
  }

  return (
    <div className="card">
      <h2>The book pile</h2>
      <p className="sub">
        Anyone can add. The monthly draw picks from books not yet read.
      </p>
      <ul>
        {books.length ? (
          books.map((b) => (
            <li key={b.id}>
              <span>
                {b.title}
                {b.author ? ` · ${b.author}` : ""}
              </span>
              <span className="tag">{used.has(b.id) ? "read" : "in the pile"}</span>
            </li>
          ))
        ) : (
          <li className="empty">Nothing here yet</li>
        )}
      </ul>
      <div className="row">
        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          placeholder="Author (optional)"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
      </div>
      <button onClick={add}>Add to the pile</button>
    </div>
  );
}
