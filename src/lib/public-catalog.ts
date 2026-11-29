export type CatalogKind = "connector" | "sub-agent";

export interface CatalogEntry {
  slug: string;
  name: string;
  description: string;
  category: string;
  icon?: string;
  logo?: string;
  publisher: string;
  repository?: string;
  website?: string;
  documentation?: string;
  version?: string;
  status?: "available" | "coming-soon" | "beta";
  capabilities?: string[];
  authMethods?: string[];
  supportedModels?: string[];
  requiredConnectors?: string[];
  tags?: string[];
  featured?: boolean;
  details?: string;
}

interface CatalogFile {
  entries?: CatalogEntry[];
}

/**
 * Public catalogs are deliberately separate from backend operational records.
 * Only allow-listed metadata from these JSON files is rendered by the website.
 */
const catalogFiles: Record<CatalogKind, () => Promise<CatalogFile>> = {
  connector: () => import("../../data/connectors.json"),
  "sub-agent": () => import("../../data/sub-agents.json"),
};

const safeExternalUrl = (value?: string): string | undefined => {
  if (!value) return undefined;

  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
};

const cleanText = (value: unknown, fallback = ""): string =>
  typeof value === "string" ? value.trim().slice(0, 4000) || fallback : fallback;

const cleanList = (value: unknown): string[] =>
  Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim().slice(0, 120))
        .filter(Boolean)
        .slice(0, 24)
    : [];

export async function getCatalog(kind: CatalogKind): Promise<CatalogEntry[]> {
  const catalog = await catalogFiles[kind]();
  const entries = Array.isArray(catalog.entries) ? catalog.entries : [];

  return entries
    .filter(
      (entry) =>
        entry &&
        typeof entry.slug === "string" &&
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug) &&
        typeof entry.name === "string" &&
        typeof entry.description === "string" &&
        typeof entry.category === "string" &&
        typeof entry.publisher === "string",
    )
    .map((entry) => ({
      slug: cleanText(entry.slug),
      name: cleanText(entry.name),
      description: cleanText(entry.description),
      category: cleanText(entry.category, "Other"),
      icon: cleanText(entry.icon, "⬡"),
      logo: safeExternalUrl(entry.logo),
      publisher: cleanText(entry.publisher),
      repository: safeExternalUrl(entry.repository),
      website: safeExternalUrl(entry.website),
      documentation: safeExternalUrl(entry.documentation),
      version: cleanText(entry.version),
      status:
        entry.status === "beta" || entry.status === "coming-soon"
          ? entry.status
          : "available",
      capabilities: cleanList(entry.capabilities),
      authMethods: cleanList(entry.authMethods),
      supportedModels: cleanList(entry.supportedModels),
      requiredConnectors: cleanList(entry.requiredConnectors),
      tags: cleanList(entry.tags),
      featured: entry.featured === true,
      details: cleanText(entry.details),
    }));
}

export function catalogHref(kind: CatalogKind, slug: string): string {
  return `/${kind === "connector" ? "connectors" : "sub-agents"}/${slug}/`;
}
