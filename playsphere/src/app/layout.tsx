import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PlaySphere — Your Complete Sports Identity Platform",
  description:
    "Discover venues, book turfs, track your game, build your sports legacy. The all-in-one platform for players, owners, and sports communities.",
  keywords: [
    "sports booking",
    "turf booking",
    "sports identity",
    "football",
    "cricket",
    "badminton",
    "venue discovery",
    "PlaySphere",
  ],
  openGraph: {
    title: "PlaySphere — Sports Identity Platform",
    description:
      "Book turfs, track performance, build your sports legacy. The complete sports ecosystem.",
    type: "website",
    siteName: "PlaySphere",
  },
  twitter: {
    card: "summary_large_image",
    title: "PlaySphere — Sports Identity Platform",
    description:
      "Book turfs, track performance, build your sports legacy.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
