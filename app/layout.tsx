import type { Metadata, Viewport } from "next";
import "./globals.css";
import PWARegister from "./PWARegister";
import ThemeToggle from "./ThemeToggle";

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
        <ThemeToggle />
        {children}
      </body>
    </html>
  );
}
