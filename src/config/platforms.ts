export const platforms = [
  {
    name: "Web",
    status: "Workspace URL requires release verification",
    description: "The public website links to the web workspace. Confirm its production deployment and feature parity before relying on it as the primary supported client.",
    href: "https://workspace.imrabo.strix.website",
    external: true,
  },
  {
    name: "Mobile",
    status: "Android preview",
    description: "An Android preview APK is published through the official ImRabo application releases. Treat it as a preview, not a stable store release.",
    href: "/download/",
    external: false,
  },
  {
    name: "Desktop",
    status: "Windows and Linux packages published",
    description: "The desktop repository publishes Windows x64 and Linux x86_64 packages. Linux distribution compatibility varies by package and target system.",
    href: "/download/desktop/",
    external: false,
  },
  {
    name: "CLI",
    status: "Published npm package",
    description: "The ImRabo CLI package is published on npm. Use its package documentation for current supported commands and runtime requirements.",
    href: "https://www.npmjs.com/package/@imrabo/cli",
    external: true,
  },
] as const;
