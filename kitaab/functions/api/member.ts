export async function onRequestPost(context: any) {
  const db = context.env.DB;
  const { id, name, joined, library } = await context.request.json();
  if (!id || !name) {
    return Response.json({ error: "id and name required" }, { status: 400 });
  }
  await db
    .prepare(
      "INSERT OR REPLACE INTO members (id, name, joined, library) VALUES (?, ?, ?, ?)"
    )
    .bind(id, name, joined ?? null, library ?? "")
    .run();
  return Response.json({ ok: true });
}

export async function onRequestDelete(context: any) {
  const db = context.env.DB;
  const { id } = await context.request.json();
  if (!id) {
    return Response.json({ error: "id required" }, { status: 400 });
  }
  await db.prepare("DELETE FROM members WHERE id = ?").bind(id).run();
  return Response.json({ ok: true });
}
