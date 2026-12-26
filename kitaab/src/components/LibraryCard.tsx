"use client";

import { useState } from "react";
import type { Member } from "@/types";

export default function LibraryCard({
  me,
  onSave,
  onReset,
}: {
  me: Member;
  onSave: (lib: string) => Promise<void>;
  onReset: () => void;
}) {
  const [value, setValue] = useState(me.library ?? "");
  const [armed, setArmed] = useState(false);
  const [btnLabel, setBtnLabel] = useState("Reset my profile");

  function reset() {
    if (!armed) {
      setArmed(true);
      setBtnLabel("Tap again to confirm");
      setTimeout(() => {
        setArmed(false);
        setBtnLabel("Reset my profile");
      }, 4000);
      return;
    }
    onReset();
  }

  return (
    <div className="card">
      <h2>Your library</h2>
      <p className="sub">
        Enter your library’s OverDrive/Libby name — the part before{" "}
        <code>.overdrive.com</code> in its web address. Each friend sets their
        own.
      </p>
      <div className="row">
        <input
          placeholder="e.g. sfpl"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button onClick={() => onSave(value)}>Save</button>
      </div>
      <button className="ghost" onClick={reset}>
        {btnLabel}
      </button>
      <p className="sub" style={{ marginTop: 6, marginBottom: 0 }}>
        Clears your name and library so you can enter them again. Your votes,
        RSVPs, and notes stay.
      </p>
    </div>
  );
}
