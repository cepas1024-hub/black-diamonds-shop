"use client";

import { useEffect } from "react";

export default function PresenceBeacon() {
  useEffect(() => {
    let id = localStorage.getItem("bds_client");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("bds_client", id);
    }
    const ping = () => {
      if (document.visibilityState === "hidden") return;
      fetch("/api/presence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
        keepalive: true,
      }).catch(() => {});
    };
    ping();
    const t = setInterval(ping, 45_000);
    return () => clearInterval(t);
  }, []);
  return null;
}
