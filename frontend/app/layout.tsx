import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Code2 } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "IV Prep — Java Interview Practice",
  description: "LeetCode-style Java interview prep with in-browser execution",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="h-full"
    >
      <body className="min-h-full bg-zinc-950 text-zinc-100 flex flex-col">
        <Providers>
          <header className="border-b border-zinc-800 px-6 py-3 flex items-center justify-between sticky top-0 z-50 bg-zinc-950/95 backdrop-blur">
            <Link href="/" className="flex items-center gap-2 font-semibold text-sm hover:text-zinc-300 transition-colors">
              <Code2 size={16} className="text-blue-400" />
              IV Prep
            </Link>
            <ThemeToggle />
          </header>
          <main className="flex-1 flex flex-col">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
