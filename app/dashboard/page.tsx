"use client";

import { useState } from "react";
import Link from "next/link";
import {
  PlusIcon,
  FolderIcon,
  CalendarIcon,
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

// Mock data - in production, fetch from API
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

const statusColors = {
  active: "bg-green-500/20 text-green-400 border-green-500/30",
  completed: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  archived: "bg-gray-500/20 text-gray-400 border-gray-500/30",
};

export default function Dashboard() {
  const [projects] = useState<Project[]>(mockProjects);
  const [filter, setFilter] = useState<"all" | "active" | "completed" | "archived">("all");

  const filteredProjects =
    filter === "all"
      ? projects
      : projects.filter((project) => project.status === filter);

  return (
    <div className="min-h-screen bg-[#11141E] p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Projects</h1>
            <p className="text-gray-400">
              Manage and view all your created projects
            </p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium">
            <PlusIcon className="w-5 h-5" />
            New Project
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === "all"
                ? "bg-[#252936] text-white"
                : "bg-gray-800 text-gray-300 hover:bg-gray-700"
            }`}
          >
            All ({projects.length})
          </button>
          <button
            onClick={() => setFilter("active")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === "active"
                ? "bg-[#252936] text-white"
                : "bg-gray-800 text-gray-300 hover:bg-gray-700"
            }`}
          >
            Active ({projects.filter((p) => p.status === "active").length})
          </button>
          <button
            onClick={() => setFilter("completed")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === "completed"
                ? "bg-[#252936] text-white"
                : "bg-gray-800 text-gray-300 hover:bg-gray-700"
            }`}
          >
            Completed ({projects.filter((p) => p.status === "completed").length})
          </button>
          <button
            onClick={() => setFilter("archived")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === "archived"
                ? "bg-[#252936] text-white"
                : "bg-gray-800 text-gray-300 hover:bg-gray-700"
            }`}
          >
            Archived ({projects.filter((p) => p.status === "archived").length})
          </button>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <Link
                key={project.id}
                href={`/dashboard/projects/${project.id}`}
                className="group bg-[#1A1E2B] border border-gray-700/50 rounded-lg p-6 hover:border-gray-600 transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/10"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg">
                      <FolderIcon className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors">
                        {project.name}
                      </h3>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium border ${statusColors[project.status]}`}
                  >
                    {project.status}
                  </span>
                </div>

                <p className="text-gray-400 text-sm mb-4 line-clamp-2 min-h-[2.5rem]">
                  {project.description}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-gray-700/50">
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    {project.componentCount !== undefined && (
                      <span className="flex items-center gap-1">
                        <FolderIcon className="w-4 h-4" />
                        {project.componentCount}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <CalendarIcon className="w-4 h-4" />
                      {new Date(project.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <ArrowRightIcon className="w-5 h-5 text-gray-400 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <FolderIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">
              No projects found
            </h3>
            <p className="text-gray-500 mb-6">
              {filter === "all"
                ? "Get started by creating your first project"
                : `No ${filter} projects yet`}
            </p>
            <button className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium">
              <PlusIcon className="w-5 h-5" />
              Create Project
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
