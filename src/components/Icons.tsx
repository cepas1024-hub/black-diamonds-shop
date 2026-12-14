import type { ReactNode } from "react";

type P = { className?: string };
const base = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const make = (children: ReactNode) =>
  function Icon({ className }: P) {
    return (
      <svg {...base} className={className} aria-hidden="true">
        {children}
      </svg>
    );
  };

export const HomeIcon = make(<><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></>);
export const CartIcon = make(<><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l2.7 12.4a2 2 0 002 1.6h8a2 2 0 002-1.5L21 8H6" /></>);
export const TicketIcon = make(<><path d="M3 9a2 2 0 002-2V5h14v2a2 2 0 000 4v0a2 2 0 000 4v4H5v-2a2 2 0 00-2-2z" transform="translate(0 -1)" /><path d="M13 5v14" strokeDasharray="2 2" /></>);
export const GiftIcon = make(<><rect x="3" y="8" width="18" height="4" /><path d="M12 8v13M5 12v9h14v-9" /><path d="M7.5 8a2.5 2.5 0 110-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 110 5" /></>);
export const InfoIcon = make(<><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.01" /></>);
export const ArrowIcon = make(<><path d="M5 12h14M13 6l6 6-6 6" /></>);
export const ShieldIcon = make(<><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M8.5 12l2.5 2.5L16 9.5" /></>);
export const BoltIcon = make(<><path d="M13 2L4 14h7l-1 8 9-12h-7z" /></>);
export const HeadsetIcon = make(<><path d="M4 14v-2a8 8 0 0116 0v2" /><rect x="3" y="14" width="4" height="6" rx="1" /><rect x="17" y="14" width="4" height="6" rx="1" /><path d="M19 20c0 1.5-2 2-5 2" /></>);
export const StarIcon = make(<><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></>);
export const SearchIcon = make(<><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>);
export const DownloadIcon = make(<><path d="M12 3v12M7 10l5 5 5-5M4 21h16" /></>);
export const TrashIcon = make(<><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></>);

export function DiscordIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.3 4.4A19.8 19.8 0 0015.4 3l-.2.4a18 18 0 014.4 1.4 15 15 0 00-15.2 0A18 18 0 018.8 3.4L8.6 3a19.8 19.8 0 00-4.9 1.4C.6 9 0 13.5.3 18a19.9 19.9 0 006 3l1.3-2.1a13 13 0 01-2-1l.5-.4a14.2 14.2 0 0012.2 0l.5.4a13 13 0 01-2 1L18 21a19.8 19.8 0 006-3c.4-5.2-.7-9.700-3.700-13.600zM8.500 15.300c-1.200 0-2.100-1.100-2.100-2.400s.9-2.400 2.100-2.400 2.100 1.100 2.100 2.400-.9 2.400-2.100 2.400zm7 0c-1.200 0-2.100-1.100-2.100-2.400s.9-2.400 2.100-2.400 2.100 1.100 2.100 2.400-.9 2.400-2.100 2.400z" />
    </svg>
  );
}
