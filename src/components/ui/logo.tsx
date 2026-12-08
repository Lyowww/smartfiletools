import { LocalLink } from "@/i18n/provider";
import { cn } from "@/lib/core/cn";

/** The SmartFileTools mark: a solid accent tile with a page and two swap arrows (any file ⇄ any file). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-9 overflow-visible drop-shadow-[0_6px_14px_rgba(90,100,255,0.4)]", className)} aria-hidden>
      <defs><linearGradient id="sft-g" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#8b6cff" /><stop offset="0.6" stopColor="#4f7cff" /><stop offset="1" stopColor="#2aa9f2" /></linearGradient><linearGradient id="sft-gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.4" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
      <rect width="32" height="32" rx="9.5" fill="url(#sft-g)" />
      <rect width="32" height="16" rx="9.5" fill="url(#sft-gloss)" />
      <rect x="0.5" y="0.5" width="31" height="31" rx="9" fill="none" stroke="#fff" strokeOpacity="0.3" />
      <path d="M11.5 6.5H18l4.5 4.5v10.5a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M18 6.5V11h4.5" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12.6 15.2h6.4m0 0-1.9-1.9m1.9 1.9-1.9 1.9M19.4 19.6h-6.4m0 0 1.9-1.9m-1.9 1.9 1.9 1.9" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path className="sft-logo-snow" fill="#fff" d="M0 8C-1 2 4-3 10-2.4C13-4.6 20-4.6 23-2.2C29-3 33 2 32 8C30 10 29 5 26.5 5.5C24 6 24 10 21.5 9.5C19.5 9 20 4 16 4C12 4 12.5 6.5 10 7C7.500 7.500 8 3.500 5 4C2.5 4.5 2 10 0 8Z" />
    </svg>
  );
}

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <LocalLink href={href} className={cn("group flex items-center gap-2.5 rounded-xl font-semibold tracking-tight", className)} aria-label="SmartFileTools home">
      <LogoMark className="size-9 transition duration-300 group-hover:scale-105" />
      <span className="whitespace-nowrap text-[17px] leading-none">
        Smart<span className="text-grad-accent">FileTools</span>
      </span>
    </LocalLink>
  );
}
