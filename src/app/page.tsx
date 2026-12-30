 "use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MessageSquareText, Star, Send, Pencil, Trash2, X, Check, Search, Sparkles, BarChart3, Users, LoaderCircle, Heart } from "lucide-react";

type Feedback = { id: string; name: string; message: string; rating: number; createdAt: string; updatedAt?: string };
const blank = { name: "", message: "", rating: 5 };

export default function Home() {
  const [items, setItems] = useState<Feedback[]>([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/feedback", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load feedback.");
      setItems(data);
      setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const filtered = useMemo(() => items.filter((item) => {
    const matchesQuery = `${item.name} ${item.message}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (filter === "all" || item.rating === Number(filter));
  }), [items, query, filter]);

  const average = items.length ? (items.reduce((sum, item) => sum + item.rating, 0) / items.length).toFixed(1) : "—";
  const reset = () => { setForm(blank); setEditing(null); };

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setNotice("");
    if (form.name.trim().length < 2) return setError("Name must contain at least 2 characters.");
    if (form.message.trim().length < 5) return setError("Message must contain at least 5 characters.");
    if (form.message.trim().length > 500) return setError("Message must be 500 characters or fewer.");
    setSaving(true);
    try {
      const response = await fetch("/api/feedback", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, id: editing })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Submission failed.");
      if (editing) setItems((old) => old.map((item) => item.id === editing ? data : item));
      else setItems((old) => [data, ...old]);
      reset(); setNotice(editing ? "Feedback updated successfully." : "Thanks! Your feedback has been submitted.");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save feedback."); }
    finally { setSaving(false); }
  }

  function startEdit(item: Feedback) {
    setEditing(item.id); setForm({ name: item.name, message: item.message, rating: item.rating });
    setError(""); setNotice(""); window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this feedback? This action cannot be undone.")) return;
    setError(""); setNotice("");
    try {
      const response = await fetch("/api/feedback", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Delete failed.");
      setItems((old) => old.filter((item) => item.id !== id));
      if (editing === id) reset();
      setNotice("Feedback deleted.");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to delete feedback."); }
  }

  return (
    <main className="min-h-screen bg-grid">
      <div className="pointer-events-none fixed -top-48 left-1/2 h-[440px] w-[720px] -translate-x-1/2 rounded-full bg-violet-600/15 blur-[120px]" />
      <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-8">
        <header className="flex items-center justify-between border-b border-white/10 pb-6">
          <a href="#" className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500 text-white shadow-lg shadow-violet-500/25"><MessageSquareText size={21}/></div>
            <div><div className="font-bold tracking-tight">FEEDBACK<span className="text-violet-400">.PORTAL</span></div><div className="text-[10px] tracking-[.22em] text-slate-500">VOICE MATTERS</div></div>
          </a>
          <div className="hidden items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-1.5 text-xs text-emerald-300 sm:flex"><span className="h-2 w-2 rounded-full bg-emerald-400"/> API CONNECTED</div>
        </header>

        <section className="py-12 text-center sm:py-16">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/5 px-3 py-1.5 text-xs text-violet-300"><Sparkles size={13}/> YOUR VOICE MAKES US BETTER</div>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">Every opinion <span className="bg-gradient-to-r from-violet-300 to-fuchsia-400 bg-clip-text text-transparent">counts.</span></h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">Share your thoughts, celebrate what works, and help make the experience even better. Your feedback makes a difference.</p>
        </section>

        <section className="mb-8 grid gap-3 sm:grid-cols-3">
          <Stat icon={<MessageSquareText size={18}/>} label="Total feedback" value={String(items.length)} detail="Community responses"/>
          <Stat icon={<Star size={18}/>} label="Average rating" value={average} detail="Out of 5 stars"/>
          <Stat icon={<Users size={18}/>} label="Community voices" value={String(new Set(items.map(x => x.name.toLowerCase())).size)} detail="Unique contributors"/>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[.88fr_1.12fr]">
          <section className="glass rounded-2xl p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div><div className="text-xs font-semibold tracking-[.18em] text-violet-300">{editing ? "UPDATE RESPONSE" : "LEAVE A REVIEW"}</div><h2 className="mt-2 text-xl font-semibold">{editing ? "Edit your feedback" : "Share your feedback"}</h2></div>
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500/10 text-violet-300"><Send size={18}/></div>
            </div>
            <form onSubmit={submit} className="space-y-5">
              <div><label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-300">Your name</label><input id="name" className="field" placeholder="Enter your name" value={form.name} maxLength={40} onChange={e => setForm({...form,name:e.target.value})}/><div className="mt-1 text-right text-[11px] text-slate-600">{form.name.length}/40</div></div>
              <div><label className="mb-2 block text-sm font-medium text-slate-300">Your rating</label><div className="flex items-center gap-2">{[1,2,3,4,5].map(n => <button type="button" key={n} aria-label={`Rate ${n} stars`} onClick={() => setForm({...form,rating:n})} className="rounded-lg p-1 transition hover:scale-110"><Star size={27} className={n <= form.rating ? "fill-amber-400 text-amber-400" : "text-slate-600"}/></button>)}<span className="ml-2 text-xs text-slate-400">{form.rating} out of 5</span></div></div>
              <div><label htmlFor="message" className="mb-2 block text-sm font-medium text-slate-300">Your message</label><textarea id="message" className="field min-h-32 resize-y" placeholder="Tell us about your experience..." value={form.message} maxLength={500} onChange={e => setForm({...form,message:e.target.value})}/><div className="mt-1 text-right text-[11px] text-slate-600">{form.message.length}/500</div></div>
              {error && <div role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 px-3 py-2.5 text-sm text-rose-300">{error}</div>}
              {notice && <div role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2.5 text-sm text-emerald-300">{notice}</div>}
              <div className="flex gap-3"><button disabled={saving} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400 disabled:opacity-60">{saving ? <LoaderCircle size={17} className="animate-spin"/> : editing ? <Check size={17}/> : <Send size={16}/>} {saving ? "Saving..." : editing ? "Save changes" : "Submit feedback"}</button>{editing && <button type="button" onClick={reset} className="rounded-xl border border-white/10 px-4 text-sm text-slate-300 hover:bg-white/5">Cancel</button>}</div>
            </form>
          </section>

          <section className="glass min-h-[480px] rounded-2xl p-5 sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><div className="text-xs font-semibold tracking-[.18em] text-violet-300">COMMUNITY WALL</div><h2 className="mt-2 text-xl font-semibold">What people are saying <span className="ml-1 text-sm font-normal text-slate-500">({items.length})</span></h2></div><div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-300"><Heart size={19}/></div></div>
            <div className="mb-5 flex flex-col gap-2 sm:flex-row"><div className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"/><input aria-label="Search feedback" className="field pl-9" placeholder="Search feedback..." value={query} onChange={e => setQuery(e.target.value)}/></div><select aria-label="Filter by rating" className="field sm:w-36" value={filter} onChange={e => setFilter(e.target.value)}><option value="all">All ratings</option>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} stars</option>)}</select></div>
            {loading ? <div className="flex h-64 items-center justify-center gap-2 text-sm text-slate-400"><LoaderCircle className="animate-spin" size={18}/> Loading feedback...</div> : filtered.length === 0 ? <div className="flex h-64 flex-col items-center justify-center text-center"><div className="mb-3 rounded-2xl bg-slate-800 p-4 text-slate-400"><MessageSquareText size={25}/></div><p className="font-medium text-slate-300">No feedback found</p><p className="mt-1 text-sm text-slate-500">Try another search or be the first to share.</p></div> : <div className="space-y-3">{filtered.map(item=><article key={item.id} className="rounded-xl border border-white/[.07] bg-slate-950/40 p-4 transition hover:border-violet-400/25"><div className="flex items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500/30 to-fuchsia-500/20 text-sm font-bold text-violet-200">{item.name.trim().charAt(0).toUpperCase()}</div><div className="min-w-0"><div className="truncate text-sm font-semibold text-slate-100">{item.name}</div><div className="mt-0.5 text-[11px] text-slate-500">{new Date(item.createdAt).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}{item.updatedAt ? " · edited" : ""}</div></div></div><div className="flex shrink-0 gap-0.5">{[1,2,3,4,5].map(n=><Star key={n} size={12} className={n<=item.rating ? "fill-amber-400 text-amber-400" : "text-slate-700"}/>)}</div></div><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-300">{item.message}</p><div className="mt-3 flex justify-end gap-2 border-t border-white/[.06] pt-3"><button onClick={()=>startEdit(item)} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-slate-400 transition hover:bg-violet-500/10 hover:text-violet-300"><Pencil size={13}/> Edit</button><button onClick={()=>void remove(item.id)} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300"><Trash2 size={13}/> Delete</button></div></article>)}</div>}
          </section>
        </div>
        <footer className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-slate-600 sm:flex-row"><span>© 2026 Feedback Portal. Built with Next.js.</span><span className="flex items-center gap-1">Made for the μLearn community <Heart size={12} className="text-rose-400"/></span></footer>
      </div>
    </main>
  );
}

function Stat({icon,label,value,detail}:{icon:React.ReactNode;label:string;value:string;detail:string}) {
  return <div className="glass flex items-center gap-4 rounded-2xl p-4"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-500/10 text-violet-300">{icon}</div><div className="min-w-0"><div className="text-xs text-slate-500">{label}</div><div className="mt-0.5 text-2xl font-semibold tracking-tight">{value}</div><div className="text-[11px] text-slate-600">{detail}</div></div></div>;
}