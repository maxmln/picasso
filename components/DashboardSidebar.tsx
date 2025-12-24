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

  // Update main content margin based on sidebar state
  const updateMainContentMargin = (isCollapsed: boolean) => {
    const main = document.querySelector("main");
    if (main) {
      main.style.marginLeft = isCollapsed ? "4rem" : "16rem";
    }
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
      className={`fixed left-0 top-0 h-screen bg-[#1A1E2B] transition-all duration-300 ease-in-out z-50 border-r border-gray-700/50 ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      {/* Sidebar Content */}
      <div className="flex flex-col h-full">
        {/* Header with Logo and Search */}
        <div className="p-4 border-b border-gray-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image
                src={logo}
                alt={`${config.appName} logo`}
                className="w-6 h-6"
                width={24}
                height={24}
              />
              {!collapsed && (
                <span className="text-white font-semibold text-lg">
                  {config.appName}
                </span>
              )}
            </div>
            {!collapsed && (
              <button className="p-1.5 rounded-lg hover:bg-gray-700/50 transition-colors text-gray-400 hover:text-white">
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
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 mb-2 ${
                  pathname === "/dashboard"
                    ? "bg-[#252936] text-white"
                    : "text-gray-300 hover:bg-gray-700/50 hover:text-white"
                }`}
              >
                <CubeIcon className="w-5 h-5 flex-shrink-0" />
                <span>Projects</span>
              </Link>

              {/* Projects Header */}
              <div className="group">
                <div className="flex items-center justify-between px-2 py-2 mb-1">
                  <div className="flex items-center gap-2.5 flex-1 min-w-0 hover:bg-gray-700/30 rounded-lg px-2 py-1.5 transition-all duration-200 group/item">
                    <button
                      onClick={() => setProjectsExpanded(!projectsExpanded)}
                      className="flex items-center justify-center w-5 h-5 flex-shrink-0 hover:bg-gray-600/30 rounded transition-colors"
                    >
                      {projectsExpanded ? (
                        <ChevronDownIcon className="w-4 h-4 text-gray-400 group-hover/item:text-gray-300 transition-colors" />
                      ) : (
                        <ChevronRightIcon className="w-4 h-4 text-gray-400 group-hover/item:text-gray-300 transition-colors" />
                      )}
                    </button>
                    <Link
                      href="/dashboard"
                      className={`flex items-center gap-2 flex-1 min-w-0 ${
                        pathname === "/dashboard"
                          ? "text-white"
                          : "text-gray-300 group-hover/item:text-white"
                      } transition-colors`}
                    >
                      <span className="text-sm font-semibold">Projects</span>
                      <span className="text-xs text-gray-500 group-hover/item:text-gray-400">
                        ({projects.length})
                      </span>
                    </Link>
                  </div>
                  <button
                    onClick={() => {
                      // Handle new project creation
                      console.log("Create new project");
                    }}
                    className="ml-1.5 p-2 rounded-lg bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 hover:text-blue-300 transition-all duration-200 border border-blue-500/20 hover:border-blue-500/30 flex-shrink-0"
                    title="New Project"
                  >
                    <PlusIcon className="w-4 h-4" />
                  </button>
                </div>
                
                {/* Projects List */}
                {projectsExpanded && (
                  <div className="space-y-0.5 mt-1">
                    {projects.map((project) => {
                      const isActive = pathname === `/dashboard/projects/${project.id}`;
                      return (
                        <Link
                          key={project.id}
                          href={`/dashboard/projects/${project.id}`}
                          className={`group/project flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                            isActive
                              ? "bg-[#252936] text-white shadow-sm"
                              : "text-gray-300 hover:bg-gray-700/30 hover:text-white"
                          }`}
                        >
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold flex-shrink-0 transition-colors ${
                            isActive
                              ? "bg-blue-500/20 text-blue-400"
                              : "bg-gray-700/50 text-gray-400 group-hover/project:bg-gray-600/50 group-hover/project:text-gray-300"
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
              onClick={() => {
                // Handle new project creation
                console.log("Create new project");
              }}
              className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-gray-700/50 transition-colors text-gray-400 hover:text-white"
              title="New Project"
            >
              <PlusIcon className="w-5 h-5" />
            </button>
          )}
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-gray-700/50">
          {collapsed ? (
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={handleToggle}
                className="p-1.5 rounded-lg hover:bg-gray-700/50 transition-colors text-gray-400 hover:text-white"
                title="Expand sidebar"
              >
                <ChevronRightIcon className="w-4 h-4" />
              </button>
              <div className="w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center text-white flex-shrink-0">
                <BuildingOfficeIcon className="w-5 h-5" />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center text-white flex-shrink-0">
                <BuildingOfficeIcon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-white font-medium truncate">
                    {session?.user?.name || "User"}
                  </span>
                  <ChevronDownIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                </div>
                <p className="text-xs text-gray-400 truncate">
                  {session?.user?.name || "User"}'s Workspace
                </p>
              </div>
              <button
                onClick={handleToggle}
                className="p-1.5 rounded-lg hover:bg-gray-700/50 transition-colors text-gray-400 hover:text-white flex-shrink-0"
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

