"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  LayoutDashboard,
  Home,
  Info,
  Users,
  Briefcase,
  FolderKanban,
  Images,
  MessageSquare,
  Quote,
  UserPlus,
  HelpCircle,
  Search,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Homepage", href: "/admin/homepage", icon: Home },
  { label: "About Us", href: "/admin/about", icon: Info },
  { label: "Team Members", href: "/admin/team", icon: Users },
  { label: "Services", href: "/admin/services", icon: Briefcase },
  { label: "Projects", href: "/admin/projects", icon: FolderKanban },
  { label: "Gallery", href: "/admin/gallery", icon: Images },
  { label: "Client Reviews", href: "/admin/reviews", icon: Quote },
  { label: "Careers / Jobs", href: "/admin/careers", icon: UserPlus },
  { label: "FAQs", href: "/admin/faqs", icon: HelpCircle },
  { label: "Contact Enquiries", href: "/admin/enquiries", icon: MessageSquare },
  { label: "SEO Management", href: "/admin/seo", icon: Search },
  { label: "Website Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAuthPage =
    pathname === "/admin/login" || pathname === "/admin/forgot-password";

  // Auto-logout when the browser tab/window is closed (sessionStorage clears on close,
  // while surviving page refreshes and in-app navigation).
  useEffect(() => {
    if (isAuthPage) return;
    if (typeof window === "undefined") return;

    const hasActiveTabSession = sessionStorage.getItem("pb_admin_session");
    if (!hasActiveTabSession) {
      const forceSignOut = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.replace("/admin/login");
        router.refresh();
      };
      forceSignOut();
    }
  }, [isAuthPage, router]);

  if (isAuthPage) {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("pb_admin_session");
    }
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-black/10">
      {/* Brand */}
      <div className="h-24 px-6 flex items-center justify-between border-b border-black/5">
        <Link href="/admin" className="flex items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo_new.png"
            alt="Plan Bē Logo"
            className="h-20 w-auto object-contain"
          />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-[#6A6A6A] hover:text-[#111111]"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-[#5A3728] text-white shadow-sm"
                  : "text-[#4A4A4A] hover:bg-[#F5F3EF] hover:text-[#111111]"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Actions */}
      <div className="p-3 border-t border-black/5 space-y-1">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 px-3.5 py-2 rounded-lg text-xs font-medium text-[#6A6A6A] hover:bg-[#F5F3EF] hover:text-[#111111] transition"
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          <span>View Public Site</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#F7F5F2] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 fixed inset-y-0 left-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-50">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white/90 backdrop-blur border-b border-black/5 sticky top-0 z-20 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md text-[#4A4A4A] hover:bg-black/5"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A8A8A]">
              Content Management System
            </span>
          </div>
          <Link
            href="/"
            target="_blank"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#5A3728] hover:underline"
          >
            Live Website
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </header>

        <div className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
