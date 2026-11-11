import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { CalendarWidget } from '@/components/calendar/WorkspaceCalendar';
import {
  WelcomeBanner, MembersCard, DataCard, ImpactCard, StatisticsCard, BrainstormWidget, FeatureCard, LastVideosPanel, NotificationsPanel,
} from "@/components/dashboard/Cards";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Coreply" },
      { name: "description", content: "Your Coreply workspace: members, statistics, videos and notifications at a glance." },
      { property: "og:title", content: "Dashboard — Coreply" },
      { property: "og:description", content: "Your Coreply workspace at a glance." },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  return (
    <AppShell>
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-3">
          <WelcomeBanner />
          <div className="grid gap-3 sm:grid-cols-[1.2fr_1fr_0.7fr]">
            <MembersCard />
            <DataCard />
            <ImpactCard />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <StatisticsCard />
            <div className="space-y-3">
              <BrainstormWidget />
              <FeatureCard />
            </div>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-1 xl:content-start">
          <CalendarWidget />
          <LastVideosPanel />
          <NotificationsPanel />
        </div>
      </div>
    </AppShell>
  );
}
