export async function onRequestPost(context: any) {
  const db = context.env.DB;
  const { month } = await context.request.json();
  if (!month) {
    return Response.json({ error: "month required" }, { status: 400 });
  }

  const usedRes = await db
    .prepare("SELECT book_id FROM months WHERE book_id IS NOT NULL")
    .all();
  const used = new Set((usedRes.results as any[]).map((r) => r.book_id));

  const booksRes = await db.prepare("SELECT * FROM books ORDER BY at ASC").all();
  const books = booksRes.results as any[];
  const pool = books.filter((b) => !used.has(b.id));
  if (!pool.length) {
    return Response.json(
      { error: "The book pile is empty. Add a few books first." },
      { status: 400 }
    );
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

  return Response.json({ ok: true });
}
