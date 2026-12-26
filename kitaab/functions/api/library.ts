export async function onRequestPost(context: any) {
  const db = context.env.DB;
  const { id, library } = await context.request.json();
  if (!id) {
    return Response.json({ error: "id required" }, { status: 400 });
  }
  await db
    .prepare("UPDATE members SET library = ? WHERE id = ?")
    .bind(library ?? "", id)
    .run();
  return Response.json({ ok: true });
}
