export async function onRequestPost(context: any) {
  const db = context.env.DB;
  const { month, when_ts, place } = await context.request.json();
  if (!month) {
    return Response.json({ error: "month required" }, { status: 400 });
  }
  await db
    .prepare("UPDATE months SET when_ts = ?, place = ? WHERE id = ?")
    .bind(when_ts ?? null, place ?? "", month)
    .run();
  return Response.json({ ok: true });
}
