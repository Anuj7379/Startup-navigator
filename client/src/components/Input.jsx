import { forwardRef } from "react";

export const Input = forwardRef(({ label, error, className = "", ...props }, ref) => (
  <label className="block">
    {label && <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</span>}
    <input
      ref={ref}
      className={`h-11 w-full rounded-md border border-stone-200 bg-white px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-teal-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:focus:ring-teal-950 ${className}`}
      {...props}
    />
    {error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
  </label>
));

Input.displayName = "Input";

export const TextArea = forwardRef(({ label, error, className = "", ...props }, ref) => (
  <label className="block">
    {label && <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</span>}
    <textarea
      ref={ref}
      className={`min-h-28 w-full rounded-md border border-stone-200 bg-white px-3 py-2 text-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-teal-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:focus:ring-teal-950 ${className}`}
      {...props}
    />
    {error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
  </label>
));

TextArea.displayName = "TextArea";
