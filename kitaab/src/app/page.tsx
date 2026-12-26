"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import { DATES, TOPICS } from "@/lib/constants";
import { label, monthKey } from "@/lib/utils";
import type { Book, Dish, Member, Month, Note, Rsvp, Vote, VoteKind } from "@/types";
import SignInCard from "@/components/SignInCard";
import JoinCard from "@/components/JoinCard";
import LetterCard from "@/components/LetterCard";
import WhenCard from "@/components/WhenCard";
import DishCard from "@/components/DishCard";
import PollBlock from "@/components/PollBlock";
import BookPile from "@/components/BookPile";
import NotesCard from "@/components/NotesCard";
import LibraryCard from "@/components/LibraryCard";

export default function Home() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const configured = Boolean(url && anon);
  const supabase = useMemo(() => (configured ? createClient() : null), [configured]);

  const [user, setUser] = useState<{ id: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState<Member[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [months, setMonths] = useState<Month[]>([]);
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);

  const mkey = monthKey();
  const me = user ? members.find((m) => m.id === user.id) : undefined;

  const load = useCallback(async () => {
    if (!supabase) return;
    const [m, b, mo, r, v, d, n] = await Promise.all([
      supabase.from("members").select("*"),
      supabase.from("books").select("*").order("at", { ascending: true }),
      supabase.from("months").select("*"),
      supabase.from("rsvps").select("*"),
      supabase.from("votes").select("*"),
      supabase.from("dishes").select("*"),
      supabase.from("notes").select("*"),
    ]);
    if (m.data) setMembers(m.data as Member[]);
    if (b.data) setBooks(b.data as Book[]);
    if (mo.data) setMonths(mo.data as Month[]);
    if (r.data) setRsvps(r.data as Rsvp[]);
    if (v.data) setVotes(v.data as Vote[]);
    if (d.data) setDishes(d.data as Dish[]);
    if (n.data) setNotes(n.data as Note[]);
  }, [supabase]);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let active = true;
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      if (data.session?.user) {
        setUser({ id: data.session.user.id });
        await load();
      }
      setLoading(false);
    })();
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({ id: session.user.id });
        void load();
      } else {
        setUser(null);
        setMembers([]);
        setBooks([]);
        setMonths([]);
        setRsvps([]);
        setVotes([]);
        setDishes([]);
        setNotes([]);
      }
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase, load]);

  const guard = useCallback(
    async (fn: () => PromiseLike<unknown>) => {
      if (!supabase) return;
      try {
        await fn();
      } catch (e) {
        console.error(e);
        alert("That didn’t save. Please try again.");
      }
      await load();
    },
    [supabase, load]
  );

  async function signIn(email: string): Promise<boolean> {
    if (!supabase) return false;
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    return !error;
  }

  async function join(name: string) {
    if (!supabase || !user) return;
    const n = name.trim();
    if (!n) return;
    await guard(() =>
      supabase.from("members").upsert({
        id: user.id,
        name: n,
        joined: me?.joined ?? Date.now(),
        library: me?.library ?? "",
      })
    );
  }

  async function setLib(value: string) {
    if (!supabase || !user) return;
    const v = value.trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
    await guard(() =>
      supabase.from("members").update({ library: v }).eq("id", user.id)
    );
  }

  async function vote(kind: VoteKind, choice: string) {
    if (!supabase || !user) return;
    const id = `${mkey}_${kind}_${user.id}`;
    const existing = votes.find(
      (v) => v.month === mkey && v.uid === user.id && v.kind === kind
    );
    if (kind === "topic") {
      const cur = existing?.choices ?? [];
      const next = cur.includes(choice)
        ? cur.filter((c) => c !== choice)
        : [...cur, choice];
      await guard(() =>
        supabase.from("votes").upsert({ id, month: mkey, uid: user.id, kind, choices: next })
      );
    } else {
      await guard(() =>
        supabase.from("votes").upsert({ id, month: mkey, uid: user.id, kind, choice })
      );
    }
  }

  async function rsvp(status: "in" | "out") {
    if (!supabase || !user) return;
    const id = `${mkey}_${user.id}`;
    await guard(() =>
      supabase.from("rsvps").upsert({ id, month: mkey, uid: user.id, status })
    );
  }

  async function addBook(title: string, author: string) {
    if (!supabase || !user) return;
    const t = title.trim();
    if (!t) return;
    await guard(() =>
      supabase
        .from("books")
        .insert({ title: t, author: author.trim(), added_by: user.id, at: Date.now() })
    );
  }

  async function drawBook() {
    if (!supabase || !user) return;
    const used = new Set(months.filter((m) => m.book_id).map((m) => m.book_id));
    const pool = books.filter((b) => !used.has(b.id));
    if (!pool.length) {
      alert("The book pile is empty. Add a few books first.");
      return;
    }
    const book = pool[Math.floor(Math.random() * pool.length)];
    const order = members
      .slice()
      .sort((a, b) => (a.joined ?? 0) - (b.joined ?? 0));
    const host = order.length ? order[months.length % order.length].id : user.id;
    await guard(() =>
      supabase.from("months").upsert({
        id: mkey,
        title: book.title,
        author: book.author || "",
        book_id: book.id,
        host,
        drawn_at: Date.now(),
      })
    );
  }

  async function confirmWhen(whenIso: string, place: string) {
    if (!supabase) return;
    await guard(() =>
      supabase
        .from("months")
        .update({ when_ts: whenIso, place: place.trim() })
        .eq("id", mkey)
    );
  }

  async function saveDish(text: string) {
    if (!supabase || !user) return;
    const id = `${mkey}_${user.id}`;
    await guard(() =>
      supabase.from("dishes").upsert({ id, month: mkey, uid: user.id, text: text.trim() })
    );
  }

  async function saveNote(text: string): Promise<boolean> {
    if (!supabase || !user) return false;
    const { error } = await supabase
      .from("notes")
      .upsert({ id: mkey, uid: user.id, text, at: Date.now() });
    return !error;
  }

  async function resetProfile() {
    if (!supabase || !user) return;
    await guard(() => supabase.from("members").delete().eq("id", user.id));
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
  }

  if (!configured || !supabase) return <SetupNeeded />;
  if (loading) return <Loading />;
  if (!user) return <Masthead><SignInCard onSignIn={signIn} /></Masthead>;
  if (!me) return <Masthead><JoinCard onJoin={join} /></Masthead>;

  const month = months.find((m) => m.id === mkey);
  const myNote = notes.find((n) => n.id === mkey);

  return (
    <Masthead>
      <LetterCard
        month={month}
        members={members}
        rsvps={rsvps}
        uid={user.id}
        me={me}
        onDraw={drawBook}
        onRsvp={rsvp}
      />
      {month ? (
        <WhenCard month={month} members={members} uid={user.id} onConfirm={confirmWhen} />
      ) : null}
      <DishCard month={mkey} dishes={dishes} members={members} uid={user.id} onSave={saveDish} />
      <PollBlock
        title="Vote: what do you want to read more of? (pick as many as you like)"
        kind="topic"
        options={TOPICS}
        votes={votes}
        month={mkey}
        uid={user.id}
        onVote={vote}
      />
      <PollBlock
        title="Vote: when should we meet?"
        kind="date"
        options={DATES}
        votes={votes}
        month={mkey}
        uid={user.id}
        onVote={vote}
      />
      <BookPile books={books} months={months} onAdd={addBook} />
      <NotesCard
        title={month ? `For ${month.title}` : `For ${label(mkey)}`}
        note={myNote}
        onSave={saveNote}
      />
      <LibraryCard me={me} onSave={setLib} onReset={resetProfile} />
      <p className="note" style={{ textAlign: "center" }}>
        {members.length} in the club: {members.map((m) => m.name).join(", ")}
      </p>
      <p className="note" style={{ textAlign: "center" }}>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            void signOut();
          }}
        >
          Sign out
        </a>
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

function SetupNeeded() {
  return (
    <>
      <div className="masthead">
        <h1>Kitaab</h1>
        <p>a book club, delivered</p>
      </div>
      <div className="card">
        <h2>Almost there</h2>
        <p className="sub">
          This app stores books, votes, and notes in Supabase. Add the two
          environment variables and redeploy:
        </p>
        <dl>
          <dt>NEXT_PUBLIC_SUPABASE_URL</dt>
          <dd>https://your-project.supabase.co</dd>
          <dt>NEXT_PUBLIC_SUPABASE_ANON_KEY</dt>
          <dd>your anon key</dd>
        </dl>
        <p className="note">
          See the README for step-by-step setup, including the SQL to run in the
          Supabase editor.
        </p>
      </div>
    </>
  );
}
