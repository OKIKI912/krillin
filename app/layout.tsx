import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Krillin — Meetings that move work forward",
  description: "Video meetings, smart time management and AI-powered meeting notes.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
