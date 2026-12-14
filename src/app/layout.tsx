import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PresenceBeacon from "@/components/PresenceBeacon";

export const metadata: Metadata = {
  title: "Black Diamonds Shop — Premium Minecraft Digital Marketplace",
  description:
    "Premium Minecraft plugins, maps, configs, models and Skript scripts. Cheap prices, quality products, instant delivery.",
  icons: { icon: "/images/logo.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Navbar />
        <main>{children}</main>
        <Footer />
        <PresenceBeacon />
      </body>
    </html>
  );
}
