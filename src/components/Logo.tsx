import { cn } from "../utils/cn";

/** Chasely logo mark: a bold "C" with a dot (the client you are chasing). */
export const LogoMark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 40 40" className={cn("h-9 w-9", className)} role="img" aria-label="Chasely logo">
    <rect width="40" height="40" rx="10" fill="#4F46E5" />
    <path d="M27 14.5A9.5 9.5 0 1 0 27 25.5" fill="none" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" />
    <circle cx="29.5" cy="20" r="2.6" fill="#A5B4FC" />
  </svg>
);

const Logo = ({ className }: { className?: string }) => (
  <div className={cn("flex items-center gap-2.5", className)}>
    <LogoMark />
    <span className="text-lg font-semibold tracking-tight">Chasely</span>
  </div>
);

export default Logo;
