import { Link, useRouterState } from "@tanstack/react-router";
import {Button} from '@/components/ui/button';
import {useAccount} from '@/components/agent/AccountProvider';
import {useNavigate} from '@tanstack/react-router';
import {useQueryClient} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {
  LayoutGrid, PlayCircle, Users, Boxes, Bookmark, Cloud, MessageSquare, Settings, LogOut, CalendarDays, Bot,
} from "lucide-react";

export const navItems = [
  { label: "Dashboard", to: "/", icon: LayoutGrid },
  { label: "Calendar", to: "/calendar", icon: CalendarDays },
  { label: "Agent", to: "/agent", icon: Bot },
  { label: "Videos", to: "/videos", icon: PlayCircle },
  { label: "Members", to: "/members", icon: Users },
  { label: "Workspace apps", to: "/apps", icon: Boxes },
  { label: "Saved for later", to: "/saved", icon: Bookmark },
  { label: "Cloud", to: "/cloud", icon: Cloud },
  { label: "Messages", to: "/messages", icon: MessageSquare },
] as const;

const bottom = [
  { label: "Settings", to: "/settings", icon: Settings },
  { label: "Account", to: "/account", icon: Users },
] as const;

function NavIcon({ label, to, icon: Icon, active, expanded = false }: { label: string; to: string; icon: typeof LayoutGrid; active: boolean; expanded?: boolean }) {
  return (
    <Link
      to={to}
      aria-label={label}
      title={label}
      className={`group relative flex h-10 shrink-0 items-center rounded-xl transition-colors ${expanded ? 'w-full gap-3 px-3' : 'w-10 justify-center'} ${
        active ? "bg-sidebar-primary text-sidebar-primary-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
      }`}
    >
      <Icon className="h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-110" strokeWidth={1.8} />
      {expanded && <span className="whitespace-nowrap text-xs">{label}</span>}
      <span className={`pointer-events-none absolute left-12 z-50 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[11px] text-ink-foreground opacity-0 transition-opacity group-hover:opacity-100 ${expanded ? 'hidden' : 'hidden md:block'}`}>
        {label}
      </span>
    </Link>
  );
}

export function Sidebar({ expanded = false }: { expanded?: boolean }) {
  const {user}=useAccount();const query=useQueryClient(),navigate=useNavigate();
  const signOut=async()=>{await query.cancelQueries();query.clear();await supabase.auth.signOut();await navigate({to:'/agent',replace:true});};
  const path = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (to: string) => (to === "/" ? path === "/" : path.startsWith(to));
  return (
    <>
      <aside className={`fixed inset-y-3 left-3 z-40 hidden flex-col items-center rounded-2xl bg-sidebar px-3 py-4 transition-[width] duration-300 md:flex ${expanded ? 'w-56' : 'w-16'}`}>
        <div className="mb-5 flex items-center gap-3 self-start"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">C</div>{expanded && <span className="text-sm font-semibold text-ink-foreground">Coreply</span>}</div>
        <nav className="flex w-full flex-1 flex-col items-center gap-1 overflow-y-auto">
          {navItems.map((n) => <NavIcon key={n.to} {...n} active={isActive(n.to)} expanded={expanded} />)}
        </nav>
        <div className="flex w-full flex-col items-center gap-1 pt-3">
          {bottom.map((n) => <NavIcon key={n.to} {...n} active={isActive(n.to)} expanded={expanded} />)}
          {user&&<Button variant="ghost" title="Sign out" aria-label="Sign out" className={`h-10 text-sidebar-foreground hover:bg-sidebar-accent ${expanded?'w-full justify-start gap-3':'w-10'}`} onClick={signOut}><LogOut className="size-[18px]"/>{expanded&&<span className="text-xs">Sign out</span>}</Button>}
        </div>
      </aside>
      <nav className="fixed inset-x-2 bottom-2 z-40 flex justify-between overflow-x-auto rounded-2xl bg-sidebar p-1.5 md:hidden">
        {[...navItems, bottom[0]].map((n) => <NavIcon key={n.to} {...n} active={isActive(n.to)} />)}
      </nav>
    </>
  );
}
