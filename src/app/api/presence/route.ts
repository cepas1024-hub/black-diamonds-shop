import { NextResponse } from "next/server";
import { lt } from "drizzle-orm";
import { db, hasDatabase } from "@/db";
import { presence } from "@/db/schema";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id.slice(0, 64) : "";
  if (!id) return NextResponse.json({ ok: false }, { status: 400 });
  if (!hasDatabase()) return NextResponse.json({ ok: true, demo: true });
  const now = new Date();
  await db
    .insert(presence)
    .values({ clientId: id, lastSeen: now })
    .onConflictDoUpdate({ target: presence.clientId, set: { lastSeen: now } });
  if (Math.random() < 0.05) {
    await db.delete(presence).where(lt(presence.lastSeen, new Date(Date.now() - 3600_000)));
  }
  return NextResponse.json({ ok: true });
}
