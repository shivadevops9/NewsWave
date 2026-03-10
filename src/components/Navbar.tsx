"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Bookmark, User, Bell, Menu, X, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/Button";
import { useAuthUser } from "@/contexts/AuthUserContext";
import { SearchBar } from "./SearchBar";
import { signIn, signOut } from "next-auth/react";

interface NavbarProps {
  onMenuToggle?: () => void;
  sidebarOpen?: boolean;
}

export function Navbar({ onMenuToggle, sidebarOpen }: NavbarProps) {
  const { isLoggedIn, isLoading, displayName, displayImage, bookmarkIds, guestProfile, setOnboarding } = useAuthUser();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-white/90 dark:bg-gray-950/90 backdrop-blur-xl border-b border-gray-200/60 dark:border-gray-800/60 shadow-sm"
          : "bg-white/80 dark:bg-gray-950/80 backdrop-blur-md"
      )}>
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={onMenuToggle}
                className="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <Link href="/" className="flex items-center gap-2.5 group">
                <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-blue-500/30 transition-shadow">
                  <Zap className="w-4.5 h-4.5 text-white fill-white" />
                </div>
                <span className="font-bold text-xl text-gray-900 dark:text-white tracking-tight">
                  News<span className="text-blue-600">Wave</span>
                </span>
              </Link>
            </div>

            <div className="hidden md:flex items-center gap-1 flex-1 max-w-lg mx-8">
              <SearchBar />
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setSearchOpen(true)}
                className="md:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-400"
              >
                <Search className="w-5 h-5" />
              </button>

              <Link href="/bookmarks">
                <button className="relative p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-400">
                  <Bookmark className="w-5 h-5" />
                  {bookmarkIds.length > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-blue-600 rounded-full" />
                  )}
                </button>
              </Link>

              <button className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-400">
                <Bell className="w-5 h-5" />
              </button>

              {isLoading ? (
                <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse" />
              ) : isLoggedIn ? (
                <div className="relative group">
                  <button className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    {displayImage ? (
                      <img src={displayImage} alt={displayName} className="w-7 h-7 rounded-full object-cover" />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
                        {displayName.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="hidden sm:block text-sm font-medium text-gray-700 dark:text-gray-300">
                      {displayName.split(" ")[0]}
                    </span>
                  </button>
                  {/* Dropdown */}
                  <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-xl shadow-black/10 py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
                    <Link href="/profile">
                      <div className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                        <User className="w-4 h-4" /> Profile
                      </div>
                    </Link>
                    <Link href="/bookmarks">
                      <div className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                        <Bookmark className="w-4 h-4" /> Bookmarks
                      </div>
                    </Link>
                    <div className="border-t border-gray-100 dark:border-gray-800 my-1" />
                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-red-50 dark:hover:bg-red-900/10 text-sm text-red-500 cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                      Sign out
                    </button>
                  </div>
                </div>
              ) : guestProfile ? (
                <div className="flex items-center gap-1">
                  <Link href="/profile">
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                      <div className="w-7 h-7 rounded-full bg-gray-400 flex items-center justify-center text-white text-xs font-bold">
                        {guestProfile.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="hidden sm:block text-sm font-medium text-gray-700 dark:text-gray-300">
                        {guestProfile.name.split(" ")[0]}
                      </span>
                    </button>
                  </Link>
                  <Button size="sm" variant="secondary" onClick={() => signIn("google", { callbackUrl: "/" })} className="hidden sm:flex">
                    Sign in
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2 ml-1">
                  <Button size="sm" variant="secondary" onClick={() => setOnboarding(true)} className="hidden sm:flex">
                    <User className="w-4 h-4" /> Guest
                  </Button>
                  <Button size="sm" onClick={() => signIn("google", { callbackUrl: "/" })}>
                    <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                    Sign in with Google
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {searchOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-white dark:bg-gray-950 p-4 pt-16">
          <button
            onClick={() => setSearchOpen(false)}
            className="absolute top-4 right-4 p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="mt-4">
            <SearchBar autoFocus onSearch={() => setSearchOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
