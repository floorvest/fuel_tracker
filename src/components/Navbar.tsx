"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useState } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  const linkClass = (href: string) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      pathname.startsWith(href)
        ? "bg-blue-700 text-white"
        : "text-gray-300 hover:bg-blue-600 hover:text-white"
    }`;

  return (
    <nav className="bg-blue-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href="/dashboard" className="flex-shrink-0 text-white font-bold text-xl">
              ⛽ Fuel Tracker
            </Link>
            <div className="hidden md:block ml-10">
              <div className="flex space-x-2">
                <Link href="/dashboard" className={linkClass("/dashboard")}>
                  Dashboard
                </Link>
                <Link href="/entries" className={linkClass("/entries")}>
                  Entries
                </Link>
                <Link href="/calendar" className={linkClass("/calendar")}>
                  Calendar
                </Link>
                <Link href="/fuel-types" className={linkClass("/fuel-types")}>
                  Fuel Types
                </Link>
                <Link href="/profile" className={linkClass("/profile")}>
                  Profile
                </Link>
              </div>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <span className="text-gray-300 text-sm">
              {session?.user?.name || session?.user?.email}
            </span>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-medium"
            >
              Sign Out
            </button>
          </div>
          <div className="md:hidden">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="text-gray-300 hover:text-white p-2"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>
      {menuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <Link href="/dashboard" className={`block ${linkClass("/dashboard")}`} onClick={() => setMenuOpen(false)}>
              Dashboard
            </Link>
            <Link href="/entries" className={`block ${linkClass("/entries")}`} onClick={() => setMenuOpen(false)}>
              Entries
            </Link>
            <Link href="/calendar" className={`block ${linkClass("/calendar")}`} onClick={() => setMenuOpen(false)}>
              Calendar
            </Link>
            <Link href="/fuel-types" className={`block ${linkClass("/fuel-types")}`} onClick={() => setMenuOpen(false)}>
              Fuel Types
            </Link>
            <Link href="/profile" className={`block ${linkClass("/profile")}`} onClick={() => setMenuOpen(false)}>
              Profile
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-red-300 hover:bg-red-600 hover:text-white"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
