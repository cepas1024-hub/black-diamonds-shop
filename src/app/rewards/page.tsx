import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { coupons, users } from "@/db/schema";
import { getUser } from "@/lib/auth";
import { claimDaily, redeemReward } from "@/lib/actions";
import { DAILY_POINTS, REWARDS } from "@/lib/rewards";
import { GiftIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

export default async function RewardsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const sp = await searchParams;
  const session = await getUser();
  const user = session ? (await db.select().from(users).where(eq(users.id, session.id)))[0] : null;
  const myCoupons = user
    ? await db.select().from(coupons).where(eq(coupons.userId, user.id)).orderBy(desc(coupons.createdAt))
    : [];
  const nextClaim = user?.lastDailyClaim ? new Date(user.lastDailyClaim.getTime() + 86400_000) : null;
  const canClaim = !nextClaim || nextClaim <= new Date();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="section-title mb-2 text-3xl"><span className="gem" /> Rewards <span className="gem" /></h1>
      <p className="mb-8 text-center text-slate-300">
        Earn <b className="text-amber-300">10 points per $1</b> spent, claim a daily bonus, and trade points for discount coupons.
      </p>
      {sp.error && <p className="mb-4 rounded-lg border border-red-400/50 bg-red-950/50 px-4 py-2 text-red-200">{sp.error}</p>}
      {sp.notice && <p className="mb-4 rounded-lg border border-emerald-400/50 bg-emerald-950/50 px-4 py-2 text-emerald-200">{sp.notice}</p>}

      {!user ? (
        <div className="panel p-10 text-center">
          <GiftIcon className="mx-auto mb-3 h-12 w-12 text-amber-300" />
          <p className="mb-4">Create a free account to start earning rewards — new members get 50 bonus points!</p>
          <div className="flex justify-center gap-3">
            <Link href="/register?next=/rewards" className="btn-gold">Sign up</Link>
            <Link href="/login?next=/rewards" className="btn-ghost">Login</Link>
          </div>
        </div>
      ) : (
        <>
          <div className="panel panel-gold mb-8 grid items-center gap-4 p-6 sm:grid-cols-2">
            <div>
              <div className="text-sm uppercase tracking-widest text-slate-400">Your balance</div>
              <div className="gold-text text-5xl font-black">{user.points} <span className="text-xl">pts</span></div>
            </div>
            <div className="sm:text-right">
              <form action={claimDaily}>
                <button className="btn-gold" type="submit" disabled={!canClaim}>
                  <GiftIcon className="h-5 w-5" /> {canClaim ? `Claim daily +${DAILY_POINTS} pts` : "Daily claimed"}
                </button>
              </form>
              {!canClaim && nextClaim && (
                <p className="mt-2 text-xs text-slate-400">Next claim: {nextClaim.toLocaleString("en-US")}</p>
              )}
            </div>
          </div>

          <h2 className="mb-4 font-display text-2xl uppercase">Redeem points</h2>
          <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {REWARDS.map((r) => (
              <form key={r.key} action={redeemReward} className="panel flex flex-col p-5">
                <input type="hidden" name="key" value={r.key} />
                <div className="gold-text text-3xl font-black">{r.percent}%</div>
                <div className="font-bold">{r.title}</div>
                <p className="mb-4 mt-1 flex-1 text-sm text-slate-300">{r.desc}</p>
                <button className="btn-cyan btn-sm" type="submit" disabled={user.points < r.cost}>
                  {r.cost} pts
                </button>
              </form>
            ))}
          </div>

          <h2 className="mb-4 font-display text-2xl uppercase">My coupons</h2>
          {myCoupons.length === 0 ? (
            <p className="text-slate-400">No coupons yet.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {myCoupons.map((c) => (
                <div key={c.code} className={`panel flex items-center justify-between p-4 ${c.used ? "opacity-50" : ""}`}>
                  <div>
                    <div className="font-mono font-bold text-amber-300">{c.code}</div>
                    <div className="text-sm text-slate-300">{c.percentOff}% off • {c.used ? "used" : "available"}</div>
                  </div>
                  {!c.used && <Link href={`/cart?coupon=${c.code}`} className="btn-ghost btn-sm">Use</Link>}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
