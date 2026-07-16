import { Loader2 } from "lucide-react";

const variants = {
  primary: "bg-primary text-white hover:bg-teal-800",
  secondary: "bg-secondary text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950",
  ghost: "bg-transparent text-zinc-700 hover:bg-stone-100 dark:text-zinc-200 dark:hover:bg-zinc-800",
  outline: "border border-stone-200 bg-white text-zinc-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
};

export const Button = ({ children, className = "", variant = "primary", loading = false, type = "button", ...props }) => (
  <button
    type={type}
    disabled={loading || props.disabled}
    className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
    {...props}
  >
    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
    {children}
  </button>
);
