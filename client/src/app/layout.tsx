import { ReactNode } from "react";

import type { Metadata } from "next";
import { Albert_Sans, Inter_Tight } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";
import { PreferencesStoreProvider } from "@/stores/preferences/preferences-provider";

import "./globals.css";

// Corporate theme fonts
const albertSans = Albert_Sans({
  subsets: ["latin"],
  variable: "--font-albert-sans",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
});

export const metadata: Metadata = {
  title: "Electronics E-commerce Platform",
  description: "Comprehensive electronics e-commerce platform with admin panel and customer shop",
  keywords: ["electronics", "e-commerce", "shopping", "admin panel", "online store"],
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  // Default to light theme and corporate preset for server-side rendering
  // Client-side preferences will be loaded from localStorage
  const themeMode = "light";
  const themePreset = "corporate";

  return (
    <html
      lang="en"
      className={themeMode === "dark" ? "dark" : ""}
      data-theme-preset={themePreset}
      suppressHydrationWarning
    >
      <body className={`${albertSans.variable} ${interTight.variable} min-h-screen antialiased`}>
        <PreferencesStoreProvider themeMode={themeMode} themePreset={themePreset}>
          {children}
          <Toaster />
        </PreferencesStoreProvider>
      </body>
    </html>
  );
}
