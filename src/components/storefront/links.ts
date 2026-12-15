export const platforms = [
  { name: "PC", value: "PC" },
  { name: "PlayStation", value: "PlayStation" },
  { name: "Xbox", value: "Xbox" },
  { name: "Nintendo", value: "Nintendo" },
] as const;

export const shopLinks = [
  { label: "Browse all games", href: "/catalog" },
  ...platforms.map(({ name, value }) => ({ label: name, href: `/catalog?platform=${encodeURIComponent(value)}` })),
];

export const accountLinks = [
  { label: "My account", href: "/account" },
  { label: "Cart", href: "/cart" },
];
