import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonLinkProps = {
  children: ReactNode;
  className?: string;
  href: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  variant?: "primary" | "light" | "outline";
};

const variants = {
  primary: "bg-pine text-white hover:bg-pine/90",
  light: "bg-canvas text-brand hover:bg-gold",
  outline: "border border-current bg-transparent text-current hover:bg-white/10",
};

export function ButtonLink({
  children,
  className,
  href,
  onClick,
  variant = "primary",
}: ButtonLinkProps) {
  return (
    <Link
      className={cn(
        "inline-flex min-h-12 items-center justify-center gap-3 rounded-lg px-6 py-3 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold/60",
        variants[variant],
        className,
      )}
      href={href}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}
