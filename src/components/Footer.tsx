import Link from "next/link";
import { DISCORD_URL } from "@/lib/shop";
import { DiscordIcon } from "./Icons";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-cyan-400/30 bg-[#030812]/90">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="" className="h-10 w-10 object-contain" />
          <span className="font-black uppercase tracking-wide text-amber-300">Black Diamonds Shop</span>
        </div>
        <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Shop smart. Play better.</p>
        <div className="flex items-center gap-4 text-sm text-slate-300">
          <Link href="/shop" className="hover:text-cyan-300">Shop</Link>
          <Link href="/tickets" className="hover:text-cyan-300">Support</Link>
          <Link href="/about" className="hover:text-cyan-300">About</Link>
          <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="text-cyan-300 hover:text-white" aria-label="Discord">
            <DiscordIcon className="h-6 w-6" />
          </a>
        </div>
      </div>
      <p className="pb-4 text-center text-xs text-slate-500">
        Not affiliated with Mojang AB or Microsoft. Minecraft is a trademark of Mojang Synergies AB.
      </p>
    </footer>
  );
}
