import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal } from "lucide-react";
import { contentApi } from "../api/endpoints";
import { Badge } from "../components/Badge";
import { CardSkeleton } from "../components/Skeleton";
import { EmptyState } from "../components/EmptyState";
import { useDebounce } from "../hooks/useDebounce";

export const ExploreTopics = () => {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") || "");
  const debounced = useDebounce(search);
  const category = params.get("category") || "";

  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: contentApi.categories });
  const { data, isLoading } = useQuery({
    queryKey: ["articles", debounced, category],
    queryFn: () => contentApi.articles({ q: debounced || undefined, category: category || undefined, limit: 12 })
  });

  const articles = data?.data || [];

  const setCategory = (value) => {
    const next = new URLSearchParams(params);
    value ? next.set("category", value) : next.delete("category");
    setParams(next);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-wide text-primary">Explore Topics</p>
        <h1 className="mt-2 text-4xl font-black">Founder playbooks for every startup decision</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">Search by category, tags, or founder problem. Results are stored as search history when the API is connected.</p>
      </div>

      <div className="mt-8 grid gap-3 lg:grid-cols-[1fr_260px]">
        <label className="relative">
          <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search funding, GST, pitch deck, validation..."
            className="h-12 w-full rounded-md border border-stone-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-teal-100 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:ring-teal-950"
          />
        </label>
        <label className="relative">
          <SlidersHorizontal className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="h-12 w-full rounded-md border border-stone-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-teal-100 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:ring-teal-950"
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {isLoading && Array.from({ length: 6 }).map((_, index) => <CardSkeleton key={index} />)}
        {!isLoading &&
          articles.map((article) => (
            <Link key={article._id} to={`/topics/${article.slug}`} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-soft dark:border-slate-800 dark:bg-slate-950">
              <Badge>{article.category?.name || "Startup"}</Badge>
              <h2 className="mt-4 text-xl font-black">{article.title}</h2>
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500 dark:text-slate-400">{article.excerpt}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {article.tags?.slice(0, 3).map((tag) => (
                  <span key={tag} className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                    {tag}
                  </span>
                ))}
              </div>
            </Link>
          ))}
      </div>
      {!isLoading && articles.length === 0 && <div className="mt-8"><EmptyState title="No articles found" /></div>}
    </section>
  );
};
