import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import {
  Activity,
  BarChart3,
  Bot,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  FileText,
  History,
  Inbox,
  Mail,
  MessageSquare,
  Search,
  TrendingUp,
  Trash2,
  User,
  Users
} from "lucide-react";
import { dashboardApi, contentApi } from "../api/endpoints";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { DataTable } from "../components/DataTable";
import { EmptyState } from "../components/EmptyState";
import { StatCard } from "../components/StatCard";
import { useAuth } from "../context/AuthContext";
import { confirmAction } from "../utils/confirmAction";

export const Dashboard = () => {
  const { user } = useAuth();
  if (user?.role === "admin") return <AdminOverview />;
  return <UserDashboard />;
};

const UserDashboard = () => {
  const { data } = useQuery({ queryKey: ["dashboard"], queryFn: dashboardApi.user });
  const { data: bookmarks = [] } = useQuery({ queryKey: ["bookmarks"], queryFn: contentApi.bookmarks });
  const savedArticles = bookmarks.filter((item) => item.article);
  const savedResources = bookmarks.filter((item) => item.resource);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <p className="text-sm font-bold uppercase tracking-wide text-primary">Dashboard</p>
      <h1 className="mt-2 text-4xl font-black">Your founder workspace</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <StatCard icon={Bookmark} label="Saved items" value={data?.stats?.bookmarks || bookmarks.length} />
        <StatCard icon={History} label="Searches" value={data?.stats?.searches} />
        <StatCard icon={Bot} label="AI conversations" value={data?.stats?.conversations} />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="flex items-center gap-2 font-black">
            <FileText className="h-5 w-5 text-primary" />
            Bookmarked Articles
          </h2>
          <div className="mt-4 space-y-3">
            {savedArticles.map((item) => (
              <Link key={item._id} to={`/topics/${item.article.slug}`} className="block rounded-md bg-stone-50 p-3 transition hover:bg-teal-50 dark:bg-zinc-900 dark:hover:bg-zinc-800">
                <p className="text-sm font-bold">{item.article.title}</p>
                <p className="mt-1 text-xs text-slate-500">{item.article.category?.name || "Article"}</p>
              </Link>
            ))}
            {savedArticles.length === 0 && <EmptyState title="No bookmarked articles" message="Open any topic article and press Save to add it here." />}
          </div>
        </Card>
        <Card>
          <h2 className="flex items-center gap-2 font-black">
            <ExternalLink className="h-5 w-5 text-accent" />
            Bookmarked Resources
          </h2>
          <div className="mt-4 space-y-3">
            {savedResources.map((item) => (
              <a key={item._id} href={item.resource.url} target="_blank" rel="noreferrer" className="block rounded-md bg-stone-50 p-3 transition hover:bg-teal-50 dark:bg-zinc-900 dark:hover:bg-zinc-800">
                <p className="text-sm font-bold">{item.resource.title}</p>
                <p className="mt-1 text-xs text-slate-500">{item.resource.type} - {item.resource.provider || "Resource"}</p>
              </a>
            ))}
            {savedResources.length === 0 && <EmptyState title="No bookmarked resources" message="Save guides, templates, tools, and checklists from the Resources page." />}
          </div>
        </Card>
        <Card>
          <h2 className="font-black">Recent Activity</h2>
          <div className="mt-4 space-y-3">
            {data?.recentSearches?.map((item) => (
              <div key={item._id} className="rounded-md bg-slate-50 p-3 dark:bg-slate-900">
                <p className="text-sm font-bold">{item.query}</p>
                <p className="text-xs text-slate-500">{item.searchType} search</p>
              </div>
            ))}
            {!data?.recentSearches?.length && <EmptyState title="No activity yet" />}
          </div>
        </Card>
      </div>
      <Card className="mt-8">
        <h2 className="flex items-center gap-2 font-black"><User className="h-5 w-5 text-primary" />Usage Statistics</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Searches, saved content, and AI conversations update as you use the platform.</p>
      </Card>
    </section>
  );
};

const AdminOverview = () => {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin-dashboard"], queryFn: dashboardApi.admin });
  const { data: userData } = useQuery({ queryKey: ["admin-users"], queryFn: () => dashboardApi.users({ limit: 50 }) });
  const { data: contactData } = useQuery({ queryKey: ["admin-contacts"], queryFn: () => dashboardApi.contacts({ limit: 50 }) });
  const users = userData?.data || [];
  const contacts = contactData?.data || [];

  const deleteUser = useMutation({
    mutationFn: dashboardApi.deleteUser,
    onSuccess: () => {
      toast.success("User deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (error) => toast.error(error.message)
  });

  const updateContactStatus = useMutation({
    mutationFn: ({ id, status }) => dashboardApi.updateContactStatus(id, status),
    onSuccess: () => {
      toast.success("Contact updated");
      queryClient.invalidateQueries({ queryKey: ["admin-contacts"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (error) => toast.error(error.message)
  });

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-primary">Admin Dashboard</p>
          <h1 className="mt-2 text-4xl font-black text-zinc-950 dark:text-white">Platform command center</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-300">
            Monitor users, content, searches, AI usage, and support contacts from one professional dashboard.
          </p>
        </div>
        <Link to="/admin">
          <Button variant="outline">
            <FileText className="h-4 w-4" />
            Manage content
          </Button>
        </Link>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3 xl:grid-cols-7">
        <StatCard icon={Users} label="Users" value={data?.stats?.users} />
        <StatCard icon={FileText} label="Articles" value={data?.stats?.articles} />
        <StatCard icon={BarChart3} label="Categories" value={data?.stats?.categories} />
        <StatCard icon={ExternalLink} label="Resources" value={data?.stats?.resources} />
        <StatCard icon={Bot} label="AI usage" value={data?.stats?.aiUses} />
        <StatCard icon={Search} label="Searches" value={data?.stats?.searches} />
        <StatCard icon={Mail} label="Contacts" value={data?.stats?.contacts} />
      </div>

      <UsageAnalytics usage={data?.usageStats} />

      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_420px]">
        <UsersPanel users={users} deleteUser={deleteUser} />
        <RecentActivity activity={data?.recentActivity || []} />
      </div>

      <div className="mt-8">
        <ContactsPanel contacts={contacts} updateContactStatus={updateContactStatus} />
      </div>
    </section>
  );
};

const numberFormatter = new Intl.NumberFormat();
const formatNumber = (value) => numberFormatter.format(value || 0);

const UsageAnalytics = ({ usage }) => {
  const daily = usage?.daily || [];
  const maxDaily = Math.max(1, ...daily.map((day) => day.aiUses + day.searches + day.contacts));
  const contactTotal = Math.max(1, (usage?.contacts?.new || 0) + (usage?.contacts?.read || 0) + (usage?.contacts?.resolved || 0));

  return (
    <section className="mt-8 rounded-lg border border-stone-200 bg-white p-5 shadow-soft dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-primary">
            <Activity className="h-4 w-4" />
            Usage statistics
          </div>
          <h2 className="mt-2 text-2xl font-black text-zinc-950 dark:text-white">Traffic and engagement</h2>
        </div>
        <div className="rounded-md bg-stone-50 px-3 py-2 text-sm font-semibold text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300">
          Avg AI latency: {formatNumber(usage?.averageAiLatencyMs)} ms
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <UsageWindow icon={CalendarDays} label="Today" data={usage?.today} />
        <UsageWindow icon={TrendingUp} label="Last 7 days" data={usage?.last7Days} showUsers />
        <UsageWindow icon={BarChart3} label="This month" data={usage?.thisMonth} showUsers />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-black uppercase tracking-wide text-zinc-600 dark:text-zinc-300">7 day activity graph</h3>
            <span className="text-xs font-semibold text-zinc-500">AI + Search + Contacts</span>
          </div>
          <div className="mt-4 grid h-48 grid-cols-7 items-end gap-2">
            {daily.map((day) => {
              const total = day.aiUses + day.searches + day.contacts;
              const height = Math.max(8, Math.round((total / maxDaily) * 100));
              return (
                <div key={day.date} className="flex h-full flex-col justify-end gap-2">
                  <div className="flex flex-1 items-end rounded-md bg-stone-100 p-1 dark:bg-zinc-900">
                    <div className="w-full rounded bg-primary transition-all" style={{ height: `${height}%` }} title={`${total} actions`} />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-black text-zinc-800 dark:text-zinc-100">{formatNumber(total)}</p>
                    <p className="text-[11px] font-semibold text-zinc-500">
                      {new Date(`${day.date}T00:00:00`).toLocaleDateString(undefined, { weekday: "short" })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-black uppercase tracking-wide text-zinc-600 dark:text-zinc-300">Contact status graph</h3>
          <div className="mt-4 grid gap-3">
            <StatusMeter label="New" value={usage?.contacts?.new} total={contactTotal} className="bg-primary" />
            <StatusMeter label="Read" value={usage?.contacts?.read} total={contactTotal} className="bg-blue-600" />
            <StatusMeter label="Resolved" value={usage?.contacts?.resolved} total={contactTotal} className="bg-emerald-600" />
          </div>
        </div>
      </div>
    </section>
  );
};

const UsageWindow = ({ icon: Icon, label, data, showUsers = false }) => (
  <div className="rounded-lg border border-stone-200 p-4 dark:border-zinc-800">
    <div className="flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-md bg-teal-50 text-primary dark:bg-teal-950">
        <Icon className="h-4 w-4" />
      </span>
      <p className="font-black text-zinc-950 dark:text-white">{label}</p>
    </div>
    <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
      <UsageMiniStat label="AI" value={data?.aiUses} />
      <UsageMiniStat label="Search" value={data?.searches} />
      <UsageMiniStat label="Contacts" value={data?.contacts} />
      {showUsers && <UsageMiniStat label="New users" value={data?.users} />}
    </div>
  </div>
);

const UsageMiniStat = ({ label, value }) => (
  <div>
    <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">{label}</p>
    <p className="mt-1 text-xl font-black text-zinc-950 dark:text-white">{formatNumber(value)}</p>
  </div>
);

const StatusMeter = ({ label, value, total, className }) => {
  const percent = Math.round(((value || 0) / total) * 100);
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-bold text-zinc-700 dark:text-zinc-200">{label}</span>
        <span className="font-black text-zinc-950 dark:text-white">{formatNumber(value)}</span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-stone-100 dark:bg-zinc-900">
        <div className={`h-full rounded-full ${className}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
};

const UsersPanel = ({ users, deleteUser }) => {
  const confirmDelete = (row) => {
    if (!confirmAction(`Delete user "${row.name}" (${row.email})? This cannot be undone.`)) return;
    deleteUser.mutate(row._id);
  };

  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-primary">Users</p>
          <h2 className="mt-1 text-2xl font-black">All user information</h2>
        </div>
        <span className="rounded-md bg-stone-100 px-2 py-1 text-xs font-black text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300">
          {formatNumber(users.length)} shown
        </span>
      </div>
      <DataTable
        rows={users}
        empty="No users found"
        columns={[
          { key: "name", header: "Name" },
          { key: "email", header: "Email" },
          { key: "role", header: "Role" },
          { key: "createdAt", header: "Joined", render: (row) => new Date(row.createdAt).toLocaleDateString() },
          {
            key: "actions",
            header: "",
            render: (row) => (
              <Button variant="ghost" className="px-2 text-red-600" onClick={() => confirmDelete(row)} aria-label={`Delete ${row.name}`}>
                <Trash2 className="h-4 w-4" />
              </Button>
            )
          }
        ]}
      />
    </section>
  );
};

const RecentActivity = ({ activity }) => (
  <Card>
    <div className="flex items-center gap-2">
      <Activity className="h-5 w-5 text-primary" />
      <h2 className="text-xl font-black">Recent activity</h2>
    </div>
    <div className="mt-4 space-y-3">
      {activity.slice(0, 8).map((item, index) => (
        <div key={`${item.type}-${item.label}-${index}`} className="rounded-md border border-stone-200 p-3 dark:border-zinc-800">
          <div className="flex items-center justify-between gap-3">
            <p className="font-bold text-zinc-950 dark:text-white">{item.label}</p>
            <span className="rounded-md bg-stone-100 px-2 py-1 text-xs font-bold uppercase text-zinc-500 dark:bg-zinc-900">
              {item.type}
            </span>
          </div>
          <p className="mt-1 text-xs text-zinc-500">{new Date(item.createdAt).toLocaleString()}</p>
        </div>
      ))}
      {!activity.length && <EmptyState title="No recent activity" />}
    </div>
  </Card>
);

const statusClasses = {
  new: "bg-teal-50 text-primary dark:bg-teal-950 dark:text-teal-100",
  read: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-100",
  resolved: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-100"
};

const ContactsPanel = ({ contacts, updateContactStatus }) => {
  const [selectedId, setSelectedId] = useState(null);
  const selectedContact = contacts.find((contact) => contact._id === selectedId) || contacts[0];

  useEffect(() => {
    if (!contacts.length) {
      setSelectedId(null);
      return;
    }
    if (!contacts.some((contact) => contact._id === selectedId)) {
      setSelectedId(contacts[0]._id);
    }
  }, [contacts, selectedId]);

  const updateStatus = (status) => {
    if (!selectedContact) return;
    updateContactStatus.mutate({ id: selectedContact._id, status });
  };

  if (!contacts.length) {
    return (
      <Card>
        <div className="flex min-h-56 flex-col items-center justify-center text-center">
          <Inbox className="h-10 w-10 text-zinc-400" />
          <h2 className="mt-4 text-xl font-black">No contact messages yet</h2>
          <p className="mt-2 max-w-md text-sm text-zinc-500">Messages from user accounts will appear here for admin review.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      <Card className="p-0">
        <div className="border-b border-stone-200 p-4 dark:border-zinc-800">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-primary">Contact inbox</p>
              <h2 className="mt-1 text-xl font-black">Clickable user messages</h2>
            </div>
            <span className="rounded-md bg-stone-100 px-2 py-1 text-xs font-black text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300">
              {formatNumber(contacts.length)}
            </span>
          </div>
        </div>
        <div className="max-h-[620px] overflow-y-auto">
          {contacts.map((contact) => {
            const active = selectedContact?._id === contact._id;
            return (
              <button
                key={contact._id}
                type="button"
                onClick={() => setSelectedId(contact._id)}
                className={`block w-full border-b border-stone-100 p-4 text-left transition last:border-0 dark:border-zinc-800 ${
                  active ? "bg-teal-50 dark:bg-teal-950/50" : "hover:bg-stone-50 dark:hover:bg-zinc-900"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-black text-zinc-950 dark:text-white">{contact.subject}</p>
                    <p className="mt-1 truncate text-sm font-semibold text-zinc-600 dark:text-zinc-300">{contact.name}</p>
                  </div>
                  <span className={`shrink-0 rounded-md px-2 py-1 text-[11px] font-bold uppercase ${statusClasses[contact.status] || statusClasses.new}`}>
                    {contact.status}
                  </span>
                </div>
                <p className="mt-3 line-clamp-2 text-sm leading-5 text-zinc-500">{contact.message}</p>
                <p className="mt-3 text-xs font-semibold text-zinc-400">{new Date(contact.createdAt).toLocaleString()}</p>
              </button>
            );
          })}
        </div>
      </Card>

      <Card>
        <div className="flex flex-col gap-4 border-b border-stone-200 pb-5 dark:border-zinc-800 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <span className={`inline-flex rounded-md px-2 py-1 text-xs font-bold uppercase ${statusClasses[selectedContact.status] || statusClasses.new}`}>
              {selectedContact.status}
            </span>
            <h2 className="mt-3 text-2xl font-black text-zinc-950 dark:text-white">{selectedContact.subject}</h2>
            <p className="mt-2 text-sm text-zinc-500">Received {new Date(selectedContact.createdAt).toLocaleString()}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedContact.status === "new" && (
              <Button variant="outline" onClick={() => updateStatus("read")} loading={updateContactStatus.isPending}>
                <MessageSquare className="h-4 w-4" />
                Mark read
              </Button>
            )}
            {selectedContact.status !== "resolved" && (
              <Button onClick={() => updateStatus("resolved")} loading={updateContactStatus.isPending}>
                <CheckCircle2 className="h-4 w-4" />
                Resolve
              </Button>
            )}
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-stone-200 p-4 dark:border-zinc-800">
            <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">User</p>
            <p className="mt-2 font-black text-zinc-950 dark:text-white">{selectedContact.name}</p>
            <a className="mt-1 inline-flex text-sm font-semibold text-primary hover:underline" href={`mailto:${selectedContact.email}`}>
              {selectedContact.email}
            </a>
          </div>
          <div className="rounded-lg border border-stone-200 p-4 dark:border-zinc-800">
            <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Account detail</p>
            <p className="mt-2 font-black text-zinc-950 dark:text-white">{selectedContact.user?.company || "No company added"}</p>
            <p className="mt-1 text-sm text-zinc-500">Submitted from a user account</p>
          </div>
        </div>

        <div className="mt-5 rounded-lg bg-stone-50 p-5 dark:bg-zinc-900">
          <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Message</p>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-zinc-700 dark:text-zinc-200">{selectedContact.message}</p>
        </div>
      </Card>
    </div>
  );
};
