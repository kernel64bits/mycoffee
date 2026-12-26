import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Coffee",
    short_name: "Coffee",
    description: "Espresso dial-in tracker",
    start_url: "/",
    display: "standalone",
    // Literal copies of --background and --surface in globals.css.
    background_color: "#f7f4ef",
    theme_color: "#fffdfb",
    icons: [192, 512].map((size) => ({
      src: `/icons/${size}`,
      sizes: `${size}x${size}`,
      type: "image/png",
    })),
  };
}
