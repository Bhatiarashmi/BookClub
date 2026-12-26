export async function onRequestPost(context: any) {
  const db = context.env.DB;
  const { month, uid, status } = await context.request.json();
  if (!month || !uid || !status) {
    return Response.json(
      { error: "month, uid and status required" },
      { status: 400 }
    );
  }
  const id = `${month}_${uid}`;
  await db
    .prepare(
      "INSERT OR REPLACE INTO rsvps (id, month, uid, status) VALUES (?, ?, ?, ?)"
    )
    .bind(id, month, uid, status)
    .run();
  return Response.json({ ok: true });
}
