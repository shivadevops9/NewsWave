"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Flame, Globe, Cpu, TrendingUp, FlaskConical, Heart,
  Clapperboard, Trophy, Landmark, Leaf, Users, Bookmark, Settings, Home
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORIES } from "@/lib/constants";
import { useAuthUser } from "@/contexts/AuthUserContext";

const ICON_MAP: Record<string, React.ElementType> = {
  Flame, Globe, Cpu, TrendingUp, FlaskConical, Heart,
  Clapperboard, Trophy, Landmark, Leaf, Users,
};

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { guestProfile, isLoggedIn, bookmarkIds, interests } = useAuthUser();
  const profile = guestProfile;

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/bookmarks", label: "Bookmarks", icon: Bookmark, badge: bookmarkIds.length },
  ];

  return (
    <>
      {open && (
        <div
          className="lg:hidden fixed inset-0 bg-black/30 backdrop-blur-sm z-30"
          onClick={onClose}
        />
      )}

      <aside className={cn(
        "fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-white/95 dark:bg-gray-950/95 backdrop-blur-xl border-r border-gray-200/60 dark:border-gray-800/60 z-40 flex flex-col transition-transform duration-300 ease-in-out",
        "lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex-1 overflow-y-auto py-4 px-3 scrollbar-hide">
          <div className="mb-6">
            {navItems.map(item => {
              const isActive = pathname === item.href;
              return (
                <Link key={item.href} href={item.href} onClick={onClose}>
                  <div className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-colors cursor-pointer",
                    isActive
                      ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400"
                      : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100"
                  )}>
                    <item.icon className="w-4.5 h-4.5 flex-shrink-0" />
                    <span className="text-sm font-medium flex-1">{item.label}</span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-full font-medium">
                        {item.badge}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-600 uppercase tracking-wider px-3 mb-2">
              Categories
            </p>
            {CATEGORIES.map(cat => {
              const Icon = ICON_MAP[cat.icon];
              const isActive = pathname === `/category/${cat.id}`;
              const isInterest = interests.includes(cat.id as import("@/lib/types").Category);

              return (
                <Link key={cat.id} href={`/category/${cat.id}`} onClick={onClose}>
                  <div className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 transition-colors cursor-pointer group",
                    isActive
                      ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400"
                      : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100"
                  )}>
                    {Icon && <Icon className={cn("w-4 h-4 flex-shrink-0", cat.color)} />}
                    <span className="text-sm font-medium flex-1">{cat.label}</span>
                    {isInterest && (
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="p-3 border-t border-gray-100 dark:border-gray-800">
          <Link href="/profile" onClick={onClose}>
            <div className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors cursor-pointer",
              "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
            )}>
              <Settings className="w-4 h-4" />
              <span className="text-sm font-medium">Settings & Profile</span>
            </div>
          </Link>
        </div>
      </aside>
    </>
  );
}
