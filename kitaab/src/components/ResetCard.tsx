"use client";

import { useState } from "react";

export default function ResetCard({ onReset }: { onReset: () => void }) {
  const [armed, setArmed] = useState(false);
  const [label, setLabel] = useState("Reset my profile");

  function click() {
    if (!armed) {
      setArmed(true);
      setLabel("Tap again to confirm");
      setTimeout(() => {
        setArmed(false);
        setLabel("Reset my profile");
      }, 4000);
      return;
    }
    onReset();
  }

  return (
    <div className="card">
      <h2>Reset my profile</h2>
      <p className="sub">
        Clears your name so you can enter it again. Your votes, RSVPs, and notes
        stay.
      </p>
      <button className="ghost" onClick={click}>
        {label}
      </button>
    </div>
  );
}
