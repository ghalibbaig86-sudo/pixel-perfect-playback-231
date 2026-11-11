import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { SavedPage } from "@/components/saved/Saved";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "Saved for later — Coreply" },
      { name: "description", content: "Videos, docs and links you bookmarked across the Coreply workspace." },
      { property: "og:title", content: "Saved for later — Coreply" },
      { property: "og:description", content: "Videos, docs and links you bookmarked." },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: () => (
    <AppShell>
      <SavedPage />
    </AppShell>
  ),
});
