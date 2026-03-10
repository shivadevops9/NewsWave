"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import {
  Flame, Globe, Cpu, TrendingUp, FlaskConical, Heart,
  Clapperboard, Trophy, Landmark, Leaf, Users, ChevronLeft, ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORIES } from "@/lib/constants";
import { Category } from "@/lib/types";

const ICON_MAP: Record<string, React.ElementType> = {
  Flame, Globe, Cpu, TrendingUp, FlaskConical, Heart,
  Clapperboard, Trophy, Landmark, Leaf, Users,
};

interface CategoryTabsProps {
  active: Category;
  onChange?: (cat: Category) => void;
  asLinks?: boolean;
}

export function CategoryTabs({ active, onChange, asLinks = false }: CategoryTabsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
  };

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    if (el) el.addEventListener("scroll", checkScroll);
    return () => el?.removeEventListener("scroll", checkScroll);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const activeEl = el.querySelector(`[data-active="true"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [active]);

  const scroll = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === "left" ? -200 : 200, behavior: "smooth" });
  };

  return (
    <div className="relative flex items-center">
      {canScrollLeft && (
        <button
          onClick={() => scroll("left")}
          className="absolute left-0 z-10 p-1.5 rounded-full bg-white dark:bg-gray-900 shadow-md border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      )}

      <div
        ref={scrollRef}
        className="flex gap-1 overflow-x-auto scrollbar-hide px-1 py-1"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {CATEGORIES.map(cat => {
          const Icon = ICON_MAP[cat.icon];
          const isActive = cat.id === active;

          const content = (
            <div
              data-active={isActive}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 cursor-pointer select-none",
                isActive
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-200 dark:shadow-blue-900/30"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100"
              )}
              onClick={() => !asLinks && onChange?.(cat.id)}
            >
              {Icon && <Icon className={cn("w-3.5 h-3.5", isActive ? "text-white" : cat.color)} />}
              {cat.label}
            </div>
          );

          if (asLinks) {
            return (
              <Link key={cat.id} href={`/category/${cat.id}`}>
                {content}
              </Link>
            );
          }

          return <div key={cat.id}>{content}</div>;
        })}
      </div>

      {canScrollRight && (
        <button
          onClick={() => scroll("right")}
          className="absolute right-0 z-10 p-1.5 rounded-full bg-white dark:bg-gray-900 shadow-md border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
