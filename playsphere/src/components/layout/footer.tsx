import Link from "next/link";
import { Dumbbell } from "lucide-react";

const footerLinks = [
  {
    title: "Platform",
    links: [
      { label: "Discover Venues", href: "/venues" },
      { label: "Pricing", href: "/pricing" },
      { label: "Leaderboards", href: "/leaderboards" },
      { label: "Communities", href: "/communities" },
    ],
  },
  {
    title: "For Players",
    links: [
      { label: "Dashboard", href: "/player" },
      { label: "My Bookings", href: "/player/bookings" },
      { label: "Sports Identity", href: "/player/identity" },
      { label: "Rewards", href: "/player/rewards" },
    ],
  },
  {
    title: "For Owners",
    links: [
      { label: "List Your Venue", href: "/owner" },
      { label: "Owner Dashboard", href: "/owner" },
      { label: "Analytics", href: "/owner/analytics" },
      { label: "Pricing Tools", href: "/owner/pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Careers", href: "/careers" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
                <Dumbbell className="h-4 w-4" />
              </div>
              <span className="text-lg font-bold">
                Play<span className="text-emerald-500">Sphere</span>
              </span>
            </Link>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-xs">
              The complete sports identity platform. Book turfs, track your game, build your legacy.
            </p>
          </div>

          {/* Link Groups */}
          {footerLinks.map((group) => (
            <div key={group.title}>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
                {group.title}
              </h3>
              <ul className="space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-zinc-400">
            &copy; {new Date().getFullYear()} PlaySphere. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
