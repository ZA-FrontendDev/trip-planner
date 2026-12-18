import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Sora, Geist } from "next/font/google";

import "./globals.css";
import "./travel.css";
import "./admin.css";
import { cn } from "@/lib/utils";
import { ConvexClientProvider } from "./convex-client-provider";
import { TooltipProvider } from "@/components/ui/tooltip";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display"
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body"
});

export const metadata: Metadata = {
  title: "PakTrips | Your next northern adventure",
  description: "Discover northern Pakistan your way. Explore mountain escapes, personalize your hotels and transport, and preview your journey with PakTrips."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body suppressHydrationWarning className={`${sora.variable} ${jakarta.variable}`}>
        <TooltipProvider>
          <ConvexClientProvider>{children}</ConvexClientProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
