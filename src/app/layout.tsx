import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: "Melodex",
  description: "Simple music trivia game powered by preview clips."
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f6f2ea] text-slate-800 antialiased">{children}</body>
    </html>
  );
}
