import Link from "next/link";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { cartItems } from "@/db/schema";
import { getUser } from "@/lib/auth";
import { onlineCount } from "@/lib/shop";
import { logout } from "@/lib/actions";
import { CartIcon, GiftIcon, HomeIcon, InfoIcon, TicketIcon } from "./Icons";

const links = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/shop", label: "Shop", Icon: CartIcon },
  { href: "/tickets", label: "Tickets", Icon: TicketIcon },
  { href: "/rewards", label: "Rewards", Icon: GiftIcon },
  { href: "/about", label: "About", Icon: InfoIcon },
];

export default async function Navbar() {
  const [user, online] = await Promise.all([getUser(), onlineCount()]);
  let cartCount = 0;
  if (user) {
    const [r] = await db
      .select({ c: sql<number>`count(*)::int` })
      .from(cartItems)
      .where(eq(cartItems.userId, user.id));
    cartCount = r.c;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-cyan-400/30 bg-[#030812]/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2">
        <Link href="/" className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="Black Diamonds Shop" className="h-14 w-14 object-contain drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]" />
        </Link>

        <nav className="scroll-hide order-3 flex w-full gap-1 overflow-x-auto md:order-none md:w-auto md:flex-1 md:justify-center">
          {links.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-cyan-400/10 hover:text-cyan-300"
            >
              <Icon className="h-5 w-5 text-cyan-300" />
              {label}
            </Link>
          ))}
          {user?.role === "admin" && (
            <Link href="/admin" className="flex items-center rounded-lg px-3 py-2 text-sm font-bold text-amber-300 hover:bg-amber-400/10">
              Admin
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <div className="hidden items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-950/40 px-3 py-1.5 text-sm font-semibold sm:flex">
            <span className="pulse-dot h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            Online: {Math.max(online, 1)}
          </div>
          <Link href="/cart" className="relative rounded-lg border border-cyan-400/40 p-2 hover:bg-cyan-400/10" aria-label="Cart">
            <CartIcon className="h-5 w-5 text-cyan-300" />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-amber-400 px-1 text-xs font-black text-black">
                {cartCount}
              </span>
            )}
          </Link>
          {user ? (
            <div className="flex items-center gap-2">
              <Link href="/orders" className="flex items-center gap-2 rounded-lg border border-cyan-400/40 px-2.5 py-1.5 text-sm font-semibold hover:bg-cyan-400/10">
                <span className="grid h-7 w-7 place-items-center rounded bg-gradient-to-br from-amber-700 to-amber-900 text-xs font-black uppercase">
                  {user.username[0]}
                </span>
                <span className="hidden sm:block">
                  {user.username}
                  <span className="ml-2 text-xs text-amber-300">{user.points} pts</span>
                </span>
              </Link>
              <form action={logout}>
                <button className="btn-ghost btn-sm" type="submit">Logout</button>
              </form>
            </div>
          ) : (
            <>
              <Link href="/login" className="btn-ghost btn-sm">Login</Link>
              <Link href="/register" className="btn-gold btn-sm">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
