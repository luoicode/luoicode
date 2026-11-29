import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./touch.css";

export const metadata: Metadata = {
  title: "AI Zoo — Big ideas. Wild little agents.",
  description:
    "Your AI agents, in their natural habitat. A living pixel-art workspace with real-time activity, playful habitats, and a little organized chaos.",
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#202a25",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
