# ImRabo Website

Public website for the ImRabo platform, built with Astro, React and Tailwind CSS.

## Public directories

The website builds two public directories from the canonical GitHub registries:

- Connectors: https://github.com/imrabo/connectors
- Sub-agents: https://github.com/imrabo/sub-agents

At build time, Astro fetches each public `registry.json` and the manifests referenced by that registry. The site renders an allow-listed subset of descriptive metadata into static pages:

- `/connectors/` and `/connectors/[slug]/`
- `/sub-agents/` and `/sub-agents/[slug]/`

Connector cards show public names, descriptions, categories, versions, execution types, tool names/descriptions and a safe summary of authentication. Sub-agent cards show public names, descriptions, categories, versions, capabilities, supported model mode and declared connector dependencies.

The website intentionally does not render connector endpoints, authentication secret references, credential fields, access tokens, sub-agent instructions, workspace IDs, user IDs or private runtime configuration. Do not add those fields to the public page model.

To publish a directory item, update the corresponding source repository's registry and manifest, validate it using that repository's documented process, and merge the change to its default branch. The website will pick it up on the next website build.

## Development

Requirements: Node.js `>=22.23.4` and pnpm.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

## Checks and build

```bash
pnpm check
pnpm build
pnpm format:check
```
