"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { DATES, TOPICS } from "@/lib/constants";
import { label, monthKey } from "@/lib/utils";
import {
  addBook as apiAddBook,
  deleteMember as apiDeleteMember,
  drawBook as apiDrawBook,
  getState,
  saveDish as apiSaveDish,
  saveLibrary as apiSaveLibrary,
  saveMember as apiSaveMember,
  saveRsvp as apiSaveRsvp,
  saveVote as apiSaveVote,
  saveWhen as apiSaveWhen,
} from "@/lib/api";
import {
  getName,
  getNote,
  getUid,
  resetIdentity,
  saveName,
  setNote,
} from "@/lib/identity";
import type { Book, Dish, Member, Month, Rsvp, Vote, VoteKind } from "@/types";
import JoinCard from "@/components/JoinCard";
import LetterCard from "@/components/LetterCard";
import WhenCard from "@/components/WhenCard";
import DishCard from "@/components/DishCard";
import PollBlock from "@/components/PollBlock";
import BookPile from "@/components/BookPile";
import NotesCard from "@/components/NotesCard";
import LibraryCard from "@/components/LibraryCard";

export default function Home() {
  const uid = useMemo(() => getUid(), []);
  const [ready, setReady] = useState(false);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [months, setMonths] = useState<Month[]>([]);
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);

  const mkey = monthKey();

  const load = useCallback(async () => {
    try {
      const s = await getState();
      setMembers(s.members);
      setBooks(s.books);
      setMonths(s.months);
      setRsvps(s.rsvps);
      setVotes(s.votes);
      setDishes(s.dishes);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn’t load the club.");
    }
  }, []);

  useEffect(() => {
    setName(getName());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!name) {
      setLoading(false);
      return;
    }
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [ready, name, load]);

  const guard = useCallback(
    async (fn: () => Promise<unknown>) => {
      try {
        await fn();
      } catch (e) {
        console.error(e);
        alert("That didn’t save. Please try again.");
      }
      await load();
    },
    [load]
  );

  async function join(newName: string) {
    const n = newName.trim();
    if (!n) return;
    saveName(n);
    try {
      await apiSaveMember({ id: uid, name: n, joined: Date.now(), library: "" });
    } catch (e) {
      console.error(e);
      alert("Couldn’t save your name. Please try again.");
    }
    setName(n);
  }

  async function setLib(value: string) {
    const v = value.trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
    await guard(() => apiSaveLibrary({ id: uid, library: v }));
  }

  async function vote(kind: VoteKind, choice: string) {
    const existing = votes.find(
      (v) => v.month === mkey && v.uid === uid && v.kind === kind
    );
    if (kind === "topic") {
      const cur = existing?.choices ?? [];
      const next = cur.includes(choice)
        ? cur.filter((c) => c !== choice)
        : [...cur, choice];
      await guard(() => apiSaveVote({ month: mkey, uid, kind, choices: next }));
    } else {
      await guard(() => apiSaveVote({ month: mkey, uid, kind, choice }));
    }
  }

  async function rsvp(status: "in" | "out") {
    await guard(() => apiSaveRsvp({ month: mkey, uid, status }));
  }

  async function addBook(title: string, author: string) {
    const t = title.trim();
    if (!t) return;
    await guard(() =>
      apiAddBook({
        id: crypto.randomUUID(),
        title: t,
        author: author.trim(),
        added_by: uid,
        at: Date.now(),
      })
    );
  }

  async function drawBook() {
    const used = new Set(months.filter((m) => m.book_id).map((m) => m.book_id));
    const pool = books.filter((b) => !used.has(b.id));
    if (!pool.length) {
      alert("The book pile is empty. Add a few books first.");
      return;
    }
    await guard(() => apiDrawBook(mkey));
  }

  async function confirmWhen(whenIso: string, place: string) {
    await guard(() => apiSaveWhen({ month: mkey, when_ts: whenIso, place: place.trim() }));
  }

  async function saveDish(text: string) {
    await guard(() => apiSaveDish({ month: mkey, uid, text: text.trim() }));
  }

  async function saveNote(text: string): Promise<boolean> {
    setNote(mkey, text);
    return true;
  }

  async function resetProfile() {
    try {
      await apiDeleteMember(uid);
    } catch (e) {
      console.error(e);
    }
    resetIdentity();
    setName("");
  }

  if (!ready || loading) return <Loading />;
  if (!name) return <Masthead><JoinCard onJoin={join} /></Masthead>;

  const me: Member =
    members.find((m) => m.id === uid) ?? {
      id: uid,
      name,
      joined: Date.now(),
      library: "",
    };
  const month = months.find((m) => m.id === mkey);

  return (
    <Masthead>
      {error ? (
        <p className="empty" style={{ textAlign: "center" }}>
          {error}
        </p>
      ) : null}
      <LetterCard
        month={month}
        members={members}
        rsvps={rsvps}
        uid={uid}
        me={me}
        onDraw={drawBook}
        onRsvp={rsvp}
      />
      {month ? (
        <WhenCard month={month} members={members} uid={uid} onConfirm={confirmWhen} />
      ) : null}
      <DishCard month={mkey} dishes={dishes} members={members} uid={uid} onSave={saveDish} />
      <PollBlock
        title="Vote: what do you want to read more of? (pick as many as you like)"
        kind="topic"
        options={TOPICS}
        votes={votes}
        month={mkey}
        uid={uid}
        onVote={vote}
      />
      <PollBlock
        title="Vote: when should we meet?"
        kind="date"
        options={DATES}
        votes={votes}
        month={mkey}
        uid={uid}
        onVote={vote}
      />
      <BookPile books={books} months={months} onAdd={addBook} />
      <NotesCard
        title={month ? `For ${month.title}` : `For ${label(mkey)}`}
        note={{ id: mkey, uid, text: getNote(mkey), at: Date.now() }}
        onSave={saveNote}
      />
      <LibraryCard me={me} onSave={setLib} onReset={resetProfile} />
      <p className="note" style={{ textAlign: "center" }}>
        {members.length} in the club: {members.map((m) => m.name).join(", ")}
      </p>
    </Masthead>
  );
}

function Masthead({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="masthead">
        <h1>Kitaab</h1>
        <p>a book club, delivered</p>
      </div>
      {children}
    </>
  );
}

function Loading() {
  return (
    <>
      <div className="masthead">
        <h1>Kitaab</h1>
        <p>a book club, delivered</p>
      </div>
      <p className="empty" style={{ textAlign: "center" }}>
        Opening the mailbox…
      </p>
    </>
  );
}
