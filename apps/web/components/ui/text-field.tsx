import type { InputHTMLAttributes } from "react";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string | null;
};

export function TextField({ label, error, className = "", ...props }: TextFieldProps) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-semibold text-zinc-900">{label}</span>
      <input
        className={`h-11 rounded-xl border bg-white px-3 text-sm text-zinc-900 outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100 ${
          error ? "border-red-500" : "border-zinc-200"
        } ${className}`}
        {...props}
      />
      {error ? <span className="text-sm text-red-600">{error}</span> : null}
    </label>
  );
}
