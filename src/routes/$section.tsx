import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";

const sections: Record<string, string> = {
  videos: "Videos", members: "Members", apps: "Workspace apps", cloud: "Cloud",
  messages: "Messages", settings: "Settings", account: "Account",
};

export const Route = createFileRoute("/$section")({
  loader: ({ params }) => {
    const name = sections[params.section];
    if (!name) throw notFound();
    return { name };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.name ?? "Page"} — Coreply` },
      { name: "description", content: `${loaderData?.name ?? "This"} section of the Coreply workspace.` },
      { property: "og:title", content: `${loaderData?.name ?? "Page"} — Coreply` },
      { property: "og:description", content: "Coreply workspace section." },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: Section,
});

function Section() {
  const { name } = Route.useLoaderData();
  return (
    <AppShell>
      <div className="card-surface grid min-h-[60vh] place-items-center p-8 text-center">
        <div>
          <h1 className="text-lg font-semibold">{name}</h1>
          <p className="mt-1 text-xs text-muted-foreground">This section isn't built yet.</p>
          <Link to="/" className="mt-4 inline-block rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground">Back to dashboard</Link>
        </div>
      </div>
    </AppShell>
  );
}
