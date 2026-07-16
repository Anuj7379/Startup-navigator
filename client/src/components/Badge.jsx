export const Badge = ({ children, className = "" }) => (
  <span className={`inline-flex items-center rounded-full bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800 dark:bg-teal-950 dark:text-teal-100 ${className}`}>
    {children}
  </span>
);
