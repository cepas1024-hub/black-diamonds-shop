import Link from "next/link";
import { DISCORD_URL } from "@/lib/shop";
import { BoltIcon, DiscordIcon, HeadsetIcon, ShieldIcon, StarIcon } from "@/components/Icons";

export const metadata = { title: "About — Black Diamonds Shop" };

const faq = [
  ["How do I receive my files?", "Right after checkout your order page shows a license key and a download button for every product."],
  ["What can I buy?", "Plugins, maps, server configs, 3D models and Skript scripts — all made for Minecraft server owners."],
  ["How do reward points work?", "You earn 10 points per $1 spent, plus a daily bonus. Spend points on single-use discount coupons."],
  ["Something is wrong with my order", "Open a support ticket from the Tickets page or ask on our Discord and we will sort it out."],
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo.png" alt="Black Diamonds Shop" className="floaty mx-auto h-48 w-48 object-contain drop-shadow-[0_0_25px_rgba(34,211,238,0.5)]" />
        <h1 className="section-title mt-2 text-3xl"><span className="gem" /> About us <span className="gem" /></h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-200">
          Black Diamonds Shop is a premium Minecraft digital marketplace. Our mission is simple: get you{" "}
          <b className="text-cyan-300">quality files for cheap</b>, so you can build the server you dream of — without breaking the bank.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {[
          { Icon: ShieldIcon, t: "Secure transactions", d: "Accounts are protected with hashed passwords and every purchase gets its own license key." },
          { Icon: BoltIcon, t: "Instant delivery", d: "Your downloads unlock the moment your order completes." },
          { Icon: HeadsetIcon, t: "Professional support", d: "Ticket system and Discord community to help you whenever you need." },
          { Icon: StarIcon, t: "Rewards for loyalty", d: "Earn points on every purchase and turn them into discounts." },
        ].map(({ Icon, t, d }) => (
          <div key={t} className="panel p-5">
            <Icon className="mb-2 h-8 w-8 text-cyan-300" />
            <h3 className="font-extrabold">{t}</h3>
            <p className="text-sm text-slate-300">{d}</p>
          </div>
        ))}
      </div>

      <h2 className="section-title mb-4 mt-12 text-xl"><span className="gem" /> FAQ <span className="gem" /></h2>
      <div className="space-y-3">
        {faq.map(([q, a]) => (
          <details key={q} className="panel group p-4">
            <summary className="cursor-pointer font-bold text-cyan-200">{q}</summary>
            <p className="mt-2 text-slate-300">{a}</p>
          </details>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link href="/shop" className="btn-gold">Start shopping</Link>
        <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="btn-cyan">
          <DiscordIcon className="h-5 w-5" /> Join our Discord
        </a>
      </div>
    </div>
  );
}
