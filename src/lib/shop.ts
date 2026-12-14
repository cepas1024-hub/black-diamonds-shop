import { and, desc, eq, gt, ilike, or, sql } from "drizzle-orm";
import { db, hasDatabase } from "@/db";
import { presence, products } from "@/db/schema";

export const DISCORD_URL =
  process.env.NEXT_PUBLIC_DISCORD_URL || "https://discord.gg/";

export const CATEGORIES = [
  { key: "plugins", label: "Plugins", tagline: "High Quality & Optimized", image: "/images/p-plugins.jpg" },
  { key: "maps", label: "Maps", tagline: "Unique & Beautiful", image: "/images/p-maps.jpg" },
  { key: "configs", label: "Configs", tagline: "Optimized & Ready", image: "/images/p-configs.jpg" },
  { key: "skript", label: "Skript", tagline: "Powerful & Useful", image: "/images/p-scripts.jpg" },
  { key: "models", label: "Models", tagline: "Custom 3D Models", image: "/images/p-models.jpg" },
] as const;

export function categoryLabel(key: string) {
  return CATEGORIES.find((c) => c.key === key)?.label ?? key;
}

export function money(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

const SEED = [
  { slug: "economy-pro", name: "EconomyPro Plugin", category: "plugins", tagline: "Complete server economy with shops, bank & jobs", description: "A fully featured economy suite for Spigot/Paper 1.20+. Includes player shops, a bank system, jobs, leaderboards and a clean GUI. Optimized for large servers with async storage.", priceCents: 249, image: "/images/p-plugins.jpg", version: "2.4.1", bestSeller: true },
  { slug: "custom-crates", name: "Crates & Keys Plugin", category: "plugins", tagline: "Animated crates with fully configurable rewards", description: "Create unlimited crates with animations, hologram support and per-key rewards. Works with Vault and PlaceholderAPI.", priceCents: 349, image: "/images/p-plugins.jpg", version: "1.8.0", bestSeller: false },
  { slug: "floating-isles-lobby", name: "Floating Isles Lobby Map", category: "maps", tagline: "Stunning sky-island hub with waterfalls", description: "A hand-built 300x300 lobby map featuring floating islands, waterfalls and a central spawn plaza. Includes world download, schematics and preview screenshots.", priceCents: 199, image: "/images/p-maps.jpg", version: "1.0.0", bestSeller: false },
  { slug: "skyblock-spawn", name: "Skyblock Spawn Pack", category: "maps", tagline: "Ready-to-use spawn + starter island", description: "Modern spawn area and 3 starter island designs ready for any Skyblock server.", priceCents: 299, image: "/images/p-maps.jpg", version: "1.2.0", bestSeller: false },
  { slug: "paper-optimized-configs", name: "Paper Optimized Configs", category: "configs", tagline: "Boost TPS with tuned server configs", description: "Battle-tested paper-global.yml, paper-world, spigot.yml, bukkit.yml and server.properties tuned for 50–300 players, with a guide explaining every change.", priceCents: 149, image: "/images/p-configs.jpg", version: "3.0.0", bestSeller: false },
  { slug: "essentials-config-pack", name: "Essentials Config Pack", category: "configs", tagline: "Pre-configured chat, kits, warps & more", description: "Polished EssentialsX, LuckPerms and TAB configuration with ranks, kits and chat formatting ready to drop in.", priceCents: 199, image: "/images/p-configs.jpg", version: "1.5.0", bestSeller: false },
  { slug: "skript-starter-bundle", name: "Skript Starter Bundle", category: "skript", tagline: "20+ useful scripts for any server", description: "A bundle of over 20 clean, commented Skript scripts: daily rewards, warps, custom commands, scoreboards, auction house and more.", priceCents: 149, image: "/images/p-scripts.jpg", version: "1.1.0", bestSeller: false },
  { slug: "skript-quests", name: "Skript Quest System", category: "skript", tagline: "Fully configurable quest engine", description: "Create quests with objectives, rewards and a GUI journal using only Skript. No extra plugins required besides skript-gui.", priceCents: 249, image: "/images/p-scripts.jpg", version: "2.0.0", bestSeller: false },
  { slug: "diamond-weapons-models", name: "Diamond Weapons Model Pack", category: "models", tagline: "20 custom 3D weapon models", description: "A set of 20 custom Blockbench models with resource pack textures for ItemsAdder / Oraxen / CustomModelData.", priceCents: 399, image: "/images/p-models.jpg", version: "1.0.0", bestSeller: false },
];

let seeded = false;
export async function ensureSeed() {
  if (seeded) return;
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(products);
  if (count === 0) {
    await db.insert(products).values(SEED).onConflictDoNothing();
  }
  seeded = true;
}

/** Demo catalog used when no DATABASE_URL is configured yet, so the UI still renders. */
export type DemoProduct = Product & { isDemo: true };

export function demoProducts(): DemoProduct[] {
  return SEED.map((p, i) => ({
    ...p,
    id: -(i + 1),
    downloadUrl: null,
    featured: true,
    active: true,
    sales: [420, 180, 96, 140, 310, 88, 205, 132, 74][i] ?? 0,
    createdAt: new Date(Date.now() - i * 86_400_000),
    isDemo: true as const,
  })) as unknown as DemoProduct[];
}

export async function listProducts(opts: { category?: string; q?: string; sort?: string } = {}) {
  if (!hasDatabase()) {
    let all = demoProducts();
    if (opts.category) all = all.filter((p) => p.category === opts.category);
    if (opts.q) {
      const q = opts.q.toLowerCase();
      all = all.filter(
        (p) => p.name.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q),
      );
    }
    if (opts.sort === "price-asc") all.sort((a, b) => a.priceCents - b.priceCents);
    else if (opts.sort === "price-desc") all.sort((a, b) => b.priceCents - a.priceCents);
    else if (opts.sort === "popular") all.sort((a, b) => b.sales - a.sales);
    return all;
  }
  await ensureSeed();
  const conds = [eq(products.active, true)];
  if (opts.category) conds.push(eq(products.category, opts.category));
  if (opts.q) {
    const like = `%${opts.q.replace(/[%_]/g, "")}%`;
    conds.push(or(ilike(products.name, like), ilike(products.tagline, like))!);
  }
  const order =
    opts.sort === "price-asc"
      ? products.priceCents
      : opts.sort === "price-desc"
        ? desc(products.priceCents)
        : opts.sort === "popular"
          ? desc(products.sales)
          : desc(products.createdAt);
  return db.select().from(products).where(and(...conds)).orderBy(order);
}

export async function onlineCount() {
  if (!hasDatabase()) return 0;
  const since = new Date(Date.now() - 2 * 60_000);
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(presence)
    .where(gt(presence.lastSeen, since));
  return count;
}

export type Product = typeof products.$inferSelect;
