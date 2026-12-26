"use client";

import { useState } from "react";
import { DATES, TOPICS } from "@/lib/constants";
import { label, monthKey } from "@/lib/utils";
import type { Book, Dish, Member, Month, Rsvp, Vote, VoteKind } from "@/types";
import LetterCard from "./LetterCard";
import WhenCard from "./WhenCard";
import DishCard from "./DishCard";
import PollBlock from "./PollBlock";
import BookPile from "./BookPile";
import NotesCard from "./NotesCard";
import LibraryCard from "./LibraryCard";

const UID = "demo-you";
const KEY = monthKey();

function nextSat(): string {
  const d = new Date();
  const diff = (6 - d.getDay() + 7) % 7 || 7;
  d.setDate(d.getDate() + diff);
  d.setHours(18, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

const INITIAL_MEMBERS: Member[] = [
  { id: "demo-you", name: "You", joined: 1, library: "sfpl" },
  { id: "demo-rashmi", name: "Rashmi", joined: 2, library: "" },
  { id: "demo-ali", name: "Ali", joined: 3, library: "nypl" },
  { id: "demo-mei", name: "Mei", joined: 4, library: "" },
];

const INITIAL_BOOKS: Book[] = [
  { id: "b1", title: "Pachinko", author: "Min Jin Lee", added_by: "demo-rashmi", at: 1 },
  { id: "b2", title: "The Midnight Library", author: "Matt Haig", added_by: "demo-ali", at: 2 },
  { id: "b3", title: "Klara and the Sun", author: "Kazuo Ishiguro", added_by: "demo-mei", at: 3 },
  { id: "b4", title: "Homegoing", author: "Yaa Gyasi", added_by: "demo-you", at: 4 },
];

const INITIAL_MONTH: Month = {
  id: KEY,
  title: "Pachinko",
  author: "Min Jin Lee",
  book_id: "b1",
  host: "demo-rashmi",
  when_ts: nextSat(),
  place: "Rashmi’s apartment",
  drawn_at: Date.now(),
};

const INITIAL_RSVPS: Rsvp[] = [
  { id: `${KEY}_demo-rashmi`, month: KEY, uid: "demo-rashmi", status: "in" },
  { id: `${KEY}_demo-ali`, month: KEY, uid: "demo-ali", status: "in" },
  { id: `${KEY}_demo-mei`, month: KEY, uid: "demo-mei", status: "out" },
];

const INITIAL_VOTES: Vote[] = [
  { id: `${KEY}_topic_demo-rashmi`, month: KEY, uid: "demo-rashmi", kind: "topic", choices: ["Literary fiction", "Translated fiction"], choice: null },
  { id: `${KEY}_topic_demo-ali`, month: KEY, uid: "demo-ali", kind: "topic", choices: ["Sci-fi"], choice: null },
  { id: `${KEY}_date_demo-rashmi`, month: KEY, uid: "demo-rashmi", kind: "date", choices: null, choice: "Second Saturday" },
  { id: `${KEY}_date_demo-ali`, month: KEY, uid: "demo-ali", kind: "date", choices: null, choice: "Second Saturday" },
];

const INITIAL_DISHES: Dish[] = [
  { id: `${KEY}_demo-rashmi`, month: KEY, uid: "demo-rashmi", text: "Chai & cardamom cookies" },
  { id: `${KEY}_demo-ali`, month: KEY, uid: "demo-ali", text: "Baklava" },
];

export default function DemoApp() {
  const [members] = useState<Member[]>(INITIAL_MEMBERS);
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [months, setMonths] = useState<Month[]>([INITIAL_MONTH]);
  const [rsvps, setRsvps] = useState<Rsvp[]>(INITIAL_RSVPS);
  const [votes, setVotes] = useState<Vote[]>(INITIAL_VOTES);
  const [dishes, setDishes] = useState<Dish[]>(INITIAL_DISHES);

  const me = members.find((m) => m.id === UID) as Member;
  const month = months.find((m) => m.id === KEY);

  async function vote(kind: VoteKind, choice: string) {
    const id = `${KEY}_${kind}_${UID}`;
    const existing = votes.find(
      (v) => v.month === KEY && v.uid === UID && v.kind === kind
    );
    if (kind === "topic") {
      const cur = existing?.choices ?? [];
      const next = cur.includes(choice)
        ? cur.filter((c) => c !== choice)
        : [...cur, choice];
      setVotes((prev) => [
        ...prev.filter((v) => v.id !== id),
        { id, month: KEY, uid: UID, kind, choices: next, choice: null },
      ]);
    } else {
      setVotes((prev) => [
        ...prev.filter((v) => v.id !== id),
        { id, month: KEY, uid: UID, kind, choices: null, choice },
      ]);
    }
  }

  async function rsvp(status: "in" | "out") {
    const id = `${KEY}_${UID}`;
    setRsvps((prev) => [
      ...prev.filter((r) => r.id !== id),
      { id, month: KEY, uid: UID, status },
    ]);
  }

  async function addBook(title: string, author: string) {
    setBooks((prev) => [
      ...prev,
      {
        id: `b${prev.length + 1}`,
        title: title.trim(),
        author: author.trim(),
        added_by: UID,
        at: prev.length + 1,
      },
    ]);
  }

  function drawBook() {
    const used = new Set(months.filter((m) => m.book_id).map((m) => m.book_id));
    const pool = books.filter((b) => !used.has(b.id));
    if (!pool.length) {
      alert("The book pile is empty. Add a few books first.");
      return;
    }
    const book = pool[Math.floor(Math.random() * pool.length)];
    setMonths([
      {
        id: KEY,
        title: book.title,
        author: book.author || "",
        book_id: book.id,
        host: UID,
        when_ts: null,
        place: null,
        drawn_at: Date.now(),
      },
    ]);
  }

  async function confirmWhen(whenIso: string, place: string) {
    setMonths((prev) =>
      prev.map((m) =>
        m.id === KEY ? { ...m, when_ts: whenIso, place: place.trim() } : m
      )
    );
  }

  async function saveDish(text: string) {
    const id = `${KEY}_${UID}`;
    setDishes((prev) => [
      ...prev.filter((d) => d.id !== id),
      { id, month: KEY, uid: UID, text: text.trim() },
    ]);
  }

  async function saveNote(): Promise<boolean> {
    return true;
  }

  async function saveLib() {}
  function resetProfile() {}

  return (
    <>
      <div className="masthead">
        <h1>Kitaab</h1>
        <p>a book club, delivered</p>
      </div>
      <div className="card">
        <h2>Preview</h2>
        <p className="sub">
          This is sample data so you can see the app before connecting Supabase.
          Everything you click works here but isn’t saved. When you’re ready,
          set up Supabase (see the README) and this screen is replaced by the
          real club.
        </p>
      </div>
      <LetterCard
        month={month}
        members={members}
        rsvps={rsvps}
        uid={UID}
        me={me}
        onDraw={drawBook}
        onRsvp={rsvp}
      />
      {month ? (
        <WhenCard month={month} members={members} uid={UID} onConfirm={confirmWhen} />
      ) : null}
      <DishCard month={KEY} dishes={dishes} members={members} uid={UID} onSave={saveDish} />
      <PollBlock
        title="Vote: what do you want to read more of? (pick as many as you like)"
        kind="topic"
        options={TOPICS}
        votes={votes}
        month={KEY}
        uid={UID}
        onVote={vote}
      />
      <PollBlock
        title="Vote: when should we meet?"
        kind="date"
        options={DATES}
        votes={votes}
        month={KEY}
        uid={UID}
        onVote={vote}
      />
      <BookPile books={books} months={months} onAdd={addBook} />
      <NotesCard
        title={`For ${month?.title ?? label(KEY)}`}
        note={{ id: KEY, uid: UID, text: "Loving the quiet, sweeping pacing so far.", at: Date.now() }}
        onSave={saveNote}
      />
      <LibraryCard me={me} onSave={saveLib} onReset={resetProfile} />
      <p className="note" style={{ textAlign: "center" }}>
        {members.length} in the club: {members.map((m) => m.name).join(", ")}
      </p>
    </>
  );
}
