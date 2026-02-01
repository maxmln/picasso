"use client";

import { useParams } from "next/navigation";
import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { ArrowLeftIcon, ArrowPathIcon } from "@heroicons/react/24/outline";
import DiagramViewer from "@/components/DiagramViewer";
import DiagramInfoDrawer from "@/components/DiagramInfoDrawer";
import { mockArchitecturesById, getProjectIdFromArchitectureId } from "@/libs/architecture-mock-data";
import {
  renderDiagram,
  architectureToRenderRequest,
  getDiagramApiBaseUrl,
  diagramApiHealthCheck,
  CHECKOUT_FLOW_METADATA,
} from "@/libs/diagram-api";
import type { DiagramRenderResponse } from "@/types/diagram-api";

export default function ArchitecturePage() {
  const params = useParams();
  const id = params?.id as string;
  const [diagramData, setDiagramData] = useState<DiagramRenderResponse | null>(null);
  const [diagramLoading, setDiagramLoading] = useState(false);
  const [diagramError, setDiagramError] = useState<string | null>(null);
  const [apiAvailable, setApiAvailable] = useState<boolean | null>(null);
  const [selectedDiagramNode, setSelectedDiagramNode] = useState<DiagramRenderResponse["nodes"][number] | null>(null);
  const [selectedDiagramEdge, setSelectedDiagramEdge] = useState<DiagramRenderResponse["edges"][number] | null>(null);

  const architecture = id ? mockArchitecturesById[id] : undefined;
  const projectId = id ? getProjectIdFromArchitectureId(id) : null;
  const backHref = projectId ? `/dashboard/projects/${projectId}` : "/dashboard";

  const fetchDiagram = useCallback(async () => {
    if (!architecture) return;
    setDiagramLoading(true);
    setDiagramError(null);
    try {
      const request = architectureToRenderRequest(architecture);
      const response = await renderDiagram(request);
      setDiagramData(response);
    } catch (err) {
      setDiagramError(err instanceof Error ? err.message : "Failed to render diagram");
      setDiagramData(null);
    } finally {
      setDiagramLoading(false);
    }
  }, [architecture]);

  useEffect(() => {
    if (architecture) fetchDiagram();
  }, [architecture, fetchDiagram]);

  useEffect(() => {
    diagramApiHealthCheck().then(setApiAvailable);
  }, []);

  if (!id || !architecture) {
    return (
      <div className="min-h-screen bg-[var(--dashboard-bg)] flex flex-col">
        <div className="p-8 border-b border-[var(--dashboard-border)]">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-[var(--dashboard-muted)] hover:text-[var(--dashboard-text)] text-sm"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Back to Projects
          </Link>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-[var(--dashboard-muted)] mb-2">Architecture not found</h2>
            <p className="text-[var(--dashboard-muted)] text-sm mb-4 opacity-80">This architecture may have been removed or the link is invalid.</p>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--dashboard-accent)] hover:bg-[var(--dashboard-accent-hover)] text-white rounded-xl text-sm font-medium"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--dashboard-bg)] flex flex-col">
      {/* Header: fixed to viewport; left follows sidebar width (expanded 16rem, collapsed 4rem) */}
      <header
        className="fixed top-0 right-0 z-20 flex-shrink-0 border-b border-[var(--dashboard-border)] bg-[var(--dashboard-surface)]/95 backdrop-blur-sm transition-[left] duration-300 ease-in-out"
        style={{ left: "var(--dashboard-sidebar-width)" }}
      >
        <div className="flex h-16 items-center justify-between gap-6 px-6">
          {/* Left: back + title block */}
          <div className="flex min-w-0 flex-1 items-center gap-5">
            <Link
              href={backHref}
              className="flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-[var(--dashboard-muted)] transition-colors hover:bg-[var(--dashboard-card)] hover:text-[var(--dashboard-text)]"
              aria-label="Back to project"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Back</span>
            </Link>
            <div className="min-w-0 border-l border-[var(--dashboard-border)] pl-5">
              <h1 className="truncate text-lg font-semibold tracking-tight text-[var(--dashboard-text)]">
                {architecture.name}
              </h1>
              {architecture.description && (
                <p className="mt-0.5 truncate text-sm text-[var(--dashboard-muted)]">
                  {architecture.description}
                </p>
              )}
            </div>
          </div>

          {/* Right: status + actions */}
          <div className="flex shrink-0 items-center gap-3">
            {apiAvailable === false && (
              <span
                className="rounded-md bg-amber-500/10 px-2 py-1 text-xs font-medium text-amber-500"
                title="Diagram API unavailable"
              >
                API offline
              </span>
            )}
            {diagramError && (
              <span
                className="max-w-[10rem] truncate rounded-md bg-red-500/10 px-2 py-1 text-xs text-red-400"
                title={diagramError}
              >
                {diagramError}
              </span>
            )}
            <button
              type="button"
              onClick={() => fetchDiagram()}
              disabled={diagramLoading}
              className="flex items-center gap-2 rounded-lg border border-[var(--dashboard-border)] bg-[var(--dashboard-card)] px-3 py-2 text-sm font-medium text-[var(--dashboard-text)] shadow-sm transition-colors hover:border-[var(--dashboard-muted)] hover:bg-[var(--dashboard-bg)] disabled:opacity-50"
              title="Refresh diagram from API"
            >
              <ArrowPathIcon className={`h-4 w-4 ${diagramLoading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <span className="hidden rounded-md bg-[var(--dashboard-card)] px-2.5 py-1.5 text-xs text-[var(--dashboard-muted)] lg:inline">
              Click node or edge for details
            </span>
          </div>
        </div>
      </header>

      {/* Spacer so content starts below fixed header */}
      <div className="h-16 flex-shrink-0" aria-hidden />

      {/* Diagram viewer (API only) + drawer */}
      <div className="flex-1 flex relative min-h-0">
        <div className="flex-1 min-w-0 flex flex-col min-h-0">
          {diagramLoading && !diagramData && (
            <div className="flex items-center justify-center flex-1 text-[var(--dashboard-muted)]">
              <ArrowPathIcon className="w-8 h-8 animate-spin mr-2" />
              Rendering diagram…
            </div>
          )}
          {!diagramLoading && diagramData?.svg && (
            <div className="flex-1 min-w-0 min-h-0 flex">
              <DiagramViewer
                diagram={diagramData}
                resourceBaseUrl={getDiagramApiBaseUrl()}
                className="w-full h-full min-h-[400px] flex-1"
                onNodeClick={(node) => {
                  setSelectedDiagramNode(node);
                  setSelectedDiagramEdge(null);
                }}
                onEdgeClick={(edge) => {
                  setSelectedDiagramEdge(edge);
                  setSelectedDiagramNode(null);
                }}
              />
            </div>
          )}
          {!diagramLoading && !diagramData?.svg && (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-6 min-h-[400px]">
              <p className="text-[var(--dashboard-muted)] mb-2">
                {diagramError ? "Diagram could not be loaded." : "No diagram available."}
              </p>
              {diagramError && (
                <p className="text-sm text-[var(--dashboard-muted)] opacity-80 mb-4 max-w-md">
                  {diagramError}
                </p>
              )}
              <button
                type="button"
                onClick={() => fetchDiagram()}
                disabled={diagramLoading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--dashboard-accent)] hover:bg-[var(--dashboard-accent-hover)] text-white text-sm font-medium disabled:opacity-50"
              >
                <ArrowPathIcon className="w-4 h-4" />
                Try again
              </button>
            </div>
          )}
        </div>
        <DiagramInfoDrawer
          node={selectedDiagramNode}
          edge={selectedDiagramEdge}
          resourceBaseUrl={getDiagramApiBaseUrl()}
          nodeMetadata={architecture?.id === "arch-1-1" ? CHECKOUT_FLOW_METADATA.nodes : undefined}
          edgeMetadata={architecture?.id === "arch-1-1" ? CHECKOUT_FLOW_METADATA.edges : undefined}
          isOpen={!!(selectedDiagramNode || selectedDiagramEdge)}
          onClose={() => {
            setSelectedDiagramNode(null);
            setSelectedDiagramEdge(null);
          }}
        />
      </div>
    </div>
  );
}
