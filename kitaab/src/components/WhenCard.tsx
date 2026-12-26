"use client";

import { useState } from "react";
import { downloadIcs, fmtWhen, gcalUrl, nameOf } from "@/lib/utils";
import type { Member, Month } from "@/types";

export default function WhenCard({
  month,
  members,
  uid,
  onConfirm,
}: {
  month: Month;
  members: Member[];
  uid: string;
  onConfirm: (whenIso: string, place: string) => Promise<void>;
}) {
  const hostName = nameOf(month.host, members);

  return (
    <div className="card">
      <h2>Date, time &amp; place</h2>
      {month.when_ts ? (
        <>
          <p className="sub">
            {fmtWhen(month.when_ts)}
            {month.place ? ` · ${month.place}` : ""}
          </p>
          <div className="chips">
            <a
              className="btn"
              href={gcalUrl(month, hostName)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Add to Google Calendar
            </a>
            <button
              className="ghost"
              onClick={() => downloadIcs(month, hostName, month.id)}
            >
              Download for Apple / Outlook
            </button>
          </div>
        </>
      ) : (
        <p className="sub">
          Not confirmed yet. {hostName} will set it once the date vote settles.
        </p>
      )}
      {month.host === uid ? (
        <HostForm month={month} onConfirm={onConfirm} />
      ) : null}
    </div>
  );
}

function HostForm({
  month,
  onConfirm,
}: {
  month: Month;
  onConfirm: (whenIso: string, place: string) => Promise<void>;
}) {
  const [when, setWhen] = useState(month.when_ts ?? "");
  const [place, setPlace] = useState(month.place ?? "");

  async function confirm() {
    if (!when) {
      alert("Pick a date and time first.");
      return;
    }
    await onConfirm(when, place);
  }

  return (
    <>
      <p className="note">You’re hosting. Confirm the details for everyone:</p>
      <div className="row">
        <input
          type="datetime-local"
          value={when}
          onChange={(e) => setWhen(e.target.value)}
        />
        <input
          placeholder="Place (e.g. Rashmi’s apartment)"
          value={place}
          onChange={(e) => setPlace(e.target.value)}
        />
      </div>
      <button onClick={confirm}>Confirm for everyone</button>
    </>
  );
}
