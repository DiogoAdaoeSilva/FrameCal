import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Samsung Frame Calendar",
    short_name: "Frame Calendar",
    description: "Control the family calendar display from a phone.",
    start_url: "/admin",
    scope: "/",
    display: "standalone",
    background_color: "#f5f4ef",
    theme_color: "#f5f4ef",
    icons: [
      {
        src: "/pwa-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any"
      },
      {
        src: "/pwa-maskable-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable"
      }
    ],
    shortcuts: [
      {
        name: "Admin",
        short_name: "Admin",
        url: "/admin",
        description: "Open display settings"
      },
      {
        name: "Display",
        short_name: "Display",
        url: "/display",
        description: "Open the wall display"
      }
    ]
  };
}
