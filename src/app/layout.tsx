import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";

import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: "Melodex",
  description: "Simple music trivia game powered by preview clips.",
  icons: {
    icon: "/Logo.png"
  },
  openGraph: {
    title: "Melodex",
    description: "A fast music trivia game powered by real preview clips.",
    images: ["/Logo_Full.png"]
  },
  twitter: {
    card: "summary_large_image",
    title: "Melodex",
    description: "A fast music trivia game powered by real preview clips.",
    images: ["/Logo_Full.png"]
  }
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className="min-h-screen bg-[#f6f2ea] text-slate-800 antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
