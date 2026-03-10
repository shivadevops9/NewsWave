"use client";

import React, { useState } from "react";
import { SessionWrapper } from "./SessionWrapper";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";
import { OnboardingModal } from "./OnboardingModal";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <SessionWrapper>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar
          onMenuToggle={() => setSidebarOpen(prev => !prev)}
          sidebarOpen={sidebarOpen}
        />
        <div className="flex pt-16">
          <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <main className="flex-1 lg:pl-64 min-w-0">
            <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              {children}
            </div>
          </main>
        </div>
        <OnboardingModal />
      </div>
    </SessionWrapper>
  );
}
