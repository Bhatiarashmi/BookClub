"use client";

import { tally } from "@/lib/utils";
import type { Vote, VoteKind } from "@/types";

export default function PollBlock({
  title,
  kind,
  options,
  votes,
  month,
  uid,
  onVote,
}: {
  title: string;
  kind: VoteKind;
  options: string[];
  votes: Vote[];
  month: string;
  uid: string;
  onVote: (kind: VoteKind, choice: string) => Promise<void>;
}) {
  const counts = tally(votes, month, options);
  const mine = votes.find(
    (v) => v.month === month && v.uid === uid && v.kind === kind
  );
  const selected = mine
    ? mine.choices ?? (mine.choice ? [mine.choice] : [])
    : [];

  return (
    <div className="card">
      <h2>{title}</h2>
      <div className="chips">
        {options.map((o) => (
          <button
            key={o}
            className={selected.includes(o) ? "on" : ""}
            onClick={() => onVote(kind, o)}
          >
            {o}
            {counts[o] ? `  ·  ${counts[o]}` : ""}
          </button>
        ))}
      </div>
    </div>
  );
}
