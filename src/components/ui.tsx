"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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

/** Corchetes verdes del logo: [ texto ]. */
export function Bracketed({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cx("font-mono", className)}>
      <span className="text-go-bright">[</span>
      {children}
      <span className="text-go-bright">]</span>
    </span>
  );
}

// =====================================================
// BOTONES
// =====================================================
type Variant = "primary" | "secondary" | "ghost" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-brand text-white hover:bg-brand-hover shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(0,96,232,0.35)]",
  secondary:
    "bg-surface text-ink border border-line-strong hover:border-brand/40 hover:text-brand",
  ghost: "text-muted hover:bg-sunken hover:text-ink",
  danger: "bg-surface text-danger border border-line-strong hover:bg-danger-soft",
};

const SIZES = {
  sm: "h-8 px-3 text-[0.8125rem]",
  md: "h-9 px-4 text-[0.875rem]",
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
/** Nombres en español para la ruta (las demás ya lo están). */
const CRUMB_NAMES: Record<string, string> = { dashboard: "inicio", candidatos: "talento" };

/** Ruta de la página en estilo consola: ~/vacantes/nueva */
function PathCrumb() {
  const pathname = usePathname();
  const parts = pathname.split("/").filter(Boolean);
  return (
    <p className="font-mono text-[0.75rem] text-subtle">
      <span className="text-go">~</span>
      {parts.map((part, i) => (
        <span key={i}>
          <span className="text-go">/</span>
          {/^[0-9a-f-]{36}$/.test(part)
            ? part.slice(0, 8)
            : (CRUMB_NAMES[part] ?? part)}
        </span>
      ))}
    </p>
  );
}

/** Título de página con su ruta y acciones a la derecha. */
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
      <div className="mb-2 flex items-center gap-3">
        {back}
        {!back && <PathCrumb />}
      </div>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-[1.875rem] leading-tight text-ink">{title}</h1>
          {description && (
            <p className="mt-1.5 max-w-3xl text-[0.875rem] leading-6 text-muted">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="font-mono text-[0.75rem] text-subtle hover:text-brand"
    >
      <span className="text-go">←</span> {children}
    </Link>
  );
}

export function Card({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cx(
        "rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(11,26,51,0.04)]",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Encabezado de tarjeta con etiqueta técnica. */
export function SectionTitle({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
      <h2 className="font-mono text-[0.75rem] font-medium uppercase tracking-[0.08em] text-muted">
        {children}
      </h2>
      {action}
    </div>
  );
}

/** Fila de cifras: etiqueta técnica y número monoespaciado. */
export function StatStrip({
  items,
}: {
  items: { label: string; value: ReactNode; hint?: string; accent?: boolean }[];
}) {
  return (
    <Card className="grid grid-cols-2 overflow-hidden lg:grid-cols-4">
      {items.map((item, index) => (
        <div
          key={item.label}
          className={cx(
            "relative px-5 py-4",
            index > 1 && "border-t border-line lg:border-t-0",
            index % 2 === 1 && "border-l border-line",
            index === 2 && "lg:border-l"
          )}
        >
          <p className="font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-subtle">
            {item.label}
          </p>
          <p
            className={cx(
              "tabular mt-2 font-mono text-[2.25rem] font-semibold leading-none tracking-tight",
              item.accent ? "text-brand" : "text-ink"
            )}
          >
            {item.value}
          </p>
          {item.hint && <p className="mt-2 text-[0.75rem] text-subtle">{item.hint}</p>}
          {index === 0 && (
            <span className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-brand to-go-bright" />
          )}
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
      <table className="w-full min-w-[45rem] border-collapse text-left text-[0.875rem]">
        {children}
      </table>
    </Card>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th
      className={cx(
        "border-b border-line bg-sunken/70 px-4 py-2.5 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-subtle",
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
    <div className="inline-flex rounded-md border border-line bg-surface p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={cx(
            "rounded-[0.3125rem] px-3 py-1 text-[0.8125rem] font-medium transition-colors",
            value === option.value
              ? "bg-brand text-white"
              : "text-muted hover:bg-sunken hover:text-ink"
          )}
        >
          {option.label}
          {option.count !== undefined && (
            <span
              className={cx(
                "tabular ml-1.5 font-mono text-[0.75rem]",
                value === option.value ? "text-white/75" : "text-subtle"
              )}
            >
              {option.count}
            </span>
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
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[0.75rem] font-medium",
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
        "inline-flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[0.75rem] font-medium",
        tones[tone]
      )}
    >
      {children}
    </span>
  );
}

export function Spinner({ label = "Cargando…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 font-mono text-[0.8125rem] text-muted">
      <Loader2 className="h-4 w-4 animate-spin text-brand" />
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
      <Bracketed className="text-[1.25rem] text-subtle">
        <span className="px-2">·</span>
      </Bracketed>
      <p className="mt-3 font-display text-[1.25rem] text-ink">{title}</p>
      {description && (
        <p className="mx-auto mt-1.5 max-w-md text-[0.875rem] leading-6 text-muted">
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
      <p className="flex items-start gap-2 text-[0.875rem] text-danger">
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
    <div className={cx("rounded-lg border px-4 py-3 text-[0.875rem] leading-6", tones[tone])}>
      {children}
    </div>
  );
}

// =====================================================
// PERSONAS
// =====================================================
const AVATAR_TONES = [
  "bg-brand-soft text-brand",
  "bg-go-soft text-go",
  "bg-[#eef1ff] text-[#3646c9]",
  "bg-[#e5f6fb] text-[#0b6f8c]",
];

function toneFor(name: string) {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

/** [size] en píxeles de diseño (escala con la pantalla, como todo). */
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
  const box = { width: `${size / 16}rem`, height: `${size / 16}rem` };
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element -- fotos de Cloudinary
    <img
      src={url}
      alt={name}
      width={size}
      height={size}
      className="shrink-0 rounded-full object-cover"
      style={box}
    />
  ) : (
    <div
      className={cx(
        "flex shrink-0 items-center justify-center rounded-full font-mono font-semibold",
        toneFor(name)
      )}
      style={{ ...box, fontSize: `${(size * 0.36) / 16}rem` }}
    >
      {initials(name)}
    </div>
  );
}

// =====================================================
// FORMULARIOS
// =====================================================
const FIELD =
  "w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-[0.875rem] text-ink placeholder:text-subtle outline-none transition focus:border-brand focus:ring-[0.1875rem] focus:ring-brand/15";

export function Label({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <span className="mb-1.5 flex items-baseline justify-between gap-2 text-[0.8125rem] font-medium text-ink">
      {children}
      {hint && (
        <span className="font-mono text-[0.6875rem] font-normal text-subtle">{hint}</span>
      )}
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
