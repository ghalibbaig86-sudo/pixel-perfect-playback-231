import { useState, type ReactNode } from "react";
import { Search, Bell, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from '@/components/ui/button';
import { toast } from "sonner";
import { Sidebar } from "./Sidebar";
import {Link} from '@tanstack/react-router';
import {useAccount} from '@/components/agent/AccountProvider';

export function AppShell({ children }: { children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const {user}=useAccount();
  return (
    <div className="min-h-screen bg-background">
      <Sidebar expanded={expanded} />
      <div className={`px-3 pb-20 pt-3 transition-[padding] duration-300 md:pb-3 md:pr-4 ${expanded ? 'md:pl-[248px]' : 'md:pl-[88px]'}`}>
        <header className="mb-3 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <Button variant="ghost" size="icon" className="hidden h-8 w-8 md:inline-flex" aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'} title={expanded ? 'Collapse sidebar' : 'Expand sidebar'} onClick={() => setExpanded(!expanded)}>{expanded ? <PanelLeftClose /> : <PanelLeftOpen />}</Button>
            <span className="truncate text-sm font-semibold">Coreply</span>
            <span className="hidden text-xs text-muted-foreground sm:inline">/ Workspace</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <label className="hidden items-center gap-2 rounded-lg bg-card px-3 py-1.5 text-xs text-muted-foreground sm:flex">
              <Search className="h-3.5 w-3.5" />
              <input placeholder="Search" className="w-40 bg-transparent outline-none placeholder:text-muted-foreground" />
            </label>
            <button aria-label="Notifications" onClick={() => toast("You're all caught up")} className="grid h-8 w-8 place-items-center rounded-lg bg-card text-muted-foreground hover:text-foreground">
              <Bell className="h-4 w-4" />
            </button>
            <Button asChild variant="secondary" size="sm"><Link to={user?'/account':'/agent'}>{user?'My account':'Sign in'}</Link></Button>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
