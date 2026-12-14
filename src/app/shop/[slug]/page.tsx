import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db, hasDatabase } from "@/db";
import { orderItems, orders, products } from "@/db/schema";
import { getUser } from "@/lib/auth";
import { addToCart } from "@/lib/actions";
import { categoryLabel, demoProducts, listProducts, money } from "@/lib/shop";
import ProductCard from "@/components/ProductCard";
import { BoltIcon, CartIcon, ShieldIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p] = hasDatabase()
    ? await db.select().from(products).where(and(eq(products.slug, slug), eq(products.active, true)))
    : demoProducts().filter((d) => d.slug === slug);
  if (!p) notFound();

  const user = await getUser();
  let owned = false;
  if (user && hasDatabase()) {
    const [o] = await db
      .select({ id: orderItems.id })
      .from(orderItems)
      .innerJoin(orders, eq(orders.id, orderItems.orderId))
      .where(and(eq(orders.userId, user.id), eq(orderItems.productId, p.id)))
      .limit(1);
    owned = !!o;
  }
  const related = (await listProducts({ category: p.category })).filter((x) => x.id !== p.id).slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/shop" className="text-sm text-cyan-300 hover:underline">← Back to shop</Link>
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div className="panel panel-gold relative overflow-hidden">
          {p.bestSeller && (
            <span className="absolute right-0 top-0 z-10 rounded-bl-lg bg-gradient-to-b from-amber-200 to-amber-500 px-3 py-1 text-xs font-black uppercase text-black">
              Best Seller
            </span>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.image} alt={p.name} className="aspect-square w-full object-cover" />
        </div>
        <div>
          <span className="rounded bg-cyan-400/15 px-2 py-1 text-xs font-bold uppercase tracking-widest text-cyan-300">
            {categoryLabel(p.category)}
          </span>
          <h1 className="font-display mt-3 text-4xl uppercase text-white">{p.name}</h1>
          <p className="mt-2 text-lg text-cyan-200">{p.tagline}</p>
          <div className="mt-5 flex items-center gap-4">
            <span className="gold-text text-4xl font-black">{money(p.priceCents)}</span>
            <span className="text-sm text-slate-400">v{p.version} • {p.sales} sold</span>
          </div>
          <p className="mt-5 whitespace-pre-line leading-relaxed text-slate-200">{p.description}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            {owned ? (
              <Link href="/orders" className="btn-cyan">You own this — view download</Link>
            ) : (
              <form action={addToCart}>
                <input type="hidden" name="productId" value={p.id} />
                <input type="hidden" name="back" value={`/shop/${p.slug}`} />
                <button className="btn-gold" type="submit">
                  <CartIcon className="h-5 w-5" /> Add to cart
                </button>
              </form>
            )}
          </div>

          <ul className="mt-6 space-y-2 text-sm text-slate-200">
            <li className="flex items-center gap-2"><BoltIcon className="h-5 w-5 text-cyan-300" /> Instant delivery after checkout</li>
            <li className="flex items-center gap-2"><ShieldIcon className="h-5 w-5 text-cyan-300" /> License key included with every order</li>
            <li className="flex items-center gap-2"><span className="gem" /> Earn {Math.floor(p.priceCents / 10)} reward points</li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-14">
          <h2 className="section-title mb-5 text-lg"><span className="gem" /> More {categoryLabel(p.category)} <span className="gem" /></h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((r) => <ProductCard key={r.id} p={r} />)}
          </div>
        </div>
      )}
    </div>
  );
}
