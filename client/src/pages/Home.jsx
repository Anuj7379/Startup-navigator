import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BarChart3, Bot, CheckCircle2, Compass, Sparkles } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Badge } from "../components/Badge";
import { contentApi } from "../api/endpoints";

export const Home = () => {
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: contentApi.categories });

  return (
    <div>
      <section className="relative overflow-hidden border-b border-stone-200 bg-[#fbfbf8] dark:border-zinc-800 dark:bg-[#090f0f]">
        <img
          src="https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=1800&q=80"
          alt="Founders planning a startup strategy"
          className="absolute inset-0 h-full w-full object-cover opacity-20 dark:opacity-14"
        />
        <div className="relative mx-auto grid min-h-[78vh] max-w-7xl items-center gap-10 px-4 py-16 lg:grid-cols-[1.05fr_0.95fr]">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            <Badge>
              <Sparkles className="mr-1 h-3.5 w-3.5" />
              AI-powered founder operating system
            </Badge>
            <h1 className="mt-5 max-w-4xl text-4xl font-black leading-tight text-slate-950 dark:text-white sm:text-5xl lg:text-6xl">
              Startup Navigator
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              A comprehensive guide to startup decisions, internal knowledge search, curated resources, and admin-managed founder playbooks.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/topics">
                <Button>
                  Explore Topics
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/ai-search">
                <Button variant="outline">
                  Ask AI
                  <Bot className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
          <Card className="hidden lg:block">
            <div className="grid gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Founder readiness</p>
                  <p className="text-3xl font-black">82%</p>
                </div>
                <BarChart3 className="h-9 w-9 text-accent" />
              </div>
              {["Validate ICP", "Prepare pitch story", "Map compliance", "Build resource room"].map((item, index) => (
                <div key={item} className="flex items-center justify-between rounded-md bg-stone-50 p-3 dark:bg-zinc-900">
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <CheckCircle2 className="h-4 w-4 text-accent" />
                    {item}
                  </span>
                  <span className="text-xs font-bold text-slate-400">Q{index + 1}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-primary">Knowledge base</p>
            <h2 className="mt-2 text-3xl font-black">Explore startup operating topics</h2>
          </div>
          <Link className="hidden text-sm font-bold text-primary sm:inline" to="/topics">
            View all
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.slice(0, 8).map((category) => (
            <Link key={category._id} to={`/topics?category=${category._id}`}>
              <Card className="h-full transition hover:-translate-y-1 hover:shadow-xl">
                <Compass className="h-6 w-6 text-primary" />
                <h3 className="mt-4 font-black">{category.name}</h3>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500 dark:text-slate-400">{category.description}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
