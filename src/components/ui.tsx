"use client";

import Link from "next/link";
import type {
  ComponentProps,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { AlertCircle, Loader2 } from "lucide-react";

import { STATUS_LABELS, STATUS_STYLES, initials, photoUrl } from "@/lib/format";
import type { ApplicationStatus } from "@/lib/types";

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

// =====================================================
// BOTONES
// =====================================================
type Variant = "primary" | "secondary" | "ghost" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-hover",
  secondary:
    "bg-surface text-ink border border-line-strong hover:bg-sunken shadow-[0_1px_0_rgba(0,0,0,0.03)]",
  ghost: "text-muted hover:bg-sunken hover:text-ink",
  danger: "bg-surface text-danger border border-line-strong hover:bg-danger-soft",
};

const SIZES = {
  sm: "h-8 px-3 text-[13px]",
  md: "h-9 px-3.5 text-sm",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  className,
  children,
  disabled,
  ...props
}: ComponentProps<"button"> & {
  variant?: Variant;
  size?: keyof typeof SIZES;
  loading?: boolean;
}) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={cx(
        "inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: keyof typeof SIZES }) {
  return (
    <Link
      {...props}
      className={cx(
        "inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
    />
  );
}

// =====================================================
// ESTRUCTURA
// =====================================================
/** Título de página en serif, con acciones a la derecha. */
export function PageHeader({
  title,
  description,
  actions,
  back,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  back?: ReactNode;
}) {
  return (
    <header className="mb-7">
      {back && <div className="mb-3">{back}</div>}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-[34px] leading-[1.1] tracking-[-0.01em] text-ink">
            {title}
          </h1>
          {description && (
            <p className="mt-2 max-w-2xl text-[14px] leading-6 text-muted">{description}</p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-[13px] text-muted hover:text-ink">
      ← {children}
    </Link>
  );
}

export function Card({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cx("rounded-lg border border-line bg-surface", className)}
    >
      {children}
    </div>
  );
}

export function SectionTitle({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3.5">
      <h2 className="text-[14px] font-semibold text-ink">{children}</h2>
      {action}
    </div>
  );
}

/** Fila de cifras separadas por líneas (sin íconos decorativos). */
export function StatStrip({
  items,
}: {
  items: { label: string; value: ReactNode; hint?: string }[];
}) {
  return (
    <Card className="grid grid-cols-2 divide-line lg:grid-cols-4 lg:divide-x">
      {items.map((item, index) => (
        <div
          key={item.label}
          className={cx(
            "px-5 py-4",
            index > 1 && "border-t border-line lg:border-t-0",
            index % 2 === 1 && "border-l border-line lg:border-l-0"
          )}
        >
          <p className="text-[13px] text-muted">{item.label}</p>
          <p className="tabular mt-1 font-display text-[40px] leading-none text-ink">
            {item.value}
          </p>
          {item.hint && <p className="mt-2 text-[12px] text-subtle">{item.hint}</p>}
        </div>
      ))}
    </Card>
  );
}

// =====================================================
// TABLAS
// =====================================================
export function Table({ children }: { children: ReactNode }) {
  return (
    <Card className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-left text-[14px]">
        {children}
      </table>
    </Card>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th
      className={cx(
        "border-b border-line bg-sunken/60 px-4 py-2.5 text-[12px] font-medium text-muted",
        className
      )}
    >
      {children}
    </th>
  );
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <td className={cx("border-b border-line px-4 py-3 align-middle", className)}>
      {children}
    </td>
  );
}

// =====================================================
// FILTROS EN PESTAÑAS
// =====================================================
export function Tabs<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; count?: number }[];
}) {
  return (
    <div className="inline-flex rounded-md border border-line bg-sunken p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={cx(
            "rounded-[5px] px-3 py-1 text-[13px] font-medium transition-colors",
            value === option.value
              ? "bg-surface text-ink shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
              : "text-muted hover:text-ink"
          )}
        >
          {option.label}
          {option.count !== undefined && (
            <span className="tabular ml-1.5 text-subtle">{option.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

// =====================================================
// ESTADOS
// =====================================================
export function StatusBadge({ status }: { status: ApplicationStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[12px] font-medium",
        style?.badge ?? "bg-sunken text-muted"
      )}
    >
      <span className={cx("h-1.5 w-1.5 rounded-full", style?.dot ?? "bg-subtle")} />
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

export function Pill({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "go" | "brand" | "warn";
}) {
  const tones = {
    neutral: "bg-sunken text-muted",
    go: "bg-go-soft text-go",
    brand: "bg-brand-soft text-brand",
    warn: "bg-warn-soft text-warn",
  };
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[12px] font-medium",
        tones[tone]
      )}
    >
      {children}
    </span>
  );
}

export function Spinner({ label = "Cargando…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-[13px] text-muted">
      <Loader2 className="h-4 w-4 animate-spin" />
      {label}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("animate-pulse rounded-md bg-sunken", className)} />;
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <Card className="px-6 py-14 text-center">
      <p className="font-display text-[22px] text-ink">{title}</p>
      {description && (
        <p className="mx-auto mt-1.5 max-w-md text-[14px] leading-6 text-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </Card>
  );
}

export function ErrorBox({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-danger/25 bg-danger-soft px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-2 text-[14px] text-danger">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        {message}
      </p>
      {onRetry && (
        <Button size="sm" variant="secondary" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  );
}

export function Notice({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "warn" | "go";
}) {
  const tones = {
    neutral: "border-line bg-surface text-muted",
    warn: "border-warn/25 bg-warn-soft text-warn",
    go: "border-go/25 bg-go-soft text-go",
  };
  return (
    <div className={cx("rounded-lg border px-4 py-3 text-[14px] leading-6", tones[tone])}>
      {children}
    </div>
  );
}

// =====================================================
// PERSONAS
// =====================================================
const AVATAR_TONES = [
  "bg-[#e8eefc] text-[#2453d9]",
  "bg-[#e6f4ea] text-[#15803d]",
  "bg-[#fdf0e6] text-[#b45309]",
  "bg-[#f1ebfb] text-[#6d3fc7]",
  "bg-[#fbe9ef] text-[#be185d]",
  "bg-[#e6f3f5] text-[#0e7490]",
];

function toneFor(name: string) {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

export function Avatar({
  name,
  photo,
  size = 36,
}: {
  name: string;
  photo?: string | null;
  size?: number;
}) {
  const url = photoUrl(photo);
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element -- fotos de Cloudinary
    <img
      src={url}
      alt={name}
      width={size}
      height={size}
      className="shrink-0 rounded-full object-cover"
      style={{ width: size, height: size }}
    />
  ) : (
    <div
      className={cx(
        "flex shrink-0 items-center justify-center rounded-full font-semibold",
        toneFor(name)
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
    >
      {initials(name)}
    </div>
  );
}

// =====================================================
// FORMULARIOS
// =====================================================
const FIELD =
  "w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-[14px] text-ink placeholder:text-subtle outline-none transition focus:border-brand focus:ring-[3px] focus:ring-brand/15";

export function Label({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <span className="mb-1.5 flex items-baseline justify-between gap-2 text-[13px] font-medium text-ink">
      {children}
      {hint && <span className="text-[12px] font-normal text-subtle">{hint}</span>}
    </span>
  );
}

export function Input({
  label,
  hint,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string }) {
  return (
    <label className="block">
      {label && <Label hint={hint}>{label}</Label>}
      <input {...props} className={cx(FIELD, className)} />
    </label>
  );
}

export function Textarea({
  label,
  hint,
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; hint?: string }) {
  return (
    <label className="block">
      {label && <Label hint={hint}>{label}</Label>}
      <textarea {...props} className={cx(FIELD, "min-h-24 resize-y leading-6", className)} />
    </label>
  );
}

export function Select({
  label,
  hint,
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label?: string; hint?: string }) {
  return (
    <label className="block">
      {label && <Label hint={hint}>{label}</Label>}
      <select {...props} className={cx(FIELD, "cursor-pointer pr-8", className)}>
        {children}
      </select>
    </label>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cx(FIELD, className)}
    />
  );
}
