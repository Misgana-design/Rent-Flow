"use client";

import Link from "next/link";
import { useState } from "react";

import { mockUsers } from "@/presentation/mocks/mock-data";

const navLinks = [
  { href: "/", label: "Explore Gear" },
  { href: "/bookings", label: "My Bookings" },
  { href: "/owner", label: "Owner Dashboard" },
] as const;

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [activeUser, setActiveUser] = useState(mockUsers[0]);

  function switchUser(userId: string) {
    const next = mockUsers.find((user) => user.id === userId);
    if (next) setActiveUser(next);
    setUserMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            R
          </span>
          RentFlow
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Mock auth / user switcher. Swap for real Supabase Auth later. */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setUserMenuOpen((open) => !open)}
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300"
              aria-haspopup="menu"
              aria-expanded={userMenuOpen}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                {activeUser.initials}
              </span>
              <span className="hidden sm:inline">{activeUser.name.split(" ")[0]}</span>
              <span className="text-xs text-slate-400">▾</span>
            </button>

            {userMenuOpen && (
              <div
                className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg"
                role="menu"
              >
                <p className="border-b border-slate-100 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Mock user switcher
                </p>
                {mockUsers.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => switchUser(user.id)}
                    className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm hover:bg-slate-50 ${
                      user.id === activeUser.id ? "bg-indigo-50/60" : ""
                    }`}
                    role="menuitem"
                  >
                    <span>
                      <span className="block font-medium text-slate-800">{user.name}</span>
                      <span className="block text-xs text-slate-400">{user.email}</span>
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs capitalize text-slate-500">
                      {user.role}
                    </span>
                  </button>
                ))}
                <div className="border-t border-slate-100">
                  <Link
                    href="/login"
                    className="block px-4 py-2.5 text-sm font-medium text-indigo-600 hover:bg-slate-50"
                  >
                    Log in / Sign up →
                  </Link>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Toggle navigation"
          >
            <span className="block h-0.5 w-5 bg-current" />
            <span className="mt-1 block h-0.5 w-5 bg-current" />
            <span className="mt-1 block h-0.5 w-5 bg-current" />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="flex flex-col gap-1 border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
