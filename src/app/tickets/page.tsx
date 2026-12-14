import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { tickets, users } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { createTicket } from "@/lib/actions";
import { DISCORD_URL } from "@/lib/shop";

export const dynamic = "force-dynamic";

const statusColor: Record<string, string> = {
  open: "bg-amber-500/20 text-amber-300",
  answered: "bg-emerald-500/20 text-emerald-300",
  closed: "bg-slate-500/20 text-slate-300",
};

export default async function TicketsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser("/tickets");
  const isAdmin = user.role === "admin";
  const rows = await db
    .select({ t: tickets, username: users.username })
    .from(tickets)
    .innerJoin(users, eq(users.id, tickets.userId))
    .where(isAdmin ? undefined : eq(tickets.userId, user.id))
    .orderBy(desc(tickets.updatedAt));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="section-title mb-2 text-3xl"><span className="gem" /> Support Tickets <span className="gem" /></h1>
      <p className="mb-8 text-center text-slate-300">
        Need help with an order? Open a ticket — or ask on our{" "}
        <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="text-cyan-300 underline">Discord</a>.
      </p>
      {sp.error && <p className="mb-4 rounded-lg border border-red-400/50 bg-red-950/50 px-4 py-2 text-red-200">{sp.error}</p>}

      <div className="grid gap-6 md:grid-cols-5">
        <form action={createTicket} className="panel panel-gold h-fit space-y-3 p-5 md:col-span-2">
          <h2 className="font-display text-2xl uppercase">New ticket</h2>
          <select name="category" className="input">
            <option value="general">General question</option>
            <option value="order">Order issue</option>
            <option value="download">Download problem</option>
            <option value="custom">Custom request</option>
          </select>
          <input name="subject" className="input" placeholder="Subject" required maxLength={160} />
          <textarea name="body" className="input min-h-32" placeholder="Describe your issue…" required maxLength={4000} />
          <button className="btn-gold w-full" type="submit">Open ticket</button>
        </form>

        <div className="space-y-3 md:col-span-3">
          <h2 className="font-display text-2xl uppercase">{isAdmin ? "All tickets" : "My tickets"}</h2>
          {rows.length === 0 && <div className="panel p-6 text-slate-300">No tickets yet.</div>}
          {rows.map(({ t, username }) => (
            <Link key={t.id} href={`/tickets/${t.id}`} className="panel panel-hover flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <div className="truncate font-bold">#{t.id} · {t.subject}</div>
                <div className="text-xs text-slate-400">
                  {isAdmin && <>{username} · </>}{t.category} · {t.updatedAt.toLocaleString("en-US")}
                </div>
              </div>
              <span className={`rounded px-2 py-0.5 text-xs font-bold uppercase ${statusColor[t.status] ?? ""}`}>{t.status}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
