import Link from "next/link";
import { categoryLabel, money, type Product } from "@/lib/shop";
import { ArrowIcon } from "./Icons";

export default function ProductCard({ p }: { p: Product }) {
  return (
    <Link
      href={`/shop/${p.slug}`}
      className="panel panel-hover group relative flex h-full flex-col overflow-hidden"
    >
      {p.bestSeller && (
        <span className="absolute right-0 top-0 z-10 rounded-bl-lg bg-gradient-to-b from-amber-200 to-amber-500 px-3 py-1 text-[11px] font-black uppercase text-black shadow-[0_0_14px_rgba(251,191,36,0.6)]">
          Best Seller
        </span>
      )}
      <div className="relative aspect-[4/3] overflow-hidden bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={p.image}
          alt={p.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-2 top-2 rounded bg-black/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
          {categoryLabel(p.category)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="font-extrabold leading-tight text-white">{p.name}</h3>
        <p className="text-sm text-slate-300">{p.tagline}</p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="flex items-center gap-2 text-lg font-black text-cyan-300">
            <span className="gem" style={{ width: 9, height: 9 }} />
            {money(p.priceCents)}
          </span>
          <span className="btn-cyan btn-sm">
            View <ArrowIcon className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
