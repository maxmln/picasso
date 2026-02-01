"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronLeftIcon,
  BuildingOfficeIcon,
  CubeIcon,
} from "@heroicons/react/24/outline";
import logo from "@/app/icon.png";
import config from "@/config";

// Store collapsed state in localStorage for persistence
const SIDEBAR_STORAGE_KEY = "dashboard-sidebar-collapsed";

// Mock projects data - in production, fetch from API
const projects = [
  { id: "1", name: "RollBase", initial: "R", isActive: true },
  { id: "2", name: "E-Commerce Platform", initial: "E", isActive: false },
  { id: "3", name: "Mobile App Backend", initial: "M", isActive: false },
];

export default function DashboardSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [projectsExpanded, setProjectsExpanded] = useState(true);
  const pathname = usePathname();
  const { data: session } = useSession();

  // Load collapsed state from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (saved !== null) {
      const savedState = JSON.parse(saved);
      setCollapsed(savedState);
      updateMainContentMargin(savedState);
    }
  }, []);

  // Update main content margin and CSS variable for fixed headers (e.g. architecture page)
  const updateMainContentMargin = (isCollapsed: boolean) => {
    const main = document.querySelector("main");
    if (main) {
      main.style.marginLeft = isCollapsed ? "4rem" : "16rem";
    }
    document.documentElement.style.setProperty(
      "--dashboard-sidebar-width",
      isCollapsed ? "4rem" : "16rem"
    );
  };

  // Save collapsed state to localStorage
  const handleToggle = () => {
    const newState = !collapsed;
    setCollapsed(newState);
    localStorage.setItem(SIDEBAR_STORAGE_KEY, JSON.stringify(newState));
    updateMainContentMargin(newState);
  };

  // Update margin when collapsed state changes
  useEffect(() => {
    updateMainContentMargin(collapsed);
  }, [collapsed]);

  return (
    <div
      className={`fixed left-0 top-0 h-screen bg-[var(--dashboard-surface)] transition-all duration-300 ease-in-out z-50 border-r border-[var(--dashboard-border)] ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      <div className="flex flex-col h-full">
        {/* Brand */}
        <div className="p-4 border-b border-[var(--dashboard-border)]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[var(--dashboard-accent)]/20 flex items-center justify-center flex-shrink-0">
                <Image
                  src={logo}
                  alt=""
                  className="w-5 h-5"
                  width={20}
                  height={20}
                />
              </div>
              {!collapsed && (
                <span className="font-semibold text-[var(--dashboard-text)] truncate">
                  {config.appName}
                </span>
              )}
            </div>
            {!collapsed && (
              <button className="p-1.5 rounded-lg hover:bg-[var(--dashboard-card)] transition-colors text-[var(--dashboard-muted)] hover:text-[var(--dashboard-text)] flex-shrink-0">
                <MagnifyingGlassIcon className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto">
          {/* Projects Section */}
          {!collapsed && (
            <>
              {/* Projects Button */}
              <Link
                href="/dashboard"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 mb-2 ${
                  pathname === "/dashboard"
                    ? "bg-[var(--dashboard-card)] text-[var(--dashboard-text)]"
                    : "text-[var(--dashboard-muted)] hover:bg-[var(--dashboard-card)] hover:text-[var(--dashboard-text)]"
                }`}
              >
                <CubeIcon className="w-5 h-5 flex-shrink-0" />
                <span>Projects</span>
              </Link>

              <div className="group">
                <div className="flex items-center justify-between px-2 py-2 mb-1">
                  <div className="flex items-center gap-2.5 flex-1 min-w-0 hover:bg-[var(--dashboard-card)] rounded-xl px-2 py-1.5 transition-all duration-200 group/item">
                    <button
                      onClick={() => setProjectsExpanded(!projectsExpanded)}
                      className="flex items-center justify-center w-5 h-5 flex-shrink-0 rounded transition-colors text-[var(--dashboard-muted)] hover:text-[var(--dashboard-text)]"
                    >
                      {projectsExpanded ? (
                        <ChevronDownIcon className="w-4 h-4" />
                      ) : (
                        <ChevronRightIcon className="w-4 h-4" />
                      )}
                    </button>
                    <Link
                      href="/dashboard"
                      className={`flex items-center gap-2 flex-1 min-w-0 ${
                        pathname === "/dashboard"
                          ? "text-[var(--dashboard-text)]"
                          : "text-[var(--dashboard-muted)] group-hover/item:text-[var(--dashboard-text)]"
                      } transition-colors`}
                    >
                      <span className="text-sm font-semibold">Projects</span>
                      <span className="text-xs text-[var(--dashboard-muted)] opacity-80">
                        ({projects.length})
                      </span>
                    </Link>
                  </div>
                  <button
                    onClick={() => {}}
                    className="ml-1.5 p-2 rounded-xl bg-[var(--dashboard-accent)]/15 hover:bg-[var(--dashboard-accent)]/25 text-[var(--dashboard-accent)] transition-all duration-200 border border-[var(--dashboard-accent)]/25 flex-shrink-0"
                    title="New Project"
                  >
                    <PlusIcon className="w-4 h-4" />
                  </button>
                </div>

                {projectsExpanded && (
                  <div className="space-y-0.5 mt-1">
                    {projects.map((project) => {
                      const isActive = pathname === `/dashboard/projects/${project.id}`;
                      return (
                        <Link
                          key={project.id}
                          href={`/dashboard/projects/${project.id}`}
                          className={`group/project flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all duration-200 ${
                            isActive
                              ? "bg-[var(--dashboard-card)] text-[var(--dashboard-text)]"
                              : "text-[var(--dashboard-muted)] hover:bg-[var(--dashboard-card)] hover:text-[var(--dashboard-text)]"
                          }`}
                        >
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold flex-shrink-0 transition-colors ${
                            isActive
                              ? "bg-[var(--dashboard-accent)]/20 text-[var(--dashboard-accent)]"
                              : "bg-[var(--dashboard-card)] text-[var(--dashboard-muted)] group-hover/project:text-[var(--dashboard-text)]"
                          }`}>
                            {project.initial}
                          </div>
                          <span className="truncate font-medium">{project.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
          {collapsed && (
            <button
              onClick={() => {}}
              className="w-full flex items-center justify-center p-2 rounded-xl hover:bg-[var(--dashboard-card)] transition-colors text-[var(--dashboard-muted)] hover:text-[var(--dashboard-text)]"
              title="New Project"
            >
              <PlusIcon className="w-5 h-5" />
            </button>
          )}
        </nav>

        <div className="p-4 border-t border-[var(--dashboard-border)]">
          {collapsed ? (
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={handleToggle}
                className="p-1.5 rounded-xl hover:bg-[var(--dashboard-card)] transition-colors text-[var(--dashboard-muted)] hover:text-[var(--dashboard-text)]"
                title="Expand sidebar"
              >
                <ChevronRightIcon className="w-4 h-4" />
              </button>
              <div className="w-10 h-10 rounded-full bg-[var(--dashboard-card)] flex items-center justify-center text-[var(--dashboard-text)] flex-shrink-0 text-sm font-medium">
                <BuildingOfficeIcon className="w-5 h-5" />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[var(--dashboard-card)] flex items-center justify-center text-[var(--dashboard-text)] flex-shrink-0 text-sm font-medium">
                <BuildingOfficeIcon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-[var(--dashboard-text)] font-medium truncate">
                    {session?.user?.name || "User"}
                  </span>
                  <ChevronDownIcon className="w-4 h-4 text-[var(--dashboard-muted)] flex-shrink-0" />
                </div>
                <p className="text-xs text-[var(--dashboard-muted)] truncate">
                  {session?.user?.name || "User"}'s Workspace
                </p>
              </div>
              <button
                onClick={handleToggle}
                className="p-1.5 rounded-xl hover:bg-[var(--dashboard-card)] transition-colors text-[var(--dashboard-muted)] hover:text-[var(--dashboard-text)] flex-shrink-0"
                title="Collapse sidebar"
              >
                <ChevronLeftIcon className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

