import { Card } from "../components/Card";

export const About = () => (
  <section className="mx-auto max-w-5xl px-4 py-10">
    <h1 className="text-4xl font-black">About Startup Navigator</h1>
    <div className="mt-6 grid gap-5 md:grid-cols-3">
      {["Curated knowledge", "AI search", "Founder workflow"].map((title) => (
        <Card key={title}>
          <h2 className="font-black">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">A production-minded SaaS experience for entrepreneurs who need clear startup guidance, not scattered notes.</p>
        </Card>
      ))}
    </div>
  </section>
);
