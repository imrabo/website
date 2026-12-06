export type CatalogKind = "connector" | "sub-agent";
export type CatalogStatus = "published" | "beta" | "coming-soon";

export interface CatalogEntry {
  slug: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  publisher: string;
  repository?: string;
  documentation?: string;
  version?: string;
  status: CatalogStatus;
  executionType?: string;
  capabilities: string[];
  authMethods: string[];
  supportedModels: string[];
  requiredConnectors: string[];
  featured: boolean;
  details: string;
}

interface RegistryEntry {
  id: string;
  name: string;
  description?: string;
  category?: string;
  version?: string;
  manifest?: string;
}

interface ConnectorManifest {
  schemaVersion?: number;
  id?: string;
  name?: string;
  description?: string;
  version?: string;
  type?: string;
  transport?: string;
  endpoint?: string;
  enabled?: boolean;
  auth?: { type?: string };
  authentication?: { type?: string };
  tools?: Array<{ name?: string; description?: string }>;
}

interface AgentManifest {
  schema_version?: number;
  id?: string;
  name?: string;
  description?: string;
  version?: string;
  type?: string;
  capabilities?: string[];
  dependencies?: {
    connectors?: Array<{ id?: string; required?: boolean; reason?: string }>;
    builtin?: string[];
  };
  llm?: { mode?: string; model?: string; models?: string[] };
}

interface ConnectorRegistry {
  connectors?: RegistryEntry[];
}

interface AgentRegistry {
  agents?: RegistryEntry[];
}

const SOURCES = {
  connector: {
    repository: "imrabo/connectors",
    registryUrl: "https://raw.githubusercontent.com/imrabo/connectors/main/registry.json",
  },
  "sub-agent": {
    repository: "imrabo/sub-agents",
    registryUrl: "https://raw.githubusercontent.com/imrabo/sub-agents/main/registry.json",
  },
};

const cache: Partial<Record<CatalogKind, Promise<CatalogEntry[]>>> = {};

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Unable to load public ImRabo catalog (${response.status}): ${url}`);
  }

  return (await response.json()) as T;
}

function cleanText(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim().slice(0, 4000) || fallback : fallback;
}

function cleanList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().slice(0, 240))
    .filter(Boolean)
    .slice(0, 40);
}

function safeManifestPath(kind: CatalogKind, entry: RegistryEntry): string | undefined {
  if (!entry.manifest) return undefined;
  const isValidId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id);
  const expectedPath = kind === "connector"
    ? `connectors/${entry.id}/connector.json`
    : `agents/${entry.id}/agent.json`;

  if (!isValidId || entry.manifest !== expectedPath) {
    return undefined;
  }

  return entry.manifest;
}

function categoryIcon(category: string, kind: CatalogKind): string {
  const normalized = category.toLowerCase();
  if (normalized.includes("developer")) return "⌘";
  if (normalized.includes("research") || normalized.includes("science")) return "⌕";
  if (normalized.includes("documentation")) return "▤";
  if (normalized.includes("search")) return "⌕";
  if (normalized.includes("productivity")) return "✳";
  if (normalized.includes("electronics")) return "◈";
  return kind === "connector" ? "↔" : "✳";
}

function authLabel(type?: string): string {
  switch ((type ?? "none").toLowerCase()) {
    case "none":
      return "No credentials required";
    case "bearer":
      return "Bearer token";
    case "apikey":
    case "api_key":
      return "API key";
    case "basic":
      return "Username and password";
    case "oauth2":
      return "OAuth 2.0";
    case "custom":
      return "Custom authentication";
    default:
      return "Authentication details in manifest";
  }
}

async function loadConnectors(): Promise<CatalogEntry[]> {
  let registry: ConnectorRegistry;
  try {
    registry = await fetchJson<ConnectorRegistry>(SOURCES.connector.registryUrl);
  } catch (error) {
    // These registries live in private repositories. A public static-site build
    // has no credentials to read them, so keep the rest of the site buildable.
    console.warn("Connector catalog is unavailable during static generation:", error);
    return [];
  }
  const entries = Array.isArray(registry.connectors) ? registry.connectors : [];

  return Promise.all(
    entries.map(async (entry) => {
      const manifestPath = safeManifestPath("connector", entry);
      if (!manifestPath) return null;

      const manifestUrl = `https://raw.githubusercontent.com/${SOURCES.connector.repository}/main/${manifestPath}`;
      const manifest = await fetchJson<ConnectorManifest>(manifestUrl);
      const executionType = manifest.type ?? (
        manifest.transport === "streamableHttp" &&
        typeof manifest.endpoint === "string" &&
        manifest.endpoint.startsWith("https://")
          ? "mcp"
          : ""
      );
      if (manifest.id !== entry.id || !["mcp", "api", "builtin"].includes(executionType)) {
        throw new Error(`Invalid connector manifest for registry entry: ${entry.id}`);
      }
      const category = cleanText(entry.category, "Other");
      const tools = Array.isArray(manifest.tools) ? manifest.tools : [];

      return {
        slug: cleanText(entry.id),
        name: cleanText(entry.name, cleanText(manifest.name)),
        description: cleanText(entry.description, cleanText(manifest.description)),
        category,
        icon: categoryIcon(category, "connector"),
        publisher: "ImRabo",
        repository: `https://github.com/${SOURCES.connector.repository}/blob/main/${manifestPath}`,
        version: cleanText(entry.version, cleanText(manifest.version)),
        status: manifest.enabled === false ? "coming-soon" : "published",
        executionType: executionType.toUpperCase(),
        capabilities: tools
          .map((tool) => {
            const name = cleanText(tool.name);
            const description = cleanText(tool.description);
            return name ? (description ? `${name} — ${description}` : name) : "";
          })
          .filter(Boolean),
        authMethods: [authLabel(manifest.auth?.type ?? manifest.authentication?.type)],
        supportedModels: [],
        requiredConnectors: [],
        featured: false,
        details: cleanText(manifest.description, cleanText(entry.description)),
      } satisfies CatalogEntry;
    }),
  ).then((items) => items.filter((item) => item !== null) as CatalogEntry[]);
}

async function loadSubAgents(): Promise<CatalogEntry[]> {
  let registry: AgentRegistry;
  try {
    registry = await fetchJson<AgentRegistry>(SOURCES["sub-agent"].registryUrl);
  } catch (error) {
    // Sub-agent registry is private; do not let its absence block static pages.
    console.warn("Sub-agent catalog is unavailable during static generation:", error);
    return [];
  }
  const entries = Array.isArray(registry.agents) ? registry.agents : [];

  return Promise.all(
    entries.map(async (entry) => {
      const manifestPath = safeManifestPath("sub-agent", entry);
      if (!manifestPath) return null;

      const manifestUrl = `https://raw.githubusercontent.com/${SOURCES["sub-agent"].repository}/main/${manifestPath}`;
      const manifest = await fetchJson<AgentManifest>(manifestUrl);
      if (manifest.id !== entry.id || manifest.type !== "sub-agent") {
        throw new Error(`Invalid sub-agent manifest for registry entry: ${entry.id}`);
      }
      const category = cleanText(entry.category, "Other");
      const dependencies = Array.isArray(manifest.dependencies?.connectors)
        ? manifest.dependencies.connectors
        : [];
      const requiredConnectors = dependencies
        .filter((dependency) => typeof dependency.id === "string")
        .map((dependency) => {
          const requirement = dependency.required === false ? "optional" : "required";
          return `${dependency.id} (${requirement})`;
        });

      const modelMode = cleanText(manifest.llm?.mode);

      return {
        slug: cleanText(entry.id),
        name: cleanText(entry.name, cleanText(manifest.name)),
        description: cleanText(entry.description, cleanText(manifest.description)),
        category,
        icon: categoryIcon(category, "sub-agent"),
        publisher: "ImRabo",
        repository: `https://github.com/${SOURCES["sub-agent"].repository}/blob/main/${manifestPath}`,
        version: cleanText(entry.version, cleanText(manifest.version)),
        status: "published",
        executionType: "SUB-AGENT",
        capabilities: cleanList(manifest.capabilities),
        authMethods: [],
        supportedModels: [
          ...cleanList(manifest.llm?.models),
          ...cleanList(manifest.llm?.model ? [manifest.llm.model] : []),
          ...(modelMode === "inherit" ? ["Uses workspace model"] : []),
        ],
        requiredConnectors,
        featured: false,
        // Agent instructions and private configuration are intentionally excluded.
        details: cleanText(entry.description, cleanText(manifest.description)),
      } satisfies CatalogEntry;
    }),
  ).then((items) => items.filter((item) => item !== null) as CatalogEntry[]);
}

export async function getCatalog(kind: CatalogKind): Promise<CatalogEntry[]> {
  cache[kind] ??= kind === "connector" ? loadConnectors() : loadSubAgents();
  return cache[kind]!;
}

export function catalogHref(kind: CatalogKind, slug: string): string {
  return `/${kind === "connector" ? "connectors" : "sub-agents"}/${slug}/`;
}
