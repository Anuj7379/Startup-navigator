import { FileSearch } from "lucide-react";

export const EmptyState = ({ title = "Nothing here yet", message = "Try changing filters or check back later." }) => (
  <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
    <FileSearch className="mx-auto h-10 w-10 text-slate-400" />
    <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">{title}</h3>
    <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{message}</p>
  </div>
);
