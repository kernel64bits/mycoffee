import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Coffee",
    short_name: "Coffee",
    description: "Espresso dial-in tracker",
    start_url: "/",
    display: "standalone",
    // Literal copies of the light --background and --surface in globals.css: a manifest has no dark variant.
    background_color: "#f7f4ef",
    theme_color: "#fffdfb",
    icons: [192, 512].map((size) => ({
      src: `/icons/${size}`,
      sizes: `${size}x${size}`,
      type: "image/png",
    })),
  };
}
