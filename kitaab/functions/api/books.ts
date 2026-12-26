export async function onRequestPost(context: any) {
  const db = context.env.DB;
  const { id, title, author, added_by, at } = await context.request.json();
  if (!id || !title) {
    return Response.json({ error: "id and title required" }, { status: 400 });
  }
  await db
    .prepare(
      "INSERT INTO books (id, title, author, added_by, at) VALUES (?, ?, ?, ?, ?)"
    )
    .bind(id, title, author ?? "", added_by ?? null, at ?? Date.now())
    .run();
  return Response.json({ ok: true });
}
