"use client";

import { useState } from "react";
import Link from "next/link";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FolderIcon,
  CubeTransparentIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline";

interface Project {
  id: string;
  name: string;
  description: string;
  status: "active" | "completed" | "archived";
  createdAt: Date;
  updatedAt: Date;
  componentCount?: number;
}

const mockProjects: Project[] = [
  {
    id: "1",
    name: "E-Commerce Platform",
    description: "Modern e-commerce solution with payment integration and inventory management",
    status: "active",
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(),
    componentCount: 12,
  },
  {
    id: "2",
    name: "Mobile App Backend",
    description: "RESTful API for mobile application with authentication and real-time features",
    status: "active",
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    componentCount: 8,
  },
  {
    id: "3",
    name: "Analytics Dashboard",
    description: "Real-time analytics dashboard with data visualization and reporting",
    status: "completed",
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    componentCount: 15,
  },
  {
    id: "4",
    name: "Content Management System",
    description: "Headless CMS with multi-tenant support and role-based access control",
    status: "active",
    createdAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    componentCount: 10,
  },
  {
    id: "5",
    name: "Legacy System Migration",
    description: "Migration of legacy monolithic system to microservices architecture",
    status: "archived",
    createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
    componentCount: 20,
  },
];

const statusTagClass: Record<Project["status"], string> = {
  active: "bg-[var(--dashboard-tag)]/20 text-[var(--dashboard-tag)] border-[var(--dashboard-tag)]/40",
  completed: "bg-[var(--dashboard-accent)]/20 text-[var(--dashboard-accent)] border-[var(--dashboard-accent)]/40",
  archived: "bg-[var(--dashboard-muted)]/20 text-[var(--dashboard-muted)] border-[var(--dashboard-border)]",
};

function ProjectCard({
  project,
  compact,
}: {
  project: Project;
  compact?: boolean;
}) {
  const initial = project.name.charAt(0).toUpperCase();
  return (
    <Link
      href={`/dashboard/projects/${project.id}`}
      className="group block bg-[var(--dashboard-card)] border border-[var(--dashboard-border)] rounded-xl p-5 hover:bg-[var(--dashboard-card-hover)] hover:border-[var(--dashboard-border)] transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[var(--dashboard-accent)]/15 flex items-center justify-center text-[var(--dashboard-accent)] flex-shrink-0">
            <FolderIcon className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-[var(--dashboard-text)] truncate group-hover:text-[var(--dashboard-accent)] transition-colors">
              {project.name}
            </h3>
            <p className="text-sm text-[var(--dashboard-muted)] truncate mt-0.5">
              {project.description}
            </p>
          </div>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-medium border flex-shrink-0 capitalize ${statusTagClass[project.status]}`}
        >
          {project.status}
        </span>
      </div>
      {!compact && (
        <div className="flex items-center gap-4 pt-4 border-t border-[var(--dashboard-border)]">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-[var(--dashboard-muted)] block">
              Components
            </span>
            <span className="text-sm font-semibold text-[var(--dashboard-text)]">
              {project.componentCount ?? 0}
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-[var(--dashboard-muted)] block">
              Updated
            </span>
            <span className="text-sm font-semibold text-[var(--dashboard-text)]">
              {new Date(project.updatedAt).toLocaleDateString()}
            </span>
          </div>
          <ArrowRightIcon className="w-5 h-5 text-[var(--dashboard-muted)] ml-auto group-hover:text-[var(--dashboard-accent)] group-hover:translate-x-0.5 transition-all" />
        </div>
      )}
    </Link>
  );
}

export default function Dashboard() {
  const [projects] = useState<Project[]>(mockProjects);
  const [filter, setFilter] = useState<"all" | "active" | "completed" | "archived">("all");
  const [search, setSearch] = useState("");

  const filteredProjects =
    filter === "all"
      ? projects
      : projects.filter((p) => p.status === filter);

  const searchFiltered = search.trim()
    ? filteredProjects.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.description.toLowerCase().includes(search.toLowerCase())
      )
    : filteredProjects;

  const recentlyUpdated = [...projects]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-[var(--dashboard-bg)]">
      <div className="max-w-6xl mx-auto px-6 py-10">
        {/* Hero + Search */}
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-[var(--dashboard-text)] mb-6">
            The database of your system architectures
          </h1>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-2xl mx-auto">
            <div className="relative w-full sm:flex-1">
              <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--dashboard-muted)]" />
              <input
                type="search"
                placeholder="Search projects, architectures..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-[var(--dashboard-surface)] border border-[var(--dashboard-border)] text-[var(--dashboard-text)] placeholder:text-[var(--dashboard-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--dashboard-accent)]/50 focus:border-[var(--dashboard-accent)]/50 transition-all"
              />
            </div>
            <button
              type="button"
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--dashboard-btn-primary-bg)] border border-[var(--dashboard-btn-primary-border)] text-[var(--dashboard-btn-primary-text)] hover:bg-gray-100 transition-all font-medium w-full sm:w-auto justify-center"
            >
              <PlusIcon className="w-5 h-5" />
              Add project
            </button>
          </div>
        </div>

        {/* Filter pills */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {(["all", "active", "completed", "archived"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors capitalize ${
                filter === f
                  ? "bg-[var(--dashboard-card)] text-[var(--dashboard-text)] border border-[var(--dashboard-border)]"
                  : "text-[var(--dashboard-muted)] hover:text-[var(--dashboard-text)] hover:bg-[var(--dashboard-surface)]"
              }`}
            >
              {f === "all" ? "All" : f}
              {f === "all" ? ` (${projects.length})` : ` (${projects.filter((p) => p.status === f).length})`}
            </button>
          ))}
        </div>

        {/* Recently updated */}
        {recentlyUpdated.length > 0 && !search.trim() && (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[var(--dashboard-text)]">
                Recently updated
              </h2>
            <Link
              href="/dashboard"
              className="text-sm text-[var(--dashboard-muted)] hover:text-[var(--dashboard-accent)] transition-colors"
            >
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recentlyUpdated.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </section>
        )}

        {/* All projects */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[var(--dashboard-text)]">
              All projects
            </h2>
          </div>
          {searchFiltered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {searchFiltered.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 rounded-xl bg-[var(--dashboard-surface)] border border-[var(--dashboard-border)]">
              <CubeTransparentIcon className="w-14 h-14 text-[var(--dashboard-muted)] mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-[var(--dashboard-text)] mb-2">
                No projects found
              </h3>
              <p className="text-[var(--dashboard-muted)] mb-6 max-w-sm mx-auto">
                {search.trim()
                  ? "Try a different search or clear the filter."
                  : filter !== "all"
                    ? `No ${filter} projects yet.`
                    : "Create your first project to get started."}
              </p>
              {!search.trim() && (
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--dashboard-accent)] hover:bg-[var(--dashboard-accent-hover)] text-white font-medium transition-colors"
                >
                  <PlusIcon className="w-5 h-5" />
                  Add project
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
