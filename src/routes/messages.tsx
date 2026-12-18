import { useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ChevronLeft, ChevronRight, Globe, MessageSquare, RefreshCw, Search, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { AccountAccess } from '@/components/agent/AccountAccess';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { listInbox } from '@/lib/messages.functions';
import { listAgents } from '@/lib/business-agents.functions';
import { inboxChannels } from '@/lib/messages';

export const Route = createFileRoute('/messages')({
  validateSearch: (raw: Record<string, unknown>): { channel?: string; agent?: string; q?: string; page?: number; conversation?: string } => ({
    ...(typeof raw['channel'] === 'string' ? { channel: raw['channel'] } : {}),
    ...(typeof raw['agent'] === 'string' ? { agent: raw['agent'] } : {}),
    ...(typeof raw['q'] === 'string' ? { q: raw['q'] } : {}),
    ...(typeof raw['page'] === 'number' ? { page: raw['page'] } : {}),
    ...(typeof raw['conversation'] === 'string' ? { conversation: raw['conversation'] } : {}),
  }),
  head: () => ({ meta: [
    { title: 'Messages — Coreply' },
    { name: 'description', content: 'Your saved customer conversations, together in the Coreply inbox.' },
    { property: 'og:title', content: 'Messages — Coreply' },
    { property: 'og:description', content: 'One workspace for your customer conversations.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: MessagesPage,
});

function MessagesPage() {
  return <AppShell><AccountAccess>{(user) => <Inbox key={user.id} userId={user.id} />}</AccountAccess></AppShell>;
}

function Inbox({ userId }: { userId: string }) {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const channel = inboxChannels.find((c) => c === search.channel) ?? 'All channels';
  const page = Number.isFinite(search.page) ? Math.max(1, Math.min(10000, Math.floor(search.page ?? 1))) : 1;
  const q = (search.q ?? '').slice(0, 120);
  const agent = search.agent && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(search.agent) ? search.agent : undefined;
  const [queryText, setQueryText] = useState(q);
  const load = useServerFn(listInbox);
  const loadAgents = useServerFn(listAgents);
  const inbox = useQuery({ queryKey: ['messages', userId, channel, agent, q, page], queryFn: () => load({ data: { channel, ...(agent ? { agent } : {}), q, page } }) });
  const agents = useQuery({ queryKey: ['inbox-agents', userId], queryFn: () => loadAgents() });
  const rows = inbox.data?.rows ?? [];
  const selected = rows.find((row) => row.id === search.conversation);
  const futureChannel = channel !== 'All channels' && channel !== 'Website';
  const update = (values: { channel?: string | undefined; agent?: string | undefined; q?: string | undefined; page?: number | undefined; conversation?: string | undefined }) => navigate({ search: (old) => {
    const next = { ...old, ...values };
    return {
      ...(next.channel ? { channel: next.channel } : {}),
      ...(next.agent ? { agent: next.agent } : {}),
      ...(next.q ? { q: next.q } : {}),
      ...(next.page ? { page: next.page } : {}),
      ...(next.conversation ? { conversation: next.conversation } : {}),
    };
  } });

  return <div className="space-y-4">
    <section className="animate-in-up flex items-center justify-between gap-4 rounded-2xl bg-lavender p-5 sm:p-6">
      <div className="min-w-0"><div className="mb-2 flex items-center gap-2 text-xs font-medium text-violet"><Sparkles className="size-3.5" /> YOUR CUSTOMER WORKSPACE</div><h1 className="text-2xl font-semibold tracking-tight">A little closer to your customers.</h1><p className="mt-2 text-sm text-muted-foreground">One inbox for every conversation. Same care, across every channel.</p></div>
      <span className="hidden size-16 shrink-0 place-items-center rounded-2xl bg-card/60 text-violet sm:grid"><MessageSquare className="size-7" strokeWidth={1.5} /></span>
    </section>

    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold">Messages</h2><p className="text-xs text-muted-foreground">Saved website chats are ready. More channels will join here when connected.</p></div><Button variant="secondary" className="rounded-full" disabled={inbox.isFetching} onClick={() => { void inbox.refetch(); void agents.refetch(); }}><RefreshCw className={`size-3.5 ${inbox.isFetching ? 'animate-spin' : ''}`} />Refresh inbox</Button></div>

    <nav aria-label="Message channels" className="clean-scroll flex gap-2 overflow-x-auto pb-1">{inboxChannels.map((c) => <Button key={c} variant="ghost" aria-pressed={channel === c} className={`shrink-0 rounded-full text-xs ${channel === c ? 'bg-ink text-ink-foreground hover:bg-ink hover:text-ink-foreground' : 'bg-card text-muted-foreground'}`} onClick={() => update({ channel: c, page: 1, conversation: undefined })}>{c}</Button>)}</nav>

    <section className="card-surface animate-in-up grid min-h-[560px] overflow-hidden md:grid-cols-[270px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)_220px]">
      <div className={`min-w-0 border-border md:border-r ${selected ? 'hidden md:block' : ''}`}>
        <div className="space-y-3 border-b border-border p-4">
          <form className="relative" onSubmit={(e) => { e.preventDefault(); void update({ q: queryText.trim(), page: 1, conversation: undefined }); }}><Search className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input aria-label="Search customer name" placeholder="Search customer name…" className="rounded-xl border-transparent bg-background pl-9 pr-16 text-xs" maxLength={120} value={queryText} onChange={(e) => setQueryText(e.target.value)} /><button className="absolute right-3 top-3 text-xs font-medium text-violet" type="submit">Search</button></form>
          <select aria-label="Filter by agent" className="w-full rounded-xl bg-background p-2.5 text-xs outline-offset-2" value={agent ?? ''} onChange={(e) => update({ agent: e.target.value || undefined, page: 1, conversation: undefined })}><option value="">All agents</option>{agents.data?.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
          {agents.isError && <p role="alert" className="text-xs text-destructive">Agent filters could not load. Refresh to try again.</p>}
          <div className="flex justify-between text-[11px] text-muted-foreground"><span>CONVERSATIONS</span><span>Page {page}</span></div>
        </div>
        <div className="clean-scroll max-h-[520px] overflow-y-auto p-2">
          {inbox.isPending && <p className="p-4 text-xs text-muted-foreground">Loading conversations…</p>}
          {inbox.isError && <p role="alert" className="p-4 text-xs text-destructive">Conversations could not be loaded. Refresh to try again.</p>}
          {!inbox.isPending && !inbox.isError && !rows.length && <p className="p-5 text-center text-sm text-muted-foreground">{futureChannel ? `No ${channel} connection yet.` : q ? 'No customers match this name.' : 'No saved conversations yet.'}</p>}
          {rows.map((row) => <button key={row.id} onClick={() => update({ conversation: row.id })} className={`mb-1 flex w-full gap-3 rounded-xl p-3 text-left transition-colors ${selected?.id === row.id ? 'bg-lavender' : 'hover:bg-background'}`}>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-violet">{(row.customer.name || 'Visitor').slice(0, 1).toUpperCase()}</span>
            <div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><p className="truncate text-xs font-semibold">{row.customer.name || 'Website visitor'}</p><span className="shrink-0 text-[10px] text-muted-foreground">{new Date(row.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span></div><p className="mt-1 truncate text-xs text-muted-foreground">{row.messages.at(-1)?.text || 'No text messages'}</p><p className="mt-2 flex items-center gap-1 text-[10px] text-violet"><Globe className="size-3" /><span className="truncate">Website · {row.agentName}</span></p></div>
          </button>)}
        </div>
        <div className="flex items-center justify-between border-t border-border p-3"><Button variant="ghost" size="sm" disabled={page === 1 || inbox.isFetching} onClick={() => update({ page: page - 1, conversation: undefined })}><ChevronLeft className="size-3" />Previous</Button><Button variant="ghost" size="sm" disabled={!inbox.data?.hasMore || inbox.isFetching} onClick={() => update({ page: page + 1, conversation: undefined })}>Next<ChevronRight className="size-3" /></Button></div>
      </div>

      {selected ? <div className="flex min-w-0 flex-col">
        <header className="flex items-center gap-3 border-b border-border p-4"><Button variant="ghost" size="icon" aria-label="Back to conversations" className="md:hidden" onClick={() => update({ conversation: undefined })}><ArrowLeft className="size-4" /></Button><div className="min-w-0"><h3 className="truncate text-sm font-semibold">{selected.customer.name || 'Website visitor'}</h3><p className="text-xs text-muted-foreground">Website · {selected.agentName}</p></div><span className="ml-auto shrink-0 rounded-full bg-mint px-2.5 py-1 text-[10px] font-medium">Saved chat</span></header>
        <div aria-label="Conversation transcript" className="clean-scroll flex max-h-[580px] min-h-[380px] flex-1 flex-col gap-4 overflow-y-auto bg-background/50 p-5"><p className="text-center text-[11px] text-muted-foreground">Started {new Date(selected.createdAt).toLocaleString()}</p>{selected.messages.map((message, index) => <div key={index} className={`max-w-[88%] ${message.role === 'customer' ? 'self-end' : 'self-start'}`}><p className="mb-1 text-[10px] text-muted-foreground">{message.role === 'customer' ? selected.customer.name || 'Customer' : selected.agentName}</p><p className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${message.role === 'customer' ? 'rounded-tr-sm bg-lavender' : 'rounded-tl-sm bg-card'}`}>{message.text}</p></div>)}{!selected.messages.length && <p className="text-sm text-muted-foreground">No text messages were saved for this conversation.</p>}</div>
        <div className="border-t border-border p-4"><p className="rounded-xl bg-background px-4 py-3 text-xs text-muted-foreground">Your agent handles website replies. Manual replies and human takeover are not available yet.</p></div>
      </div> : <div className="grid min-h-[380px] place-items-center p-8 text-center"><div className="max-w-sm"><span className="mx-auto mb-5 grid size-16 place-items-center rounded-2xl bg-lavender text-violet"><MessageSquare className="size-7" strokeWidth={1.5} /></span><h3 className="text-lg font-semibold">{futureChannel ? `${channel}, next in your inbox.` : 'Every conversation starts here.'}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{futureChannel ? `The ${channel} connection is not built yet. Once connected, its real customer messages will belong here alongside your website chats.` : rows.length ? 'Choose a customer on the left to read their full conversation and contact details.' : 'Publish your website agent and let customers start chatting. Their saved messages will appear here — no sample conversations.'}</p><Button asChild variant="secondary" className="mt-5 rounded-full"><Link to="/agent">Manage agents</Link></Button></div></div>}

      <aside aria-label="Customer details" className={`border-t border-border p-5 md:col-span-2 xl:col-span-1 xl:border-l xl:border-t-0 ${selected ? '' : 'hidden xl:block'}`}><h3 className="text-xs font-semibold">Customer details</h3>{selected ? <><div className="mb-5 mt-4 grid size-12 place-items-center rounded-2xl bg-lavender text-lg font-semibold text-violet">{(selected.customer.name || 'V').slice(0, 1).toUpperCase()}</div><dl className="space-y-4">{(['name', 'email', 'phone', 'company'] as const).map((key) => <div key={key}><dt className="text-[10px] capitalize text-muted-foreground">{key}</dt><dd className="mt-1 break-words text-xs">{selected.customer[key] || 'Not shared'}</dd></div>)}</dl><div className="mt-6 border-t border-border pt-4"><p className="text-[10px] text-muted-foreground">SUPPORT AGENT</p><Link to="/agent/$agentId" params={{ agentId: selected.agentId }} className="mt-2 block text-xs font-medium text-violet">{selected.agentName} →</Link></div></> : <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Contact details shared by your customer will appear here.</p>}<div className="mt-6 rounded-xl bg-background p-3"><p className="flex items-center gap-1.5 text-xs font-medium"><Globe className="size-3" /> Website inbox</p><p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">Only your account's customer conversations are visible here. Builder test chats stay out of your inbox.</p></div></aside>
    </section>
  </div>;
}