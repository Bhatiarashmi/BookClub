// Kitaab monthly auto-draw.
// Runs on a cron trigger (2nd of each month) and draws the current month's
// book from the pile. This logic mirrors functions/api/draw.ts — keep in sync.

function currentMonthKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

async function drawForCurrentMonth(db: any) {
  const month = currentMonthKey();

  // Skip if this month is already drawn.
  const existing = await db
    .prepare("SELECT id FROM months WHERE id = ?")
    .bind(month)
    .first();
  if (existing) {
    return { skipped: true, reason: "already-drawn", month };
  }

  const usedRes = await db
    .prepare("SELECT book_id FROM months WHERE book_id IS NOT NULL")
    .all();
  const used = new Set((usedRes.results as any[]).map((r: any) => r.book_id));

  const booksRes = await db.prepare("SELECT * FROM books ORDER BY at ASC").all();
  const books = booksRes.results as any[];
  const pool = books.filter((b: any) => !used.has(b.id));
  if (!pool.length) {
    return { skipped: true, reason: "empty-pile", month };
  }

  const book = pool[Math.floor(Math.random() * pool.length)];

  const membersRes = await db
    .prepare("SELECT * FROM members ORDER BY joined ASC")
    .all();
  const members = membersRes.results as any[];
  const countRes = (await db
    .prepare("SELECT COUNT(*) AS c FROM months")
    .first()) as any;
  const host = members.length
    ? members[(countRes.c as number) % members.length].id
    : null;

  await db
    .prepare(
      "INSERT OR IGNORE INTO months (id, title, author, book_id, host, drawn_at) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .bind(month, book.title, book.author ?? "", book.id, host, Date.now())
    .run();

  return { drawn: true, month, title: book.title };
}

export default {
  async scheduled(_event: any, env: any, _ctx: any) {
    const result = await drawForCurrentMonth(env.DB);
    console.log("kitaab monthly draw:", JSON.stringify(result));
  },

  // Exposed so the draw can be triggered manually for testing.
  async fetch(_request: any, env: any) {
    const result = await drawForCurrentMonth(env.DB);
    return Response.json(result);
  },
};
