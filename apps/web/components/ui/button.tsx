import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  loading?: boolean;
  variant?: "primary" | "ghost";
};

export function Button({
  label,
  loading = false,
  variant = "primary",
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  const base =
    "inline-flex h-11 w-full items-center justify-center rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60";
  const styles =
    variant === "ghost"
      ? "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
      : "bg-teal-700 text-white hover:bg-teal-800";

  return (
    <button
      type="button"
      className={`${base} ${styles} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? "..." : label}
    </button>
  );
}
