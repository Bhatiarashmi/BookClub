export async function onRequestPost(context: any) {
  const db = context.env.DB;
  const { month, uid, text } = await context.request.json();
  if (!month || !uid) {
    return Response.json({ error: "month and uid required" }, { status: 400 });
  }
  const id = `${month}_${uid}`;
  await db
    .prepare(
      "INSERT OR REPLACE INTO dishes (id, month, uid, text) VALUES (?, ?, ?, ?)"
    )
    .bind(id, month, uid, text ?? "")
    .run();
  return Response.json({ ok: true });
}
