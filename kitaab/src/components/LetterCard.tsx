"use client";

import { fmtWhen, label, monthKey, nameOf } from "@/lib/utils";
import type { Member, Month, Rsvp, RsvpStatus } from "@/types";

export default function LetterCard({
  month,
  members,
  rsvps,
  uid,
  me,
  onDraw,
  onRsvp,
}: {
  month: Month | undefined;
  members: Member[];
  rsvps: Rsvp[];
  uid: string;
  me: Member;
  onDraw: () => void;
  onRsvp: (status: RsvpStatus) => Promise<void>;
}) {
  const key = monthKey();

  if (!month) {
    return (
      <div className="card letter">
        <div className="date">{label(key)}</div>
        <h2>This month’s letter hasn’t been sent</h2>
        <p className="sub">
          Draw a book at random from the pile. It also picks the next host in
          rotation.
        </p>
        <button onClick={onDraw}>Draw this month’s book</button>
      </div>
    );
  }

  const going = rsvps
    .filter((r) => r.month === month.id && r.status === "in")
    .map((r) => nameOf(r.uid, members));
  const out = rsvps
    .filter((r) => r.month === month.id && r.status === "out")
    .map((r) => nameOf(r.uid, members));
  const mine = rsvps.find((r) => r.month === month.id && r.uid === uid);
  const q = encodeURIComponent(`${month.title ?? ""} ${month.author ?? ""}`);
  const lib = me.library;

  return (
    <div className="card letter">
      <div className="date">Dearest readers, {label(month.id)}</div>
      <div className="big">{month.title}</div>
      {month.author ? <div className="by">by {month.author}</div> : null}
      <dl>
        <dt>Host</dt>
        <dd>{nameOf(month.host, members)}</dd>
        <dt>When</dt>
        <dd>
          {month.when_ts
            ? fmtWhen(month.when_ts) + (month.place ? ` · ${month.place}` : "")
            : "To be decided"}
        </dd>
        <dt>Coming</dt>
        <dd>{going.length ? going.join(", ") : "No replies yet"}</dd>
        {out.length ? (
          <>
            <dt>Can’t make it</dt>
            <dd>{out.join(", ")}</dd>
          </>
        ) : null}
      </dl>
      <div className="chips">
        <button
          className={mine?.status === "in" ? "on" : ""}
          onClick={() => onRsvp("in")}
        >
          I’ll be there
        </button>
        <button
          className={"ghost" + (mine?.status === "out" ? " on" : "")}
          onClick={() => onRsvp("out")}
        >
          I can’t make it
        </button>
      </div>
      <p className="note">Where to find it:</p>
      <div className="links">
        <a
          href={`https://bookshop.org/search?keywords=${q}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Bookshop
        </a>
        <a
          href={`https://www.worldcat.org/search?q=${q}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          WorldCat
        </a>
        {lib ? (
          <a
            href={`https://${lib}.overdrive.com/search?query=${q}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            My library
          </a>
        ) : (
          <span className="tag">Add your library below for a direct link</span>
        )}
      </div>
    </div>
  );
}
