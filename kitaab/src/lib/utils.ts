import type { Member, Month, Vote } from "@/types";

/** Current month key, e.g. "2026-12". */
export function monthKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** "2026-12" -> "December 2026". */
export function label(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export function nameOf(
  id: string | null | undefined,
  members: Member[]
): string {
  const m = members.find((x) => x.id === id);
  return m && m.name ? m.name : "A friend";
}

/** Count of votes per option for a given month. */
export function tally(
  votes: Vote[],
  month: string,
  opts: string[]
): Record<string, number> {
  const t: Record<string, number> = {};
  opts.forEach((o) => (t[o] = 0));
  votes
    .filter((v) => v.month === month)
    .forEach((v) => {
      const choices = v.choices ?? (v.choice ? [v.choice] : []);
      choices.forEach((c) => {
        if (t[c] != null) t[c]++;
      });
    });
  return t;
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function stamp(d: Date): string {
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(
    d.getHours()
  )}${pad(d.getMinutes())}00`;
}

/** [start, end] calendar stamps for a 2-hour meeting. */
export function spanOf(whenIso: string): [string, string] {
  const s = new Date(whenIso);
  const e = new Date(s.getTime() + 2 * 60 * 60 * 1000);
  return [stamp(s), stamp(e)];
}

export function fmtWhen(whenIso: string): string {
  return new Date(whenIso).toLocaleString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function gcalUrl(m: Month, hostName: string): string {
  const [s, e] = spanOf(m.when_ts ?? "");
  const text = encodeURIComponent(`Kitaab: ${m.title ?? ""}`);
  const dates = `${s}/${e}`;
  const details = encodeURIComponent(`Host: ${hostName}`);
  const location = encodeURIComponent(m.place ?? "");
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${dates}&details=${details}&location=${location}`;
}

function esc(t: string): string {
  return String(t ?? "")
    .replace(/[\\;,]/g, "\\$&")
    .replace(/\n/g, "\\n");
}

export function icsBlob(m: Month, hostName: string, key: string): Blob {
  const [s, e] = spanOf(m.when_ts ?? "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Kitaab//EN",
    "BEGIN:VEVENT",
    `UID:kitaab-${key}@kitaab`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
    `DTSTART:${s}`,
    `DTEND:${e}`,
    `SUMMARY:${esc(`Kitaab: ${m.title ?? ""}`)}`,
    `LOCATION:${esc(m.place ?? "")}`,
    `DESCRIPTION:${esc(`Host: ${hostName}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return new Blob([lines.join("\r\n")], { type: "text/calendar" });
}

export function downloadIcs(m: Month, hostName: string, key: string): void {
  const blob = icsBlob(m, hostName, key);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `kitaab-${key}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
