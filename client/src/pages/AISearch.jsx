import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import toast from "react-hot-toast";
import { Bot, Send, Sparkles } from "lucide-react";
import { aiApi } from "../api/endpoints";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { suggestedQuestions } from "../data/fallbackContent";

export const AISearch = () => {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const { data: history = [] } = useQuery({ queryKey: ["ai-history"], queryFn: aiApi.history, retry: false });
  const ask = useMutation({
    mutationFn: aiApi.ask,
    onSuccess: (data) => {
      setMessages((current) => [...current, { role: "assistant", content: data.answer, sources: data.sources }]);
      setQuestion("");
    },
    onError: (error) => toast.error(error.message)
  });

  const transcript = useMemo(() => (messages.length ? messages : history.slice(0, 3).flatMap((item) => [
    { role: "user", content: item.question },
    { role: "assistant", content: item.answer, sources: item.sources }
  ])), [messages, history]);

  const submit = (event) => {
    event.preventDefault();
    if (!question.trim()) return;
    setMessages((current) => [...current, { role: "user", content: question }]);
    ask.mutate(question);
  };

  return (
    <section className="mx-auto grid max-w-7xl gap-6 px-4 py-10 lg:grid-cols-[1fr_320px]">
      <div>
        <div className="mb-6">
          <p className="text-sm font-bold uppercase tracking-wide text-primary">AI Search</p>
          <h1 className="mt-2 text-4xl font-black">Ask the startup knowledge base</h1>
        </div>
        <Card className="min-h-[560px]">
          <div className="space-y-4">
            {transcript.length === 0 && (
              <div className="rounded-lg bg-slate-50 p-6 text-center dark:bg-slate-900">
                <Bot className="mx-auto h-10 w-10 text-primary" />
                <h2 className="mt-3 font-black">Startup Navigator AI is ready</h2>
                <p className="mt-1 text-sm text-slate-500">Ask about validation, fundraising, compliance, growth, hiring, AI tools, and more.</p>
              </div>
            )}
            {transcript.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`rounded-lg p-4 ${message.role === "user" ? "ml-auto max-w-2xl bg-primary text-white" : "mr-auto max-w-3xl bg-slate-50 text-slate-700 dark:bg-slate-900 dark:text-slate-200"}`}>
                {message.role === "assistant" ? <ReactMarkdown className="prose-startup">{message.content}</ReactMarkdown> : <p className="text-sm font-semibold">{message.content}</p>}
                {message.sources?.length > 0 && (
                  <div className="mt-3 border-t border-slate-200 pt-3 text-xs dark:border-slate-700">
                    <span className="font-bold">Sources: </span>
                    {message.sources.map((source) => source.title).join(", ")}
                  </div>
                )}
              </div>
            ))}
            {ask.isPending && <div className="mr-auto max-w-md rounded-lg bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-900">Typing a structured answer...</div>}
          </div>
          <form onSubmit={submit} className="mt-6 flex gap-2">
            <input
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Ask a startup question..."
              className="h-12 flex-1 rounded-md border border-stone-200 bg-white px-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-teal-100 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:ring-teal-950"
            />
            <Button type="submit" loading={ask.isPending}>
              <Send className="h-4 w-4" />
              Send
            </Button>
          </form>
        </Card>
      </div>
      <aside className="space-y-4">
        <Card>
          <h2 className="flex items-center gap-2 font-black"><Sparkles className="h-5 w-5 text-accent" />Suggested questions</h2>
          <div className="mt-4 grid gap-2">
            {suggestedQuestions.map((item) => (
              <button key={item} onClick={() => setQuestion(item)} className="rounded-md bg-stone-50 p-3 text-left text-sm font-semibold text-zinc-600 hover:bg-teal-50 hover:text-primary dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800">
                {item}
              </button>
            ))}
          </div>
        </Card>
      </aside>
    </section>
  );
};
