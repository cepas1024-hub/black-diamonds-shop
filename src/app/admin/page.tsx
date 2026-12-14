import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { orders, products, tickets, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { saveProduct, toggleProduct } from "@/lib/actions";
import { CATEGORIES, money } from "@/lib/shop";
import Link from "next/link";

export const dynamic = "force-dynamic";

function ProductForm({ p }: { p?: typeof products.$inferSelect }) {
  return (
    <form action={saveProduct} className="grid gap-3 sm:grid-cols-2">
      {p && <input type="hidden" name="id" value={p.id} />}
      <input name="name" className="input" placeholder="Name" defaultValue={p?.name} required />
      <select name="category" className="input" defaultValue={p?.category ?? "plugins"}>
        {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
      </select>
      <input name="tagline" className="input sm:col-span-2" placeholder="Short tagline" defaultValue={p?.tagline} />
      <textarea name="description" className="input min-h-24 sm:col-span-2" placeholder="Description" defaultValue={p?.description} />
      <input name="price" className="input" type="number" step="0.01" min="0" placeholder="Price (USD)" defaultValue={p ? (p.priceCents / 100).toFixed(2) : ""} required />
      <input name="version" className="input" placeholder="Version" defaultValue={p?.version ?? "1.0.0"} />
      <select name="image" className="input" defaultValue={p?.image ?? CATEGORIES[0].image}>
        {CATEGORIES.map((c) => <option key={c.image} value={c.image}>Image: {c.label}</option>)}
      </select>
      <input name="downloadUrl" className="input" placeholder="Download URL (optional)" defaultValue={p?.downloadUrl ?? ""} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="bestSeller" defaultChecked={p?.bestSeller} /> Best seller badge</label>
      <button className="btn-gold btn-sm sm:justify-self-end" type="submit">{p ? "Save changes" : "Add product"}</button>
    </form>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string; edit?: string }>;
}) {
  const sp = await searchParams;
  await requireAdmin();
  const all = await db.select().from(products).orderBy(desc(products.createdAt));
  const [stats] = await db
    .select({
      revenue: sql<number>`coalesce(sum(${orders.totalCents}),0)::int`,
      count: sql<number>`count(*)::int`,
    })
    .from(orders);
  const [{ u }] = await db.select({ u: sql<number>`count(*)::int` }).from(users);
  const [{ openT }] = await db
    .select({ openT: sql<number>`count(*)::int` })
    .from(tickets)
    .where(eq(tickets.status, "open"));
  const editing = sp.edit ? all.find((p) => p.id === Number(sp.edit)) : undefined;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="section-title mb-8 text-3xl"><span className="gem" /> Admin <span className="gem" /></h1>
      {sp.error && <p className="mb-4 rounded-lg border border-red-400/50 bg-red-950/50 px-4 py-2 text-red-200">{sp.error}</p>}
      {sp.notice && <p className="mb-4 rounded-lg border border-emerald-400/50 bg-emerald-950/50 px-4 py-2 text-emerald-200">{sp.notice}</p>}

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          ["Revenue", money(stats.revenue)],
          ["Orders", stats.count],
          ["Users", u],
          ["Open tickets", openT],
        ].map(([k, v]) => (
          <div key={k} className="panel p-4 text-center">
            <div className="text-xs uppercase tracking-widest text-slate-400">{k}</div>
            <div className="gold-text text-3xl font-black">{v}</div>
          </div>
        ))}
      </div>

      <div className="panel panel-gold mb-8 p-5">
        <h2 className="mb-3 font-display text-2xl uppercase">{editing ? `Edit: ${editing.name}` : "Add product"}</h2>
        <ProductForm key={editing?.id ?? "new"} p={editing} />
        {editing && <Link href="/admin" className="mt-3 inline-block text-sm text-cyan-300 underline">Cancel edit</Link>}
      </div>

      <div className="panel overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-cyan-400/30 text-xs uppercase tracking-widest text-slate-400">
            <tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Sales</th><th className="p-3">Status</th><th className="p-3" /></tr>
          </thead>
          <tbody>
            {all.map((p) => (
              <tr key={p.id} className="border-b border-cyan-400/10">
                <td className="p-3 font-bold">{p.name}</td>
                <td className="p-3">{p.category}</td>
                <td className="p-3">{money(p.priceCents)}</td>
                <td className="p-3">{p.sales}</td>
                <td className="p-3">{p.active ? <span className="text-emerald-300">Active</span> : <span className="text-slate-400">Hidden</span>}</td>
                <td className="flex gap-2 p-3">
                  <Link href={`/admin?edit=${p.id}`} className="btn-ghost btn-sm">Edit</Link>
                  <form action={toggleProduct}>
                    <input type="hidden" name="id" value={p.id} />
                    <button className="btn-ghost btn-sm" type="submit">{p.active ? "Hide" : "Show"}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-slate-400">
        Tickets are answered from the <Link href="/tickets" className="text-cyan-300 underline">Tickets</Link> page (admins see all tickets).
      </p>
    </div>
  );
}
