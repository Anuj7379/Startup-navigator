import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Clock3, Mail, MessageSquare, Send } from "lucide-react";
import { contactApi } from "../api/endpoints";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Input, TextArea } from "../components/Input";
import { useAuth } from "../context/AuthContext";

const emptyForm = { subject: "", message: "" };

export const Contact = () => {
  const { user } = useAuth();
  const [form, setForm] = useState(emptyForm);

  const submitContact = useMutation({
    mutationFn: contactApi.submit,
    onSuccess: () => {
      toast.success("Message sent to admin");
      setForm(emptyForm);
    },
    onError: (error) => toast.error(error.message)
  });

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    submitContact.mutate(form);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-primary">Contact Startup Navigator</p>
            <h1 className="mt-2 text-4xl font-black text-zinc-950 dark:text-white">Tell us what you need</h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-zinc-600 dark:text-zinc-300">
              Send your question, issue, or request from your user account. Admins can review the details from their dashboard.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <div className="rounded-lg border border-stone-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <Mail className="h-5 w-5 text-primary" />
              <p className="mt-3 text-sm font-bold">Account linked</p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{user?.email}</p>
            </div>
            <div className="rounded-lg border border-stone-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <Clock3 className="h-5 w-5 text-primary" />
              <p className="mt-3 text-sm font-bold">Admin review</p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">Your message appears in the admin dashboard.</p>
            </div>
            <div className="rounded-lg border border-stone-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <MessageSquare className="h-5 w-5 text-primary" />
              <p className="mt-3 text-sm font-bold">Clear details</p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">Add enough context so support can respond quickly.</p>
            </div>
          </div>
        </div>

        <Card>
          <h2 className="text-xl font-black">Send a message</h2>
          <form onSubmit={submit} className="mt-5 grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Name" value={user?.name || ""} readOnly className="bg-stone-50 dark:bg-zinc-800" />
              <Input label="Email" type="email" value={user?.email || ""} readOnly className="bg-stone-50 dark:bg-zinc-800" />
            </div>
            <Input
              label="Subject"
              value={form.subject}
              onChange={(event) => update("subject", event.target.value)}
              maxLength={140}
              placeholder="What should admin know?"
              required
            />
            <TextArea
              label="Message"
              value={form.message}
              onChange={(event) => update("message", event.target.value)}
              maxLength={2000}
              placeholder="Share the request, issue, or feedback..."
              required
              className="min-h-44"
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs font-medium text-zinc-500">{form.message.length}/2000 characters</span>
              <Button type="submit" loading={submitContact.isPending}>
                <Send className="h-4 w-4" />
                Send message
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </section>
  );
};
