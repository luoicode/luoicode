import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./touch.css";

export const metadata: Metadata = {
  title: "AI Zoo — Biệt đội AI tí hon",
  description:
    "Vườn thú AI pixel: khám phá bốn khu làm việc, gặp gỡ các trợ lý AI và theo dõi nhiệm vụ trực tiếp. Có hướng dẫn từng bước cho người mới.",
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
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
