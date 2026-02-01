"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeftIcon, PlusIcon } from "@heroicons/react/24/outline";
import ArchitectureList from "@/components/ArchitectureList";

interface Project {
  id: string;
  name: string;
  description: string;
}

interface Architecture {
  id: string;
  name: string;
  description: string;
  componentCount: number;
  updatedAt: Date;
}

const mockProjects: Project[] = [
  { id: "1", name: "E-Commerce Platform", description: "Modern e-commerce solution with payment integration and inventory management" },
  { id: "2", name: "Mobile App Backend", description: "RESTful API for mobile application with authentication and real-time features" },
  { id: "3", name: "Analytics Dashboard", description: "Real-time analytics dashboard with data visualization and reporting" },
  { id: "4", name: "Content Management System", description: "Headless CMS with multi-tenant support and role-based access control" },
  { id: "5", name: "Legacy System Migration", description: "Migration of legacy monolithic system to microservices architecture" },
];

const mockArchitecturesByProject: Record<string, Architecture[]> = {
  "1": [
    { id: "arch-1-1", name: "Checkout Flow", description: "Payment gateway, order service, and inventory integration for checkout.", componentCount: 5, updatedAt: new Date() },
    { id: "arch-1-2", name: "Product Catalog", description: "Search, filters, and product detail services.", componentCount: 4, updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
    { id: "arch-1-3", name: "User & Auth", description: "Authentication, profile, and session management.", componentCount: 3, updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
  ],
  "2": [
    { id: "arch-2-1", name: "API Gateway", description: "Rate limiting, auth, and routing for mobile clients.", componentCount: 4, updatedAt: new Date() },
    { id: "arch-2-2", name: "Realtime Layer", description: "WebSockets and push notifications.", componentCount: 3, updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
  ],
  "3": [
    { id: "arch-3-1", name: "Data Pipeline", description: "Ingestion, transformation, and storage for analytics.", componentCount: 6, updatedAt: new Date() },
    { id: "arch-3-2", name: "Reporting API", description: "Aggregations and report generation.", componentCount: 4, updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
  ],
  "4": [
    { id: "arch-4-1", name: "Multi-tenant Core", description: "Tenant isolation, config, and RBAC.", componentCount: 5, updatedAt: new Date() },
    { id: "arch-4-2", name: "Content Delivery", description: "CDN, preview, and publish workflows.", componentCount: 4, updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
  ],
  "5": [
    { id: "arch-5-1", name: "Legacy Adapter", description: "Adapters and sync for legacy systems.", componentCount: 8, updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    { id: "arch-5-2", name: "New Services", description: "Target microservices for migrated features.", componentCount: 6, updatedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) },
  ],
};

export default function ProjectPage() {
  const params = useParams();
  const projectId = params?.projectId as string;

  const project = mockProjects.find((p) => p.id === projectId);
  const architectures = projectId ? (mockArchitecturesByProject[projectId] ?? []) : [];

  if (!project) {
    return (
      <div className="min-h-screen bg-[var(--dashboard-bg)] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-[var(--dashboard-muted)] mb-2">Project not found</h2>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--dashboard-bg)]">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-[var(--dashboard-muted)] hover:text-[var(--dashboard-text)] mb-6 text-sm transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Projects
        </Link>

        <div className="flex items-start justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-[var(--dashboard-text)] mb-2">
              {project.name}
            </h1>
            <p className="text-[var(--dashboard-muted)]">
              {project.description}
            </p>
          </div>
          <button
            type="button"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--dashboard-btn-primary-bg)] border border-[var(--dashboard-btn-primary-border)] text-[var(--dashboard-btn-primary-text)] hover:bg-gray-100 transition-all font-medium flex-shrink-0"
          >
            <PlusIcon className="w-5 h-5" />
            New Architecture
          </button>
        </div>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[var(--dashboard-text)]">
              Architectures
            </h2>
            {architectures.length > 0 && (
              <span className="text-sm text-[var(--dashboard-muted)]">
                {architectures.length} diagram{architectures.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {architectures.length > 0 ? (
            <ArchitectureList architectures={architectures} />
          ) : (
            <div className="rounded-xl bg-[var(--dashboard-surface)] border border-[var(--dashboard-border)] p-12 text-center">
              <p className="text-[var(--dashboard-muted)] mb-4">No architectures yet for this project.</p>
              <button
                type="button"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--dashboard-accent)] hover:bg-[var(--dashboard-accent-hover)] text-white font-medium transition-colors"
              >
                <PlusIcon className="w-5 h-5" />
                Create first architecture
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
