import type { Metadata, Viewport } from "next";
import "./globals.css";
import "../components/ui.css";
export const metadata: Metadata = {
  title: "Coffee",
  description: "Espresso dial-in tracker",
  appleWebApp: { capable: true, title: "Coffee" },
};
// Must match --surface in globals.css (the browser cannot read CSS variables here).
export const viewport: Viewport = { themeColor: "#fffdfb" };
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
