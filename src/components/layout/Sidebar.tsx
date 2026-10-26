import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutGrid, PlayCircle, Users, Boxes, Bookmark, Cloud, MessageSquare, Settings, LogOut,
} from "lucide-react";

export const navItems = [
  { label: "Dashboard", to: "/", icon: LayoutGrid },
  { label: "Videos", to: "/videos", icon: PlayCircle },
  { label: "Members", to: "/members", icon: Users },
  { label: "Workspace apps", to: "/apps", icon: Boxes },
  { label: "Saved for later", to: "/saved", icon: Bookmark },
  { label: "Cloud", to: "/cloud", icon: Cloud },
  { label: "Messages", to: "/messages", icon: MessageSquare },
] as const;

const bottom = [
  { label: "Settings", to: "/settings", icon: Settings },
  { label: "Log out", to: "/account", icon: LogOut },
] as const;

function NavIcon({ label, to, icon: Icon, active }: { label: string; to: string; icon: typeof LayoutGrid; active: boolean }) {
  return (
    <Link
      to={to}
      aria-label={label}
      className={`group relative grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-colors ${
        active ? "bg-sidebar-primary text-sidebar-primary-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
      }`}
    >
      <Icon className="h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-110" strokeWidth={1.8} />
      <span className="pointer-events-none absolute left-12 z-50 hidden whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[11px] text-ink-foreground opacity-0 transition-opacity group-hover:opacity-100 md:block">
        {label}
      </span>
    </Link>
  );
}

export function Sidebar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (to: string) => (to === "/" ? path === "/" : path.startsWith(to));
  return (
    <>
      <aside className="fixed inset-y-3 left-3 z-40 hidden w-16 flex-col items-center rounded-2xl bg-sidebar py-4 md:flex">
        <div className="mb-6 grid h-9 w-9 place-items-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">C</div>
        <nav className="flex flex-1 flex-col items-center gap-2">
          {navItems.map((n) => <NavIcon key={n.to} {...n} active={isActive(n.to)} />)}
        </nav>
        <div className="flex flex-col items-center gap-2">
          {bottom.map((n) => <NavIcon key={n.to} {...n} active={isActive(n.to)} />)}
        </div>
      </aside>
      <nav className="fixed inset-x-2 bottom-2 z-40 flex justify-between overflow-x-auto rounded-2xl bg-sidebar p-1.5 md:hidden">
        {[...navItems, bottom[0]].map((n) => <NavIcon key={n.to} {...n} active={isActive(n.to)} />)}
      </nav>
    </>
  );
}
