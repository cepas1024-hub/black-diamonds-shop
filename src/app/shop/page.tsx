import Link from "next/link";
import { CATEGORIES, listProducts } from "@/lib/shop";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export const metadata = { title: "Shop — Black Diamonds Shop" };

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const category = CATEGORIES.some((c) => c.key === sp.category) ? sp.category : undefined;
  const items = await listProducts({ category, q: sp.q?.trim(), sort: sp.sort });

  const chip = (active: boolean) =>
    `rounded-lg border px-4 py-2 text-sm font-bold uppercase tracking-wide transition ${
      active
        ? "border-amber-300 bg-amber-400/20 text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.3)]"
        : "border-cyan-400/40 text-cyan-200 hover:bg-cyan-400/10"
    }`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="section-title mb-2 text-3xl">
        <span className="gem" /> Shop <span className="gem" />
      </h1>
      <p className="mb-8 text-center text-slate-300">Premium files for your Minecraft server — delivered instantly.</p>

      <form className="panel mb-6 flex flex-wrap items-center gap-3 p-4" action="/shop">
        {category && <input type="hidden" name="category" value={category} />}
        <input name="q" defaultValue={sp.q ?? ""} placeholder="Search products…" className="input min-w-[200px] flex-1" />
        <select name="sort" defaultValue={sp.sort ?? ""} className="input w-auto">
          <option value="">Newest</option>
          <option value="popular">Most popular</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
        <button className="btn-cyan" type="submit">Search</button>
      </form>

      <div className="mb-8 flex flex-wrap gap-2">
        <Link href="/shop" className={chip(!category)}>All</Link>
        {CATEGORIES.map((c) => (
          <Link key={c.key} href={`/shop?category=${c.key}`} className={chip(category === c.key)}>
            {c.label}
          </Link>
        ))}
      </div>

      {items.length ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      ) : (
        <div className="panel p-10 text-center text-slate-300">No products match your search.</div>
      )}
    </div>
  );
}
