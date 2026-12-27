import type { Metadata, Viewport } from "next";
import { Fraunces } from "next/font/google";
import "./globals.css";
import "../components/ui.css";
// Display face (headings and click numbers), downloaded at build time and served by the app.
const display = Fraunces({ subsets: ["latin"], axes: ["opsz"], variable: "--font-display-face" });

export const metadata: Metadata = {
  title: "Coffee",
  description: "Espresso dial-in tracker",
  appleWebApp: { capable: true, title: "Coffee" },
};
// Must match --surface in globals.css, light and dark (the browser cannot read CSS variables here).
export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fffdfb" },
    { media: "(prefers-color-scheme: dark)", color: "#221b17" },
  ],
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={display.variable}>
      <body>{children}</body>
    </html>
  );
}
