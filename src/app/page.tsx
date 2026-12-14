import Link from "next/link";
import { DISCORD_URL, listProducts } from "@/lib/shop";
import ProductCard from "@/components/ProductCard";
import FeaturedCarousel from "@/components/FeaturedCarousel";
import {
  ArrowIcon,
  BoltIcon,
  CartIcon,
  DiscordIcon,
  GiftIcon,
  HeadsetIcon,
  InfoIcon,
  ShieldIcon,
  StarIcon,
  TicketIcon,
} from "@/components/Icons";

export const dynamic = "force-dynamic";

const quick = [
  { href: "/shop", title: "Shop", sub: "Browse Products", Icon: CartIcon, color: "text-cyan-300" },
  { href: "/tickets", title: "Tickets", sub: "Get Support", Icon: TicketIcon, color: "text-amber-300" },
  { href: "/rewards", title: "Rewards", sub: "Earn Rewards", Icon: GiftIcon, color: "text-amber-300" },
  { href: "/about", title: "About", sub: "Learn More", Icon: InfoIcon, color: "text-cyan-300" },
  { href: DISCORD_URL, title: "Discord", sub: "Join Community", Icon: DiscordIcon, color: "text-indigo-300", external: true },
];

const trust = [
  { Icon: ShieldIcon, t: "Secure", s: "Transactions", c: "text-cyan-300" },
  { Icon: BoltIcon, t: "Instant", s: "Delivery", c: "text-cyan-300" },
  { Icon: HeadsetIcon, t: "Professional", s: "Support", c: "text-cyan-300" },
  { Icon: StarIcon, t: "Trusted", s: "by Thousands", c: "text-cyan-300" },
];

export default async function Home() {
  const all = await listProducts({ sort: "popular" });
  const featured = all.filter((p) => p.featured).slice(0, 10);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-right opacity-70"
          style={{ backgroundImage: "url(/images/hero-castle.jpg)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#030812] via-[#030812]/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#030812] to-transparent" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-4 py-14 md:grid-cols-2 md:py-20">
          <div className="text-center md:text-left">
            <p className="mb-2 inline-block rounded border border-cyan-400/50 bg-[#041022] px-4 py-1 text-xs font-bold uppercase tracking-[0.4em] text-cyan-300">
              Welcome to
            </p>
            <h1 className="font-display text-6xl uppercase leading-[0.95] sm:text-7xl lg:text-8xl">
              <span className="gold-text block">Black</span>
              <span className="title-glow block">Diamonds</span>
              <span className="gold-text block text-5xl sm:text-6xl">Shop</span>
            </h1>
            <p className="mt-4 flex items-center justify-center gap-3 text-xs font-bold uppercase tracking-[0.3em] text-slate-200 md:justify-start">
              <span className="hidden h-px w-8 bg-amber-400 sm:block" />
              Premium Minecraft Digital Marketplace
              <span className="hidden h-px w-8 bg-amber-400 sm:block" />
            </p>
            <p className="mt-4 text-lg text-slate-100">
              Get premium <b className="text-cyan-300">files</b> for <b className="text-cyan-300">cheap</b>, but{" "}
              <b className="text-cyan-300">quality products</b>!
              <br />
              Plugins • Maps • Configs • Models • Skript and more!
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-4 md:justify-start">
              <Link href="/shop" className="btn-gold">
                <CartIcon className="h-5 w-5" /> Shop Now <ArrowIcon className="h-4 w-4" />
              </Link>
              <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="btn-cyan">
                <DiscordIcon className="h-5 w-5" /> Join our Discord
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK ACCESS */}
      <section className="mx-auto max-w-7xl px-4">
        <h2 className="section-title mb-5 text-xl">
          <span className="gem" /> Quick Access <span className="gem" />
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {quick.map(({ href, title, sub, Icon, color, external }) => {
            const inner = (
              <>
                <Icon className={`h-9 w-9 shrink-0 ${color}`} />
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold text-white">{title}</div>
                  <div className="text-xs text-slate-300">{sub}</div>
                </div>
                <ArrowIcon className="h-4 w-4 text-cyan-300" />
              </>
            );
            const cls = "panel panel-hover flex items-center gap-3 px-4 py-4";
            return external ? (
              <a key={title} href={href} target="_blank" rel="noreferrer" className={cls}>{inner}</a>
            ) : (
              <Link key={title} href={href} className={cls}>{inner}</Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED */}
      <section className="mx-auto mt-12 max-w-7xl px-4">
        <h2 className="section-title mb-5 text-xl">
          <span className="gem" /> Featured Products <span className="gem" />
        </h2>
        <div className="panel panel-gold px-6 py-5">
          {featured.length ? (
            <FeaturedCarousel count={featured.length}>
              {featured.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </FeaturedCarousel>
          ) : (
            <p className="py-8 text-center text-slate-300">No products yet — check back soon!</p>
          )}
        </div>
        <div className="mt-5 text-center">
          <Link href="/shop" className="btn-ghost">View all products <ArrowIcon className="h-4 w-4" /></Link>
        </div>
      </section>

      {/* TRUST + DISCORD */}
      <section className="mx-auto mt-12 grid max-w-7xl gap-4 px-4 lg:grid-cols-5">
        <div className="panel panel-gold grid grid-cols-2 gap-4 p-6 sm:grid-cols-4 lg:col-span-3">
          {trust.map(({ Icon, t, s, c }) => (
            <div key={t} className="flex flex-col items-center text-center">
              <Icon className={`mb-2 h-9 w-9 ${c}`} />
              <div className="font-extrabold">{t}</div>
              <div className="text-sm text-slate-300">{s}</div>
            </div>
          ))}
        </div>
        <div className="panel relative overflow-hidden p-6 lg:col-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/discord-hero.png" alt="" className="pointer-events-none absolute bottom-0 right-0 h-full max-w-[45%] object-cover object-top opacity-80 [mask-image:linear-gradient(to_left,black_40%,transparent)]" />
          <div className="relative flex max-w-[65%] items-start gap-3">
            <DiscordIcon className="h-14 w-14 shrink-0 text-indigo-400" />
            <div>
              <h3 className="font-display text-2xl uppercase">Join our Discord!</h3>
              <p className="mt-1 text-sm text-slate-200">Get updates, support, and exclusive deals!</p>
              <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="btn-cyan btn-sm mt-3">
                Join now <ArrowIcon className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
