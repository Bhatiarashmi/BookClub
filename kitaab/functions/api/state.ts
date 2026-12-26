export async function onRequestGet(context: any) {
  const db = context.env.DB;
  const members = await db.prepare("SELECT * FROM members").all();
  const books = await db.prepare("SELECT * FROM books ORDER BY at ASC").all();
  const months = await db.prepare("SELECT * FROM months").all();
  const rsvps = await db.prepare("SELECT * FROM rsvps").all();
  const votesRaw = await db.prepare("SELECT * FROM votes").all();
  const dishes = await db.prepare("SELECT * FROM dishes").all();

  const votes = (votesRaw.results as any[]).map((v) => ({
    id: v.id,
    month: v.month,
    uid: v.uid,
    kind: v.kind,
    choices: v.choices ? JSON.parse(v.choices) : null,
    choice: v.choice ?? null,
  }));

  return Response.json({
    members: members.results,
    books: books.results,
    months: months.results,
    rsvps: rsvps.results,
    votes,
    dishes: dishes.results,
  });
}
