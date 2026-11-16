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
  title: "Garaad AI | Intelligent Workspace",
  description:
    "Garaad AI is an intelligent workspace for conversations, ideas, and AI-powered creativity.",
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
