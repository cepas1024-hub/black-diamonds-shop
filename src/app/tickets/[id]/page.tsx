import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { ticketMessages, tickets, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { replyTicket, setTicketStatus } from "@/lib/actions";

export const dynamic = "force-dynamic";

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tid = Number(id);
  if (!Number.isInteger(tid)) notFound();
  const user = await requireUser(`/tickets/${id}`);
  const [t] = await db.select().from(tickets).where(eq(tickets.id, tid));
  if (!t || (t.userId !== user.id && user.role !== "admin")) notFound();

  const msgs = await db
    .select({ m: ticketMessages, username: users.username })
    .from(ticketMessages)
    .innerJoin(users, eq(users.id, ticketMessages.userId))
    .where(eq(ticketMessages.ticketId, tid))
    .orderBy(asc(ticketMessages.createdAt));

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/tickets" className="text-sm text-cyan-300 hover:underline">← All tickets</Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl uppercase">#{t.id} · {t.subject}</h1>
        <span className="rounded bg-cyan-400/15 px-2 py-1 text-xs font-bold uppercase text-cyan-300">{t.status}</span>
      </div>

      <div className="mt-6 space-y-3">
        {msgs.map(({ m, username }) => (
          <div key={m.id} className={`panel p-4 ${m.isStaff ? "panel-gold ml-6" : "mr-6"}`}>
            <div className="mb-1 flex items-center gap-2 text-xs text-slate-400">
              <b className={m.isStaff ? "text-amber-300" : "text-cyan-300"}>{username}</b>
              {m.isStaff && <span className="rounded bg-amber-400/20 px-1.5 text-amber-300">STAFF</span>}
              <span>{m.createdAt.toLocaleString("en-US")}</span>
            </div>
            <p className="whitespace-pre-wrap">{m.body}</p>
          </div>
        ))}
      </div>

      {t.status !== "closed" ? (
        <form action={replyTicket} className="mt-6 space-y-3">
          <input type="hidden" name="ticketId" value={t.id} />
          <textarea name="body" className="input min-h-28" placeholder="Write a reply…" required maxLength={4000} />
          <div className="flex gap-3">
            <button className="btn-gold" type="submit">Send reply</button>
          </div>
        </form>
      ) : (
        <p className="mt-6 text-slate-400">This ticket is closed.</p>
      )}
      <form action={setTicketStatus} className="mt-3">
        <input type="hidden" name="ticketId" value={t.id} />
        <input type="hidden" name="status" value={t.status === "closed" ? "open" : "closed"} />
        <button className="btn-ghost btn-sm" type="submit">{t.status === "closed" ? "Reopen ticket" : "Close ticket"}</button>
      </form>
    </div>
  );
}
