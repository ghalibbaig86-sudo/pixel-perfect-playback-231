import { useState } from "react";
import { toast } from "sonner";
import { Bookmark, ExternalLink, Folder, PlayCircle, FileText, Link2, RotateCcw } from "lucide-react";
import { savedItems, collections, thumbClass, type SavedType } from "@/data/mock";

const filters = ["All", "Videos", "Docs", "Links"] as const;
type Filter = (typeof filters)[number];
const map: Record<Exclude<Filter, "All">, SavedType> = { Videos: "Video", Docs: "Doc", Links: "Link" };
const typeIcon = { Video: PlayCircle, Doc: FileText, Link: Link2 };

export function SavedPage() {
  const [filter, setFilter] = useState<Filter>("All");
  const [removed, setRemoved] = useState<number[]>([]);
  const items = savedItems.filter((i) => filter === "All" || i.type === map[filter]);
  const savedCount = savedItems.length - removed.length;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold tracking-tight">Saved for later</h1>
          <p className="text-xs text-muted-foreground">Videos, docs and links you bookmarked across the workspace.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-card p-0.5 text-[11px]">
            {filters.map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`rounded-md px-3 py-1 ${filter === f ? "bg-ink font-medium text-ink-foreground" : "text-muted-foreground hover:text-foreground"}`}>{f}</button>
            ))}
          </div>
          <button
            disabled={removed.length === 0}
            onClick={() => { setRemoved([]); toast.success("All items restored"); }}
            className="inline-flex items-center gap-1 rounded-lg bg-card px-3 py-1.5 text-[11px] font-medium hover:bg-accent disabled:opacity-50"
          >
            <RotateCcw className="h-3 w-3" /> Restore all
          </button>
        </div>
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((it, idx) => {
            const off = removed.includes(it.id);
            const Icon = typeIcon[it.type];
            return (
              <article key={it.id} style={{ animationDelay: `${idx * 50}ms` }} className={`card-surface card-hover-lift animate-in-up p-3 transition-opacity ${off ? "opacity-50" : ""}`}>
                <div className={`relative aspect-[16/9] overflow-hidden rounded-lg ${thumbClass[it.tone]}`}>
                  {it.image ? <img src={it.image} alt="" loading="lazy" className="h-full w-full object-cover" /> : <Icon className="absolute inset-0 m-auto h-7 w-7 text-violet/60" />}
                  <span className="absolute left-2 top-2 rounded-full bg-card px-2 py-0.5 text-[10px] font-medium">{it.type}</span>
                </div>
                <h3 className="mt-2.5 line-clamp-2 text-[12px] font-semibold leading-snug">{it.title}</h3>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="truncate text-[10px] text-muted-foreground">{it.source}</p>
                  <div className="flex shrink-0 gap-1">
                    <button aria-label="Open" onClick={() => toast(`Opening “${it.title}” (demo)`)} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-muted"><ExternalLink className="h-3.5 w-3.5" /></button>
                    <button
                      aria-label={off ? "Save" : "Remove bookmark"}
                      onClick={() => { setRemoved((r) => off ? r.filter((x) => x !== it.id) : [...r, it.id]); toast(off ? "Saved again" : "Removed from saved"); }}
                      className="grid h-7 w-7 place-items-center rounded-md text-violet hover:bg-lavender"
                    >
                      <Bookmark className={`h-3.5 w-3.5 ${off ? "" : "fill-current"}`} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <aside className="card-surface card-hover-lift animate-in-up h-fit p-4" style={{ animationDelay: "120ms" }}>
          <h3 className="mb-3 text-[13px] font-semibold">Collections</h3>
          <ul className="space-y-1">
            {collections.map((c) => (
              <li key={c.name}>
                <button onClick={() => toast(`${c.name} (demo)`)} className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left hover:bg-muted">
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${thumbClass[c.tone]}`}><Folder className="h-3.5 w-3.5 text-violet" /></span>
                  <span className="min-w-0 flex-1 truncate text-[12px] font-medium">{c.name}</span>
                  <span className="text-[10px] text-muted-foreground">{c.count} {c.count === 1 ? "item" : "items"}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-xl bg-lavender p-4">
            <p className="text-3xl font-bold">{savedCount}</p>
            <p className="text-[11px] text-muted-foreground">items saved right now</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
