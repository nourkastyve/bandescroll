import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MUR 04 // Babillard Campus",
    short_name: "MUR 04",
    description: "Annonces, événements et offres de stages du campus.",
    start_url: "/",
    display: "standalone",
    background_color: "#F4F1EA",
    theme_color: "#121212",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
