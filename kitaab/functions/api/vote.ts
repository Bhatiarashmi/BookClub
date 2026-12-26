export async function onRequestPost(context: any) {
  const db = context.env.DB;
  const { month, uid, kind, choices, choice } = await context.request.json();
  if (!month || !uid || !kind) {
    return Response.json(
      { error: "month, uid and kind required" },
      { status: 400 }
    );
  }
  const id = `${month}_${kind}_${uid}`;
  await db
    .prepare(
      "INSERT OR REPLACE INTO votes (id, month, uid, kind, choices, choice) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .bind(
      id,
      month,
      uid,
      kind,
      choices ? JSON.stringify(choices) : null,
      choice ?? null
    )
    .run();
  return Response.json({ ok: true });
}
