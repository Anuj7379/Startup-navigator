import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Bookmark, Download, ExternalLink, Search } from "lucide-react";
import { contentApi } from "../api/endpoints";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { CardSkeleton } from "../components/Skeleton";
import { EmptyState } from "../components/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useDebounce } from "../hooks/useDebounce";

const types = ["", "guide", "template", "tool", "checklist", "case-study"];

export const Resources = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const debounced = useDebounce(q);
  const { data, isLoading } = useQuery({ queryKey: ["resources", debounced, type], queryFn: () => contentApi.resources({ q: debounced || undefined, type: type || undefined, limit: 12 }) });
  const { data: bookmarks = [] } = useQuery({
    queryKey: ["bookmarks"],
    queryFn: contentApi.bookmarks,
    enabled: Boolean(user)
  });
  const savedResourceIds = new Set(bookmarks.filter((item) => item.itemType === "resource" && item.resource?._id).map((item) => item.resource._id));
  const bookmark = useMutation({
    mutationFn: contentApi.toggleBookmark,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(data.bookmarked ? "Saved resource" : "Removed bookmark");
    },
    onError: (error) => toast.error(error.message)
  });
  const resources = data?.data || [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-wide text-primary">Resources</p>
        <h1 className="mt-2 text-4xl font-black">Templates, guides, tools, and external downloads</h1>
      </div>
      <div className="mt-8 grid gap-3 lg:grid-cols-[1fr_220px]">
        <label className="relative">
          <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
          <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Search resources..." className="h-12 w-full rounded-md border border-stone-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-teal-100 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:ring-teal-950" />
        </label>
        <select value={type} onChange={(event) => setType(event.target.value)} className="h-12 rounded-md border border-stone-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900">
          {types.map((item) => <option key={item} value={item}>{item || "All types"}</option>)}
        </select>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {isLoading && Array.from({ length: 6 }).map((_, index) => <CardSkeleton key={index} />)}
        {!isLoading && resources.map((resource) => (
          <article key={resource._id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center justify-between gap-2">
              <Badge>{resource.type}</Badge>
              {user && (
                <Button
                  variant="ghost"
                  className={`px-2 ${savedResourceIds.has(resource._id) ? "text-primary" : ""}`}
                  onClick={() => bookmark.mutate({ itemType: "resource", itemId: resource._id })}
                  loading={bookmark.isPending && bookmark.variables?.itemId === resource._id}
                  aria-label={savedResourceIds.has(resource._id) ? `Remove ${resource.title} bookmark` : `Save ${resource.title}`}
                >
                  <Bookmark className={`h-4 w-4 ${savedResourceIds.has(resource._id) ? "fill-current" : ""}`} />
                </Button>
              )}
            </div>
            <h2 className="mt-4 text-xl font-black">{resource.title}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">{resource.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href={resource.url} target="_blank" rel="noreferrer">
                <Button variant="outline"><ExternalLink className="h-4 w-4" />Open</Button>
              </a>
              <a href={resource.fileUrl || resource.url} target="_blank" rel="noreferrer">
                <Button variant="ghost"><Download className="h-4 w-4" />Download</Button>
              </a>
            </div>
          </article>
        ))}
      </div>
      {!isLoading && resources.length === 0 && <div className="mt-8"><EmptyState title="No resources found" /></div>}
    </section>
  );
};
