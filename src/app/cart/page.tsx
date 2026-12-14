import Link from "next/link";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, products } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { checkout, removeFromCart } from "@/lib/actions";
import { findCoupon } from "@/lib/coupons";
import { money } from "@/lib/shop";
import { TrashIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

export default async function CartPage({
  searchParams,
}: {
  searchParams: Promise<{ coupon?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const user = await requireUser("/cart");
  const items = await db
    .select({ p: products })
    .from(cartItems)
    .innerJoin(products, eq(products.id, cartItems.productId))
    .where(and(eq(cartItems.userId, user.id), eq(products.active, true)));

  const code = (sp.coupon ?? "").trim().toUpperCase();
  const coupon = code ? await findCoupon(code, user.id) : null;
  const subtotal = items.reduce((s, i) => s + i.p.priceCents, 0);
  const discount = coupon ? Math.floor((subtotal * coupon.percentOff) / 100) : 0;
  const total = subtotal - discount;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="section-title mb-8 text-3xl"><span className="gem" /> Your Cart <span className="gem" /></h1>
      {sp.error && <p className="mb-4 rounded-lg border border-red-400/50 bg-red-950/50 px-4 py-2 text-red-200">{sp.error}</p>}

      {items.length === 0 ? (
        <div className="panel p-10 text-center">
          <p className="mb-4 text-slate-300">Your cart is empty.</p>
          <Link href="/shop" className="btn-gold">Browse the shop</Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          <div className="space-y-3 md:col-span-2">
            {items.map(({ p }) => (
              <div key={p.id} className="panel flex items-center gap-4 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt="" className="h-20 w-20 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <Link href={`/shop/${p.slug}`} className="font-extrabold hover:text-cyan-300">{p.name}</Link>
                  <p className="truncate text-sm text-slate-400">{p.tagline}</p>
                </div>
                <span className="font-black text-cyan-300">{money(p.priceCents)}</span>
                <form action={removeFromCart}>
                  <input type="hidden" name="productId" value={p.id} />
                  <button className="rounded-lg p-2 text-red-300 hover:bg-red-500/10" aria-label="Remove" type="submit">
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </form>
              </div>
            ))}
          </div>

          <aside className="panel panel-gold h-fit space-y-4 p-5">
            <h2 className="font-display text-2xl uppercase">Summary</h2>
            <form action="/cart" className="flex gap-2">
              <input name="coupon" defaultValue={code} placeholder="Coupon code" className="input" />
              <button className="btn-ghost btn-sm" type="submit">Apply</button>
            </form>
            {code && !coupon && <p className="text-sm text-red-300">Coupon invalid or already used.</p>}
            {coupon && <p className="text-sm text-emerald-300">Coupon applied: {coupon.percentOff}% off</p>}
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-300"><dt>Discount</dt><dd>−{money(discount)}</dd></div>
              )}
              <div className="flex justify-between border-t border-cyan-400/30 pt-2 text-lg font-black">
                <dt>Total</dt><dd className="gold-text">{money(total)}</dd>
              </div>
              <div className="text-xs text-slate-400">You&apos;ll earn {Math.floor(total / 10)} reward points.</div>
            </dl>
            <form action={checkout}>
              <input type="hidden" name="coupon" value={coupon ? coupon.code : ""} />
              <button className="btn-gold w-full" type="submit">Complete purchase</button>
            </form>
            <p className="text-xs text-slate-400">
              Demo checkout: no real card is charged. Orders are marked paid and delivered instantly.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
