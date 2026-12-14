"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export default function FeaturedCarousel({ children, count }: { children: ReactNode[]; count: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const scrollToIndex = useCallback((i: number) => {
    const el = ref.current;
    if (!el) return;
    const child = el.children[Math.max(0, Math.min(i, count - 1))] as HTMLElement | undefined;
    if (child) el.scrollTo({ left: child.offsetLeft - el.offsetLeft - 4, behavior: "smooth" });
  }, [count]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const w = (el.children[0] as HTMLElement | undefined)?.offsetWidth ?? 1;
      setActive(Math.round(el.scrollLeft / (w + 16)));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const step = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    if (dir > 0 && atEnd) return scrollToIndex(0);
    if (dir < 0 && el.scrollLeft <= 4) return scrollToIndex(count - 1);
    scrollToIndex(active + dir);
  };

  return (
    <div className="relative">
      <button onClick={() => step(-1)} aria-label="Previous" className="absolute -left-2 top-1/2 z-10 grid h-12 w-9 -translate-y-1/2 place-items-center rounded-lg border border-cyan-400 bg-[#041022] text-2xl text-cyan-300 shadow-[0_0_14px_rgba(34,211,238,0.5)] hover:bg-cyan-400/20 md:-left-5">
        ‹
      </button>
      <div ref={ref} className="scroll-hide flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 py-2">
        {children.map((c, i) => (
          <div key={i} className="w-[220px] shrink-0 snap-start sm:w-[240px]">
            {c}
          </div>
        ))}
      </div>
      <button onClick={() => step(1)} aria-label="Next" className="absolute -right-2 top-1/2 z-10 grid h-12 w-9 -translate-y-1/2 place-items-center rounded-lg border border-cyan-400 bg-[#041022] text-2xl text-cyan-300 shadow-[0_0_14px_rgba(34,211,238,0.5)] hover:bg-cyan-400/20 md:-right-5">
        ›
      </button>
      <div className="mt-3 flex justify-center gap-2">
        {Array.from({ length: Math.min(count, 6) }).map((_, i) => (
          <button
            key={i}
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => scrollToIndex(i)}
            className={`h-2.5 w-2.5 rounded-full ${i === Math.min(active, 5) ? "bg-cyan-300 shadow-[0_0_8px_#22d3ee]" : "bg-slate-600"}`}
          />
        ))}
      </div>
    </div>
  );
}
