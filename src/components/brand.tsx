import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  withTagline?: boolean;
  className?: string;
  variant?: "default" | "light" | "ondark";
}

export function Brand({
  href = "/",
  size = "md",
  withTagline = false,
  className,
  variant = "default",
}: BrandProps) {
  const dim = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-12 w-12" : "h-10 w-10";
  const text =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";

  const content = (
    <span className={cn("inline-flex items-center gap-2.5 group", className)}>
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center rounded-2xl shadow-sm overflow-hidden",
          dim,
          variant === "ondark"
            ? "bg-gradient-to-br from-[oklch(0.72_0.15_35)] to-[oklch(0.62_0.18_25)]"
            : "bg-gradient-to-br from-[oklch(0.62_0.115_200)] to-[oklch(0.50_0.12_230)]"
        )}
      >
        <svg
          viewBox="0 0 32 32"
          className="h-[60%] w-[60%] text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Pequeño icono de "ola/sol" minimal */}
          <circle cx="16" cy="11" r="4" fill="currentColor" stroke="none" opacity="0.95" />
          <path d="M3 21c3.5 0 3.5-2.5 7-2.5s3.5 2.5 7 2.5 3.5-2.5 7-2.5 3.5 2.5 5 2.5" />
          <path d="M3 26c3.5 0 3.5-2.5 7-2.5s3.5 2.5 7 2.5 3.5-2.5 7-2.5 3.5 2.5 5 2.5" opacity="0.6" />
        </svg>
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className={cn(
            "font-heading font-semibold tracking-tight",
            text,
            variant === "ondark" ? "text-white" : "text-foreground"
          )}
        >
          LC{" "}
          <span
            className={cn(
              "font-light italic",
              variant === "ondark" ? "text-white/80" : "text-primary"
            )}
          >
            Market
          </span>
        </span>
        {withTagline && (
          <span
            className={cn(
              "text-[11px]",
              variant === "ondark" ? "text-white/70" : "text-muted-foreground"
            )}
          >
            La Costa Market · Partido de la Costa
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;
  return <Link href={href}>{content}</Link>;
}
