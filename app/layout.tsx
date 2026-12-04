import type { Metadata, Viewport } from "next";
import "./globals.css";
import PWARegister from "./PWARegister";

export const metadata: Metadata = {
  title: "KRILLIN — Meetings that move work forward",
  description: "Video meetings, smart time management and AI-powered meeting notes.",
  applicationName: "KRILLIN",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "KRILLIN",
  },
  icons: {
    icon: "/icon-192.png",
    apple: "/apple-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <PWARegister />
        {children}
      </body>
    </html>
  );
}
