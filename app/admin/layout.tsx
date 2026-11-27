"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Image as ImageIcon,
  CalendarCheck,
  PackageCheck,
  ShieldCheck,
  ExternalLink,
  LogOut,
  Camera,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Globe,
} from "lucide-react";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ThemeToggle } from "@/components/layout/Navbar";
import { useLanguage } from "@/components/providers/LanguageContext";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t, language } = useLanguage();
  const isAm = language === "am";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Restore collapsed preference on client mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("admin_sidebar_collapsed");
      if (saved !== null) {
        setSidebarCollapsed(saved === "true");
      }
    } catch {
      // Ignore
    }
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("admin_sidebar_collapsed", String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const [checkingAuth, setCheckingAuth] = useState(pathname !== "/admin/login");
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Close mobile drawer on route change (must be called before any early return)
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Guard admin routes - check authorization on mount and path change
  useEffect(() => {
    if (pathname === "/admin/login") {
      setCheckingAuth(false);
      return;
    }

    let isMounted = true;
    fetch("/api/auth/session")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Unauthorized");
        }
        return res.json();
      })
      .then((data) => {
        if (isMounted) {
          if (data?.authenticated) {
            setIsAuthenticated(true);
            setCheckingAuth(false);
          } else {
            router.replace("/admin/login");
          }
        }
      })
      .catch(() => {
        if (isMounted) {
          router.replace("/admin/login");
        }
      });

    return () => {
      isMounted = false;
    };
  }, [pathname, router]);

  // Skip layout sidebar on login page
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  // Show loading indicator while checking session
  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-400 font-medium">Checking admin authentication...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, do not render layout content
  if (!isAuthenticated) {
    return null;
  }

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore
    }
    try {
      document.cookie = "ermi_admin_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;";
      document.cookie = "studio_admin_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;";
    } catch {
      // Ignore
    }
    setIsAuthenticated(false);
    router.replace("/admin/login");
    router.refresh();
  };

  const navItems = [
    { label: t("admin.navDashboard"), href: "/admin", icon: LayoutDashboard },
    { label: t("admin.navGallery"), href: "/admin/media", icon: ImageIcon },
    { label: t("admin.navBookings"), href: "/admin/bookings", icon: CalendarCheck },
    { label: t("admin.navPackages"), href: "/admin/packages", icon: PackageCheck },
    { label: t("admin.navSettings"), href: "/admin/settings", icon: ShieldCheck },
  ];

  const renderNavLinks = (onItemClick?: () => void, isCollapsed = false) => (
    <nav className="space-y-1.5">
      {navItems.map((item) => {
        const active = pathname === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onItemClick}
            title={isCollapsed ? item.label : undefined}
            className={`flex items-center ${
              isCollapsed ? "justify-center px-0 py-3" : "gap-3 px-4 py-3"
            } rounded-xl text-sm font-medium transition-all ${
              active
                ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold border border-blue-200 dark:border-blue-800 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:text-blue-900 dark:hover:text-white"
            }`}
          >
            <Icon size={19} className="shrink-0" />
            {!isCollapsed && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );

  const renderFooterActions = (_idPrefix?: string, isCollapsed = false) => (
    <div
      className={`pt-4 border-t border-slate-200 dark:border-zinc-800 ${
        isCollapsed ? "space-y-2 flex flex-col items-center w-full" : "space-y-2"
      }`}
    >
      {/* Action links */}
      <div className={isCollapsed ? "space-y-2 flex flex-col items-center w-full" : "space-y-2"}>
        <Link
          href="/"
          target="_blank"
          title={t("admin.viewPublicSite", "View Public Site")}
          className={`flex items-center ${
            isCollapsed
              ? "justify-center w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/60 hover:bg-blue-100 dark:hover:bg-blue-900/40"
              : "justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50/70 hover:bg-blue-100/90 dark:bg-blue-950/30 dark:hover:bg-blue-900/40 border border-blue-200/60 dark:border-blue-800/50 shadow-2xs group"
          } transition`}
        >
          <div className="flex items-center gap-2.5">
            <Globe size={15} className="text-blue-600 dark:text-blue-400 shrink-0 group-hover:scale-110 transition-transform" />
            {!isCollapsed && <span className="truncate">{isAm ? "ዋናውን ድረ-ገጽ እይ" : "View Live Website"}</span>}
          </div>
          {!isCollapsed && (
            <ExternalLink size={13} className="text-blue-500 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition shrink-0" />
          )}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          title={t("admin.signOut", "Sign Out")}
          className={`w-full flex items-center ${
            isCollapsed
              ? "justify-center w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200/60 dark:border-rose-900/40 hover:bg-rose-100 dark:hover:bg-rose-950/60"
              : "justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50/60 hover:bg-rose-100/90 dark:bg-rose-950/20 dark:hover:bg-rose-950/50 border border-rose-200/60 dark:border-rose-900/40 shadow-2xs"
          } transition cursor-pointer`}
        >
          <LogOut size={15} className="shrink-0" />
          {!isCollapsed && <span>{isAm ? "ከመለያ ውጣ" : "Sign Out"}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen w-full overflow-hidden bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-slate-100 font-sans flex flex-col md:flex-row transition-colors duration-200">
      {/* Desktop Persistent / Collapsible Sidebar (Fixed height, independent scroll if needed) */}
      <aside
        className={`hidden md:flex ${
          sidebarCollapsed ? "w-20 p-4" : "w-64 p-6"
        } border-r border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm flex-col justify-between shrink-0 h-full overflow-y-auto overflow-x-hidden transition-all duration-300 ease-in-out z-30`}
      >
        <div>
          {/* Logo & Toggle Header */}
          {sidebarCollapsed ? (
            <div className="flex flex-col items-center gap-3 mb-6">
              <Link
                href="/admin"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20 transition-transform hover:scale-105 shrink-0"
                title="Studio Admin Dashboard"
              >
                <Camera size={22} />
              </Link>
              <button
                type="button"
                onClick={toggleSidebar}
                className="w-10 h-8 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-zinc-700 dark:hover:text-white text-slate-500 dark:text-zinc-400 transition cursor-pointer shadow-2xs"
                title={isAm ? "ሳይድባሩን አስፋ (Expand)" : "Expand Sidebar"}
                aria-label="Expand Sidebar"
              >
                <PanelLeftOpen size={17} />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between mb-8">
              <Link href="/admin" className="flex items-center gap-3 group" title="Studio Admin Dashboard">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20 transition-transform group-hover:scale-105 shrink-0">
                  <Camera size={22} />
                </div>
                <div className="overflow-hidden">
                  <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-blue-900 dark:text-white leading-tight truncate">
                    STUDIO ADMIN
                  </h2>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 tracking-widest uppercase font-semibold block truncate">
                    {t("nav.managementPortal", "MANAGEMENT PORTAL")}
                  </span>
                </div>
              </Link>

              {/* Toggle Collapse Button on sidebar */}
              <button
                type="button"
                onClick={toggleSidebar}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition cursor-pointer"
                title={isAm ? "ሳይድባሩን አሳንስ (Collapse)" : "Collapse Sidebar"}
                aria-label="Collapse Sidebar"
              >
                <PanelLeftClose size={18} />
              </button>
            </div>
          )}

          {renderNavLinks(undefined, sidebarCollapsed)}
        </div>

        {renderFooterActions("admin-desktop-sidebar", sidebarCollapsed)}
      </aside>

      {/* Mobile Drawer (Slide-over) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />

            {/* Slide-over menu */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 26, stiffness: 280 }}
              className="relative w-4/5 max-w-xs h-full bg-white dark:bg-zinc-900 p-6 shadow-2xl flex flex-col justify-between overflow-y-auto z-10"
            >
              <div>
                <div className="flex items-center justify-between mb-8">
                  <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20">
                      <Camera size={20} />
                    </div>
                    <div>
                      <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-blue-900 dark:text-white leading-tight">
                        STUDIO ADMIN
                      </h2>
                      <span className="text-[9px] text-amber-600 dark:text-amber-400 tracking-widest uppercase font-semibold">
                        {t("nav.managementPortal", "MANAGEMENT PORTAL")}
                      </span>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 transition cursor-pointer"
                    aria-label="Close menu"
                  >
                    <X size={20} />
                  </button>
                </div>

                {renderNavLinks(() => setMobileMenuOpen(false), false)}
              </div>

              {renderFooterActions("admin-mobile-drawer", false)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area: Stays 100% full height, scrolls independently */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <header className="h-16 border-b border-slate-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm px-4 sm:px-6 md:px-8 flex items-center justify-between shrink-0 z-20">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-800 dark:text-white hover:bg-slate-200 dark:hover:bg-zinc-700 shadow-sm shrink-0 transition cursor-pointer"
              aria-label="Open Admin Menu"
            >
              <Menu size={20} className="stroke-[2.2]" />
            </button>


            <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-zinc-300 truncate">
              <span className="text-slate-400 dark:text-zinc-500 hidden sm:inline">ERMI PHOTOGRAPHY</span>
              <span className="text-slate-300 dark:text-zinc-700 hidden sm:inline">/</span>
              <span className="text-blue-600 dark:text-blue-400 truncate">
                {navItems.find((n) => n.href === pathname)?.label || "Admin"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <LanguageSwitcher compact idPrefix="admin-top" />
            <ThemeToggle compact idPrefix="admin-top" />
          </div>
        </header>

        {/* Independent Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 w-full">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
