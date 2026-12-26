"use client";

import { useState } from "react";
import { nameOf } from "@/lib/utils";
import type { Dish, Member } from "@/types";

export default function DishCard({
  month,
  dishes,
  members,
  uid,
  onSave,
}: {
  month: string;
  dishes: Dish[];
  members: Member[];
  uid: string;
  onSave: (text: string) => Promise<void>;
}) {
  const mine = dishes.find((d) => d.month === month && d.uid === uid);
  const [value, setValue] = useState(mine?.text ?? "");
  const list = dishes.filter((d) => d.month === month && d.text);

  async function save() {
    await onSave(value);
  }

  return (
    <div className="card">
      <h2>What we’re bringing</h2>
      <p className="sub">
        Type in what you’re planning to bring so we don’t all show up with the
        same thing.
      </p>
      <ul>
        {list.length ? (
          list.map((d) => (
            <li key={d.id}>
              <span>{d.text}</span>
              <span className="tag">{nameOf(d.uid, members)}</span>
            </li>
          ))
        ) : (
          <li className="empty">Nothing yet</li>
        )}
      </ul>
      <div className="row">
        <input
          placeholder="e.g. mango lassi, chana masala"
          maxLength={80}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button onClick={save}>Save</button>
      </div>
    </div>
  );
}
