import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Activity,
  BarChart3,
  Bot,
  CalendarDays,
  CheckCircle2,
  Edit3,
  FileText,
  Inbox,
  Mail,
  MessageSquare,
  Plus,
  Search,
  TrendingUp,
  Trash2,
  Users,
  X
} from "lucide-react";
import { dashboardApi, contentApi } from "../api/endpoints";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { DataTable } from "../components/DataTable";
import { Input, TextArea } from "../components/Input";
import { StatCard } from "../components/StatCard";
import { confirmAction } from "../utils/confirmAction";

export const AdminDashboard = () => {
  const [tab, setTab] = useState("articles");
  const queryClient = useQueryClient();
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: contentApi.categories });
  const { data: articleData } = useQuery({ queryKey: ["admin-articles"], queryFn: () => contentApi.articles({ status: "all", limit: 20 }) });
  const { data: resourceData } = useQuery({ queryKey: ["admin-resources"], queryFn: () => contentApi.resources({ limit: 20 }) });
  const articles = articleData?.data || [];
  const resources = resourceData?.data || [];

  const deleteArticle = useMutation({
    mutationFn: dashboardApi.deleteArticle,
    onSuccess: () => {
      toast.success("Article deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-articles"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (error) => toast.error(error.message)
  });

  const deleteResource = useMutation({
    mutationFn: dashboardApi.deleteResource,
    onSuccess: () => {
      toast.success("Resource deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-resources"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (error) => toast.error(error.message)
  });

  const deleteCategory = useMutation({
    mutationFn: dashboardApi.deleteCategory,
    onSuccess: () => {
      toast.success("Category deleted");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (error) => toast.error(error.message)
  });

  const tabs = useMemo(() => [
    ["articles", "Articles"],
    ["categories", "Categories"],
    ["resources", "Resources"]
  ], []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <p className="text-sm font-bold uppercase tracking-wide text-primary">Content Admin</p>
      <h1 className="mt-2 text-4xl font-black">Publish and organize content</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-300">
        Add articles, upload resources, and manage topic categories. Analytics, users, and contact messages now live on the admin dashboard.
      </p>
      <div className="mt-8 flex flex-wrap gap-2">
        {tabs.map(([id, label]) => <Button key={id} variant={tab === id ? "primary" : "outline"} onClick={() => setTab(id)}>{label}</Button>)}
      </div>
      <div className="mt-6">
        {tab === "articles" && <ArticlesAdmin articles={articles} categories={categories} deleteArticle={deleteArticle} />}
        {tab === "categories" && <CategoriesAdmin categories={categories} deleteCategory={deleteCategory} />}
        {tab === "resources" && <ResourcesAdmin resources={resources} categories={categories} deleteResource={deleteResource} />}
      </div>
    </section>
  );
};

const numberFormatter = new Intl.NumberFormat();

const formatNumber = (value) => numberFormatter.format(value || 0);

const UsageStatistics = ({ usage }) => {
  const daily = usage?.daily || [];
  const maxDaily = Math.max(1, ...daily.map((day) => day.aiUses + day.searches + day.contacts));
  const contactTotal = Math.max(1, (usage?.contacts?.new || 0) + (usage?.contacts?.read || 0) + (usage?.contacts?.resolved || 0));

  return (
    <section className="mt-8 rounded-lg border border-stone-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-primary">
            <Activity className="h-4 w-4" />
            Usage Statistics
          </div>
          <h2 className="mt-2 text-2xl font-black text-zinc-950 dark:text-white">Platform activity</h2>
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
            <h3 className="text-sm font-black uppercase tracking-wide text-zinc-600 dark:text-zinc-300">7 day activity</h3>
            <span className="text-xs font-semibold text-zinc-500">AI + Search + Contacts</span>
          </div>
          <div className="mt-4 grid h-44 grid-cols-7 items-end gap-2">
            {daily.map((day) => {
              const total = day.aiUses + day.searches + day.contacts;
              const height = Math.max(8, Math.round((total / maxDaily) * 100));
              return (
                <div key={day.date} className="flex h-full flex-col justify-end gap-2">
                  <div className="flex flex-1 items-end rounded-md bg-stone-100 p-1 dark:bg-zinc-900">
                    <div
                      className="w-full rounded bg-primary transition-all"
                      style={{ height: `${height}%` }}
                      title={`${total} actions`}
                    />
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
          <h3 className="text-sm font-black uppercase tracking-wide text-zinc-600 dark:text-zinc-300">Contact status</h3>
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

const ArticlesAdmin = ({ articles, categories, deleteArticle }) => {
  const [editing, setEditing] = useState(null);
  const confirmDelete = (row) => {
    if (!confirmAction(`Delete article "${row.title}"? This cannot be undone.`)) return;
    deleteArticle.mutate(row._id);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
      <ArticleForm categories={categories} editing={editing} onDone={() => setEditing(null)} />
      <DataTable
        rows={articles}
        columns={[
          { key: "title", header: "Title" },
          { key: "status", header: "Status" },
          { key: "views", header: "Views" },
          {
            key: "actions",
            header: "",
            render: (row) => (
              <div className="flex justify-end gap-1">
                <Button variant="ghost" className="px-2" onClick={() => setEditing(row)} aria-label={`Edit ${row.title}`}>
                  <Edit3 className="h-4 w-4" />
                </Button>
                <Button variant="ghost" className="px-2 text-red-600" onClick={() => confirmDelete(row)} aria-label={`Delete ${row.title}`}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )
          }
        ]}
      />
    </div>
  );
};

const emptyArticleForm = { title: "", excerpt: "", content: "", category: "", tags: "", status: "published" };

const ArticleForm = ({ categories, editing, onDone }) => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyArticleForm);

  useEffect(() => {
    if (!editing) return;
    setForm({
      title: editing.title || "",
      excerpt: editing.excerpt || "",
      content: editing.content || "",
      category: editing.category?._id || editing.category || "",
      tags: editing.tags?.join(", ") || "",
      status: editing.status || "published"
    });
  }, [editing]);

  const create = useMutation({
    mutationFn: (payload) => dashboardApi.createArticle(formatTags(payload)),
    onSuccess: () => {
      toast.success("Article created");
      setForm(emptyArticleForm);
      queryClient.invalidateQueries({ queryKey: ["admin-articles"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (error) => toast.error(error.message)
  });

  const updateArticle = useMutation({
    mutationFn: ({ id, payload }) => dashboardApi.updateArticle(id, formatTags(payload)),
    onSuccess: () => {
      toast.success("Article updated");
      queryClient.invalidateQueries({ queryKey: ["admin-articles"] });
      setForm(emptyArticleForm);
      onDone();
    },
    onError: (error) => toast.error(error.message)
  });

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const cancel = () => {
    setForm(emptyArticleForm);
    onDone();
  };

  const submit = (event) => {
    event.preventDefault();
    if (editing) {
      updateArticle.mutate({ id: editing._id, payload: form });
      return;
    }
    create.mutate(form);
  };

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-black">{editing ? "Edit Article" : "Add Article"}</h2>
        {editing && (
          <Button variant="ghost" className="px-2" onClick={cancel} aria-label="Cancel edit">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
      <form onSubmit={submit} className="mt-4 grid gap-3">
        <Input label="Title" value={form.title} onChange={(event) => update("title", event.target.value)} />
        <Input label="Excerpt" value={form.excerpt} onChange={(event) => update("excerpt", event.target.value)} />
        <select value={form.category} onChange={(event) => update("category", event.target.value)} className="h-11 rounded-md border border-stone-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900">
          <option value="">Select category</option>
          {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
        </select>
        <select value={form.status} onChange={(event) => update("status", event.target.value)} className="h-11 rounded-md border border-stone-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900">
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <Input label="Tags" value={form.tags} onChange={(event) => update("tags", event.target.value)} placeholder="funding, deck, seed" />
        <TextArea label="Content" value={form.content} onChange={(event) => update("content", event.target.value)} />
        <Button type="submit" loading={create.isPending || updateArticle.isPending}>{editing ? "Save Article" : "Publish Article"}</Button>
      </form>
    </Card>
  );
};

const CategoriesAdmin = ({ categories, deleteCategory }) => {
  const [editing, setEditing] = useState(null);
  const confirmDelete = (row) => {
    if (!confirmAction(`Delete category "${row.name}"? This cannot be undone.`)) return;
    deleteCategory.mutate(row._id);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
      <CategoryForm editing={editing} onDone={() => setEditing(null)} />
      <DataTable
        rows={categories}
        columns={[
          { key: "name", header: "Name" },
          { key: "description", header: "Description" },
          { key: "articleCount", header: "Articles" },
          {
            key: "actions",
            header: "",
            render: (row) => (
              <div className="flex justify-end gap-1">
                <Button variant="ghost" className="px-2" onClick={() => setEditing(row)} aria-label={`Edit ${row.name}`}>
                  <Edit3 className="h-4 w-4" />
                </Button>
                <Button variant="ghost" className="px-2 text-red-600" onClick={() => confirmDelete(row)} aria-label={`Delete ${row.name}`}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )
          }
        ]}
      />
    </div>
  );
};

const emptyCategoryForm = {
  name: "",
  description: "",
  color: "#2563EB",
  icon: "BookOpen",
  isFeatured: false
};

const CategoryForm = ({ editing, onDone }) => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyCategoryForm);

  useEffect(() => {
    if (!editing) return;
    setForm({
      name: editing.name || "",
      description: editing.description || "",
      color: editing.color || "#2563EB",
      icon: editing.icon || "BookOpen",
      isFeatured: Boolean(editing.isFeatured)
    });
  }, [editing]);

  const create = useMutation({
    mutationFn: dashboardApi.createCategory,
    onSuccess: () => {
      toast.success("Category created");
      setForm(emptyCategoryForm);
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (error) => toast.error(error.message)
  });

  const updateCategory = useMutation({
    mutationFn: ({ id, payload }) => dashboardApi.updateCategory(id, payload),
    onSuccess: () => {
      toast.success("Category updated");
      setForm(emptyCategoryForm);
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      onDone();
    },
    onError: (error) => toast.error(error.message)
  });

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const cancel = () => {
    setForm(emptyCategoryForm);
    onDone();
  };

  const submit = (event) => {
    event.preventDefault();
    if (editing) {
      updateCategory.mutate({ id: editing._id, payload: form });
      return;
    }
    create.mutate(form);
  };

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-black">{editing ? "Edit Category" : "Add Category"}</h2>
        {editing && (
          <Button variant="ghost" className="px-2" onClick={cancel} aria-label="Cancel edit">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
      <form onSubmit={submit} className="mt-4 grid gap-3">
        <Input label="Name" value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="Taxation" />
        <TextArea label="Description" value={form.description} onChange={(event) => update("description", event.target.value)} />
        <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
          <Input label="Icon" value={form.icon} onChange={(event) => update("icon", event.target.value)} placeholder="BookOpen" />
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-zinc-700 dark:text-zinc-200">Color</span>
            <input
              type="color"
              value={form.color}
              onChange={(event) => update("color", event.target.value)}
              className="h-11 w-full rounded-md border border-stone-200 bg-white p-1 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
        </div>
        <label className="flex items-center gap-2 rounded-md border border-stone-200 p-3 text-sm font-semibold dark:border-zinc-700">
          <input type="checkbox" checked={form.isFeatured} onChange={(event) => update("isFeatured", event.target.checked)} />
          Show as featured topic
        </label>
        <Button type="submit" loading={create.isPending || updateCategory.isPending}>{editing ? "Save Category" : "Create Category"}</Button>
      </form>
    </Card>
  );
};

const ResourcesAdmin = ({ resources, categories, deleteResource }) => {
  const [editing, setEditing] = useState(null);
  const confirmDelete = (row) => {
    if (!confirmAction(`Delete resource "${row.title}"? This cannot be undone.`)) return;
    deleteResource.mutate(row._id);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
      <ResourceForm categories={categories} editing={editing} onDone={() => setEditing(null)} />
      <DataTable
        rows={resources}
        columns={[
          { key: "title", header: "Title" },
          { key: "type", header: "Type" },
          { key: "provider", header: "Provider" },
          { key: "downloads", header: "Downloads" },
          {
            key: "actions",
            header: "",
            render: (row) => (
              <div className="flex justify-end gap-1">
                <Button variant="ghost" className="px-2" onClick={() => setEditing(row)} aria-label={`Edit ${row.title}`}>
                  <Edit3 className="h-4 w-4" />
                </Button>
                <Button variant="ghost" className="px-2 text-red-600" onClick={() => confirmDelete(row)} aria-label={`Delete ${row.title}`}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )
          }
        ]}
      />
    </div>
  );
};

const emptyResourceForm = {
  title: "",
  description: "",
  type: "guide",
  url: "",
  provider: "",
  category: "",
  tags: "",
  isFeatured: false
};

const ResourceForm = ({ categories, editing, onDone }) => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyResourceForm);

  useEffect(() => {
    if (!editing) return;
    setForm({
      title: editing.title || "",
      description: editing.description || "",
      type: editing.type || "guide",
      url: editing.url || "",
      provider: editing.provider || "",
      category: editing.category?._id || editing.category || "",
      tags: editing.tags?.join(", ") || "",
      isFeatured: Boolean(editing.isFeatured)
    });
  }, [editing]);

  const create = useMutation({
    mutationFn: (payload) => dashboardApi.createResource(formatTags(payload)),
    onSuccess: () => {
      toast.success("Resource created");
      setForm(emptyResourceForm);
      queryClient.invalidateQueries({ queryKey: ["admin-resources"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (error) => toast.error(error.message)
  });

  const updateResource = useMutation({
    mutationFn: ({ id, payload }) => dashboardApi.updateResource(id, formatTags(payload)),
    onSuccess: () => {
      toast.success("Resource updated");
      queryClient.invalidateQueries({ queryKey: ["admin-resources"] });
      setForm(emptyResourceForm);
      onDone();
    },
    onError: (error) => toast.error(error.message)
  });

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const cancel = () => {
    setForm(emptyResourceForm);
    onDone();
  };

  const submit = (event) => {
    event.preventDefault();
    if (editing) {
      updateResource.mutate({ id: editing._id, payload: form });
      return;
    }
    create.mutate(form);
  };

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-black">{editing ? "Edit Resource" : "Add Resource"}</h2>
        {editing && (
          <Button variant="ghost" className="px-2" onClick={cancel} aria-label="Cancel edit">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
      <form onSubmit={submit} className="mt-4 grid gap-3">
        <Input label="Title" value={form.title} onChange={(event) => update("title", event.target.value)} />
        <TextArea label="Description" value={form.description} onChange={(event) => update("description", event.target.value)} />
        <select value={form.type} onChange={(event) => update("type", event.target.value)} className="h-11 rounded-md border border-stone-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900">
          <option value="guide">Guide</option>
          <option value="template">Template</option>
          <option value="tool">Tool</option>
          <option value="checklist">Checklist</option>
          <option value="case-study">Case Study</option>
        </select>
        <select value={form.category} onChange={(event) => update("category", event.target.value)} className="h-11 rounded-md border border-stone-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900">
          <option value="">Select category</option>
          {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
        </select>
        <Input label="URL" value={form.url} onChange={(event) => update("url", event.target.value)} placeholder="https://example.com/resource" />
        <Input label="Provider" value={form.provider} onChange={(event) => update("provider", event.target.value)} />
        <Input label="Tags" value={form.tags} onChange={(event) => update("tags", event.target.value)} placeholder="legal, template, startup" />
        <label className="flex items-center gap-2 rounded-md border border-stone-200 p-3 text-sm font-semibold dark:border-zinc-700">
          <input type="checkbox" checked={form.isFeatured} onChange={(event) => update("isFeatured", event.target.checked)} />
          Featured resource
        </label>
        <Button type="submit" loading={create.isPending || updateResource.isPending}>{editing ? "Save Resource" : "Create Resource"}</Button>
      </form>
    </Card>
  );
};

const UsersAdmin = ({ users, deleteUser }) => {
  const confirmDelete = (row) => {
    if (!confirmAction(`Delete user "${row.name}" (${row.email})? This cannot be undone.`)) return;
    deleteUser.mutate(row._id);
  };

  return (
    <DataTable
      rows={users}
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
  );
};

const statusClasses = {
  new: "bg-teal-50 text-primary dark:bg-teal-950 dark:text-teal-100",
  read: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-100",
  resolved: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-100"
};

const ContactsAdmin = ({ contacts, updateContactStatus }) => {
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
              <p className="text-sm font-bold uppercase tracking-wide text-primary">Inbox</p>
              <h2 className="mt-1 text-xl font-black">Contact details</h2>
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

const formatTags = (payload) => ({
  ...payload,
  tags: typeof payload.tags === "string" ? payload.tags.split(",").map((tag) => tag.trim()).filter(Boolean) : payload.tags
});
