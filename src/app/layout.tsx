import type { Metadata } from "next";
import { Geist } from "next/font/google";

import "./globals.css";

// Load and optimize the application font
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

// Application metadata
export const metadata: Metadata = {
  title: {
    default: "Milicsi AI",
    template: "%s | Milicsi AI",
  },

  description:
    "Milicsi AI is your intelligent workspace for AI chat, image creation, image editing, and document research.",

  applicationName: "Milicsi AI",

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
  },
};

// Global layout shared by all routes
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={geist.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
