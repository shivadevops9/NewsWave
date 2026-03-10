import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "NewsWave — World News, Your Way",
  description: "The best global news aggregator. Technology, business, world, science, health, entertainment and more — personalized for you.",
  keywords: ["news", "global news", "news aggregator", "technology news", "business news", "world news"],
  openGraph: {
    title: "NewsWave — World News, Your Way",
    description: "The best global news aggregator. Personalized news from Reuters, Bloomberg, BBC and 50+ top sources.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
