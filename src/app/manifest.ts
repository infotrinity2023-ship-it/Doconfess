import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DoConfess",
    short_name: "DoConfess",
    description: "Feel free to express yourself",
    start_url: "/",
    display: "standalone",
    background_color: "#07060f",
    theme_color: "#07060f",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
