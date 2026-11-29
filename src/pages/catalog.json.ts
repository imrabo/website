import { getDiscoveryCategories } from "../lib/discovery-catalog";
import { getCatalog } from "../lib/public-catalog";

export async function GET() {
  const [connectors, subAgents] = await Promise.all([
    getCatalog("connector"),
    getCatalog("sub-agent"),
  ]);
  const categories = getDiscoveryCategories();
  const payload = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    description: "Public ImRabo discovery catalog. Editorial records are not live pricing, benchmark or compatibility guarantees.",
    categories: [
      ...categories.map((category) => ({
        slug: category.slug,
        title: category.title,
        kind: category.kind,
        route: category.route,
        description: category.description,
        count: category.items.length,
      })),
      { slug: "connectors", title: "Connectors", kind: "connector", route: "/connectors/", count: connectors.length },
      { slug: "sub-agents", title: "Sub-agents", kind: "sub-agent", route: "/sub-agents/", count: subAgents.length },
    ],
    entries: [
      ...categories.flatMap((category) => category.items),
      ...connectors.map((entry) => ({ ...entry, kind: "connector" })),
      ...subAgents.map((entry) => ({ ...entry, kind: "sub-agent" })),
    ],
  };
  return new Response(JSON.stringify(payload), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600",
    },
  });
}
