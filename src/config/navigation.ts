export const navigation = [
  { label: "Product", href: "/download/", external: false },
  { label: "Pricing", href: "/pricing/", external: false },
  {
    label: "Developers",
    href: "/docs/",
    external: false,
    items: [
      { label: "Documentation", href: "/docs/" },
      { label: "Getting started", href: "/docs/getting-started/" },
      { label: "Installation", href: "/docs/installation/" },
      { label: "GitHub", href: "https://github.com/imrabo", external: true },
    ],
  },
  {
    label: "Company",
    href: "/about/",
    external: false,
    items: [
      { label: "About", href: "/about/" },
      { label: "Contact", href: "/contact/" },
      { label: "Community", href: "/community/" },
      { label: "Blog", href: "/blog/" },
    ],
  },
  { label: "Enterprise", href: "/enterprise/", external: false },
];
