import type Link from "next/link";
import { LocalLink } from "@/i18n/provider";
import type { ButtonHTMLAttributes, ComponentProps, HTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/core/cn";
import { Icon, type UiIcon } from "./icon";

/* ── Button ─────────────────────────────────────────────────────────── */
type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-grad shadow-[0_10px_26px_-10px_var(--accent),inset_0_1px_0_rgb(255_255_255/0.28)] hover:-translate-y-px hover:shadow-[0_16px_34px_-12px_var(--accent),inset_0_1px_0_rgb(255_255_255/0.35)] hover:brightness-110 active:translate-y-0 active:brightness-95",
  secondary: "glass text-fg hover:-translate-y-px hover:bg-[var(--glass-strong)]",
  ghost: "text-muted hover:text-fg hover:bg-accent-soft",
  danger: "bg-danger text-white hover:brightness-110",
};
const SIZES: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm gap-1.5 rounded-full",
  md: "h-11 px-5 text-sm gap-2 rounded-full",
  lg: "h-12 px-7 text-base gap-2 rounded-full",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra?: string) {
  return cn(
    "inline-flex select-none items-center justify-center font-medium whitespace-nowrap transition duration-150 disabled:pointer-events-none disabled:opacity-50",
    VARIANTS[variant],
    // Buttons with a visible surface collect snow while it's snowing (see globals.css).
    (variant === "primary" || variant === "secondary") && "snow-cap",
    SIZES[size],
    extra,
  );
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  loading,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; icon?: UiIcon; loading?: boolean }) {
  return (
    <button type="button" className={buttonClass(variant, size, className)} disabled={loading || rest.disabled} aria-busy={loading || undefined} {...rest}>
      {loading ? <Icon name="spinner" className="size-4 animate-spin" /> : icon ? <Icon name={icon} className="size-4" /> : null}
      {children}
    </button>
  );
}

export function LinkButton({ variant = "primary", size = "md", className, ...rest }: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  const { href, ...others } = rest;
  return <LocalLink href={typeof href === "string" ? href : String(href)} className={buttonClass(variant, size, className)} {...others} />;
}

/* ── Surfaces ───────────────────────────────────────────────────────── */
export function GlassCard({ className, strong, ...rest }: HTMLAttributes<HTMLDivElement> & { strong?: boolean }) {
  return <div className={cn(strong ? "glass-strong" : "glass", "snow-roof rounded-[var(--radius)]", className)} {...rest} />;
}

export function Badge({ tone = "neutral", children, className }: { tone?: "neutral" | "accent" | "success" | "warning" | "danger"; children: ReactNode; className?: string }) {
  const tones = {
    neutral: "bg-accent-soft/60 text-muted border-transparent",
    accent: "bg-accent-soft text-accent border-transparent",
    success: "bg-[color-mix(in_oklab,var(--success)_14%,transparent)] text-success border-transparent",
    warning: "bg-[color-mix(in_oklab,var(--warning)_16%,transparent)] text-warning border-transparent",
    danger: "bg-[color-mix(in_oklab,var(--danger)_14%,transparent)] text-danger border-transparent",
  } as const;
  return <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase", tones[tone], className)}>{children}</span>;
}

/* ── Status messages (empty / error / success / info) ───────────────── */
export function Notice({ tone = "info", title, children, className }: { tone?: "info" | "success" | "warning" | "error"; title?: string; children?: ReactNode; className?: string }) {
  const map = {
    info: { icon: "info" as const, color: "text-accent" },
    success: { icon: "check" as const, color: "text-success" },
    warning: { icon: "alert" as const, color: "text-warning" },
    error: { icon: "alert" as const, color: "text-danger" },
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("glass flex gap-3 rounded-2xl p-4 text-sm animate-fade-up", className)}>
      <Icon name={map.icon} className={cn("mt-0.5 size-5 shrink-0", map.color)} />
      <div className="min-w-0 space-y-1">
        {title && <p className="font-medium text-fg">{title}</p>}
        {children && <div className="text-muted">{children}</div>}
      </div>
    </div>
  );
}

export function Progress({ value, label }: { value: number; label?: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className="space-y-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={label ?? "Progress"}>
      {label && (
        <div className="flex justify-between text-xs text-muted">
          <span>{label}</span>
          <span className="tabular-nums">{pct}%</span>
        </div>
      )}
      <div className="h-1.5 overflow-hidden rounded-full bg-accent-soft">
        <div className="h-full rounded-full bg-grad transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/* ── Form fields ────────────────────────────────────────────────────── */
const fieldBase =
  "w-full rounded-2xl bg-[var(--glass-a)] backdrop-blur-xl shadow-[inset_0_1px_0.5px_var(--glass-highlight),inset_0_0_0_0.5px_var(--glass-edge)] px-4 text-sm text-fg placeholder:text-subtle transition focus:outline-none focus:ring-2 focus:ring-[var(--ring)]";

export function Field({ label, hint, htmlFor, children }: { label: string; hint?: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-fg">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-subtle">{hint}</p>}
    </div>
  );
}

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldBase, "h-11", className)} {...rest} />;
}

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldBase, "min-h-28 py-3 leading-relaxed", className)} {...rest} />;
}

export { Select } from "./select";

/** Accessible segmented control (radio group). */
export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-full bg-[var(--line)] p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "min-h-9 rounded-xl px-3 text-sm font-medium transition",
            value === o.value ? "bg-grad shadow-sm" : "text-muted hover:text-fg",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, description, className }: { eyebrow?: string; title: string; description?: string; className?: string }) {
  return (
    <div className={cn("max-w-2xl space-y-2", className)}>
      {eyebrow && <p className="text-grad-accent inline-block text-xs font-bold tracking-[0.16em] uppercase">{eyebrow}</p>}
      <h2 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
      {description && <p className="text-muted">{description}</p>}
    </div>
  );
}
