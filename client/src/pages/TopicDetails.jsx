import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import toast from "react-hot-toast";
import { Bookmark, Clock, Eye, MoveLeft } from "lucide-react";
import { contentApi } from "../api/endpoints";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { Skeleton } from "../components/Skeleton";
import { useAuth } from "../context/AuthContext";

export const TopicDetails = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: article, isLoading } = useQuery({ queryKey: ["article", slug], queryFn: () => contentApi.article(slug) });
  const { data: bookmarks = [] } = useQuery({
    queryKey: ["bookmarks"],
    queryFn: contentApi.bookmarks,
    enabled: Boolean(user)
  });
  const isBookmarked = bookmarks.some((item) => item.itemType === "article" && item.article?._id === article?._id);
  const bookmark = useMutation({
    mutationFn: () => contentApi.toggleBookmark({ itemType: "article", itemId: article._id }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(data.bookmarked ? "Saved article" : "Removed bookmark");
    },
    onError: (error) => toast.error(error.message)
  });

  if (isLoading) {
    return <section className="mx-auto max-w-4xl px-4 py-10"><Skeleton className="h-10 w-2/3" /><Skeleton className="mt-5 h-96 w-full" /></section>;
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-10">
      <Link to="/topics" className="inline-flex items-center gap-2 text-sm font-bold text-primary">
        <MoveLeft className="h-4 w-4" />
        Back to topics
      </Link>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Badge>{article.category?.name}</Badge>
        <span className="inline-flex items-center gap-1 text-sm text-slate-500"><Clock className="h-4 w-4" />{article.readingTime} min read</span>
        <span className="inline-flex items-center gap-1 text-sm text-slate-500"><Eye className="h-4 w-4" />{article.views} views</span>
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <h1 className="text-4xl font-black leading-tight">{article.title}</h1>
        {user && (
          <Button variant="outline" onClick={() => bookmark.mutate()} loading={bookmark.isPending}>
            <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-current" : ""}`} />
            {isBookmarked ? "Saved" : "Save"}
          </Button>
        )}
      </div>
      <p className="mt-4 text-lg leading-8 text-slate-600 dark:text-slate-300">{article.excerpt}</p>
      <div className="prose-startup mt-8 rounded-lg border border-slate-200 bg-white p-6 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <ReactMarkdown>{article.content}</ReactMarkdown>
      </div>
    </article>
  );
};
