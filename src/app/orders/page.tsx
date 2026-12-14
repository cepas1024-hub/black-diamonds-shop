import Link from "next/link";
import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, products } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { money } from "@/lib/shop";
import { DownloadIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; notice?: string }>;
}) {
  const sp = await searchParams;
  const user = await requireUser("/orders");
  const myOrders = await db.select().from(orders).where(eq(orders.userId, user.id)).orderBy(desc(orders.createdAt));
  const items = myOrders.length
    ? await db
        .select({ i: orderItems, p: products })
        .from(orderItems)
        .innerJoin(products, eq(products.id, orderItems.productId))
        .where(inArray(orderItems.orderId, myOrders.map((o) => o.id)))
    : [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="section-title mb-8 text-3xl"><span className="gem" /> My Orders <span className="gem" /></h1>
      {sp.success && (
        <div className="mb-6 rounded-lg border border-emerald-400/50 bg-emerald-950/50 px-4 py-3 text-emerald-200">
          🎉 Order #{sp.success} complete! Your products are ready to download below.
        </div>
      )}
      {sp.notice && <div className="mb-6 rounded-lg border border-cyan-400/50 bg-cyan-950/40 px-4 py-3 text-cyan-100">{sp.notice}</div>}

      {myOrders.length === 0 ? (
        <div className="panel p-10 text-center">
          <p className="mb-4 text-slate-300">No orders yet.</p>
          <Link href="/shop" className="btn-gold">Start shopping</Link>
        </div>
      ) : (
        <div className="space-y-6">
          {myOrders.map((o) => (
            <div key={o.id} className="panel p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-cyan-400/20 pb-3">
                <div>
                  <span className="font-black text-white">Order #{o.id}</span>
                  <span className="ml-3 text-sm text-slate-400">{o.createdAt.toLocaleString("en-US")}</span>
                </div>
                <div className="text-sm">
                  <span className="mr-3 rounded bg-emerald-500/20 px-2 py-0.5 font-bold uppercase text-emerald-300">{o.status}</span>
                  <b className="text-cyan-300">{money(o.totalCents)}</b>
                  {o.discountCents > 0 && <span className="ml-2 text-emerald-300">(saved {money(o.discountCents)})</span>}
                  <span className="ml-3 text-amber-300">+{o.pointsEarned} pts</span>
                </div>
              </div>
              <ul className="space-y-3">
                {items.filter((x) => x.i.orderId === o.id).map(({ i, p }) => (
                  <li key={i.id} className="flex flex-wrap items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt="" className="h-14 w-14 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <Link href={`/shop/${p.slug}`} className="font-bold hover:text-cyan-300">{p.name}</Link>
                      <p className="font-mono text-xs text-amber-300">License: {i.licenseKey}</p>
                    </div>
                    <a href={`/api/download/${i.id}`} className="btn-cyan btn-sm">
                      <DownloadIcon className="h-4 w-4" /> Download
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
