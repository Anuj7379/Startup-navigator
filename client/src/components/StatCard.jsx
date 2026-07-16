import { Card } from "./Card";

export const StatCard = ({ icon: Icon, label, value }) => (
  <Card>
    <div className="flex items-center gap-4">
      <span className="flex h-11 w-11 items-center justify-center rounded-md bg-teal-50 text-primary dark:bg-teal-950">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-2xl font-black text-slate-950 dark:text-white">{value ?? 0}</p>
      </div>
    </div>
  </Card>
);
