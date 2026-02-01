"use client";

import { useMemo, useRef, useEffect, useState, useCallback } from "react";
import { MagnifyingGlassPlusIcon, MagnifyingGlassMinusIcon } from "@heroicons/react/24/outline";
import type { DiagramRenderResponse } from "@/types/diagram-api";

type DiagramNode = DiagramRenderResponse["nodes"][number];
type DiagramEdge = DiagramRenderResponse["edges"][number];

const ZOOM_MIN = 0.25;
const ZOOM_MAX = 2;
const ZOOM_STEP = 0.25;
/** Wheel/pinch: scale factor so zoom responds smoothly to deltaY (lower = less sensitive) */
const ZOOM_WHEEL_SENSITIVITY = 0.0008;

interface DiagramViewerProps {
  diagram: DiagramRenderResponse;
  resourceBaseUrl: string;
  className?: string;
  onNodeClick?: (node: DiagramNode) => void;
  onEdgeClick?: (edge: DiagramEdge) => void;
}

const DIAGRAM_STYLES = `
  /* Dark background, light text – TrustMRR color scheme */
  .diagram-viewer-interactive { background: var(--dashboard-bg) !important; }
  .diagram-viewer-interactive svg { background: var(--dashboard-bg) !important; }
  .diagram-viewer-interactive text { fill: var(--dashboard-text) !important; }
  .diagram-viewer-interactive .node rect, .diagram-viewer-interactive .node polygon,
  .diagram-viewer-interactive .cluster rect { fill: var(--dashboard-card) !important; stroke: var(--dashboard-border) !important; }
  .diagram-viewer-interactive .edge path, .diagram-viewer-interactive .edge line { stroke: var(--dashboard-muted) !important; }
  /* Hide graph title */
  .diagram-viewer-interactive #graph0 > text,
  .diagram-viewer-interactive .graph > text:first-of-type,
  .diagram-viewer-interactive [class*="title"] { display: none !important; }
  /* Hover and pointer */
  .diagram-viewer-interactive .diagram-node,
  .diagram-viewer-interactive .diagram-edge { cursor: pointer; transition: filter 0.15s ease, stroke 0.15s ease; }
  .diagram-viewer-interactive .diagram-node:hover,
  .diagram-viewer-interactive .diagram-node.diagram-highlight { filter: brightness(1.25); }
  .diagram-viewer-interactive .diagram-edge:hover line,
  .diagram-viewer-interactive .diagram-edge:hover path,
  .diagram-viewer-interactive .diagram-edge.diagram-highlight line,
  .diagram-viewer-interactive .diagram-edge.diagram-highlight path { stroke: var(--dashboard-accent) !important; stroke-width: 2.5 !important; }
`;

/**
 * Renders the diagram API response with interactive nodes and edges:
 * hover highlight and click to open the side drawer.
 */
export default function DiagramViewer({
  diagram,
  resourceBaseUrl,
  className = "",
  onNodeClick,
  onEdgeClick,
}: DiagramViewerProps) {
  const base = resourceBaseUrl.replace(/\/$/, "");
  const containerRef = useRef<HTMLDivElement>(null);
  const zoomWrapperRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [contentSize, setContentSize] = useState<{ w: number; h: number } | null>(null);

  const zoomIn = useCallback(() => {
    setZoom((z) => Math.min(ZOOM_MAX, z + ZOOM_STEP));
  }, []);
  const zoomOut = useCallback(() => {
    setZoom((z) => Math.max(ZOOM_MIN, z - ZOOM_STEP));
  }, []);

  const svgWithBaseUrl = useMemo(() => {
    if (!diagram.svg) return null;
    return diagram.svg
      .replace(/\bhref="\/resources\//g, `href="${base}/resources/`)
      .replace(/\bxlink:href="\/resources\//g, `xlink:href="${base}/resources/`);
  }, [diagram.svg, base]);

  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    function onWheel(e: WheelEvent) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      setZoom((z) => {
        // Scale zoom change by deltaY for smooth, less sensitive pinch/wheel
        const delta = -e.deltaY * ZOOM_WHEEL_SENSITIVITY;
        const next = z * (1 + delta);
        return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, next));
      });
    }
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    if (!svgWithBaseUrl) return;
    let retryId: ReturnType<typeof setTimeout> | null = null;
    const t = setTimeout(() => {
      if (!containerRef.current) return;
      const svg = containerRef.current.querySelector("svg");
      if (!svg) return;
      const bbox = svg.getBBox();
      const w = bbox.width + bbox.x;
      const h = bbox.height + bbox.y;
      setContentSize({ w, h });
      // Fit diagram fully in viewport = 100%; run after layout (rAF x2 + retry if container not sized yet)
      const applyFit = (): boolean => {
        if (!containerRef.current || w <= 0 || h <= 0) return false;
        const cw = containerRef.current.clientWidth;
        const ch = containerRef.current.clientHeight;
        if (cw <= 0 || ch <= 0) return true; // need retry
        const fitZoom = Math.min(cw / w, ch / h, 1);
        const clamped = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, fitZoom));
        setZoom(clamped);
        return false;
      };
      const runFit = () => {
        if (applyFit()) {
          retryId = setTimeout(runFit, 50);
        }
      };
      requestAnimationFrame(() => requestAnimationFrame(runFit));
    }, 0);
    return () => {
      clearTimeout(t);
      if (retryId !== null) clearTimeout(retryId);
    };
  }, [svgWithBaseUrl]);

  useEffect(() => {
    if (!svgWithBaseUrl || !containerRef.current) return;

    let cancelled = false;
    let teardown: (() => void) | null = null;

    const t = setTimeout(() => {
      if (cancelled || !containerRef.current) return;
      const container = containerRef.current;
      const svg = container.querySelector("svg");
      if (!svg) return;

      const nodeCleanups: (() => void)[] = [];
      const edgeCleanups: (() => void)[] = [];

      // Nodes: find by id (Graphviz often uses node id as the group id)
      diagram.nodes.forEach((node) => {
        const el = container.querySelector(`[id="${CSS.escape(node.id)}"]`) as HTMLElement | null;
        if (!el) return;

        el.classList.add("diagram-node");
        el.style.cursor = "pointer";

        const handleClick = (e: Event) => {
          e.stopPropagation();
          onNodeClick?.(node);
        };
        const handleEnter = () => el.classList.add("diagram-highlight");
        const handleLeave = () => el.classList.remove("diagram-highlight");

        el.addEventListener("click", handleClick);
        el.addEventListener("mouseenter", handleEnter);
        el.addEventListener("mouseleave", handleLeave);

        nodeCleanups.push(() => {
          el.removeEventListener("click", handleClick);
          el.removeEventListener("mouseenter", handleEnter);
          el.removeEventListener("mouseleave", handleLeave);
          el.classList.remove("diagram-node", "diagram-highlight");
        });
      });

      // Edges: Graphviz often uses id "edge1", "edge2", ... in same order as edges
      const edgeEls = container.querySelectorAll('[id^="edge"]');
      diagram.edges.forEach((edge, i) => {
        const el = edgeEls[i] as HTMLElement | null;
        if (!el) {
          // Fallback: try id "source_target" or "edge_source_target"
          const fallback = container.querySelector(
            `[id="${CSS.escape(edge.source)}_${CSS.escape(edge.target)}"], [id="edge_${CSS.escape(edge.source)}_${CSS.escape(edge.target)}"]`
          ) as HTMLElement | null;
          if (!fallback) return;
          attachEdge(fallback, edge, edgeCleanups);
          return;
        }
        attachEdge(el, edge, edgeCleanups);
      });

      function attachEdge(el: HTMLElement, edge: DiagramEdge, cleanups: (() => void)[]) {
        el.classList.add("diagram-edge");
        el.style.cursor = "pointer";

        const handleClick = (e: Event) => {
          e.stopPropagation();
          onEdgeClick?.(edge);
        };
        const handleEnter = () => el.classList.add("diagram-highlight");
        const handleLeave = () => el.classList.remove("diagram-highlight");

        el.addEventListener("click", handleClick);
        el.addEventListener("mouseenter", handleEnter);
        el.addEventListener("mouseleave", handleLeave);

        cleanups.push(() => {
          el.removeEventListener("click", handleClick);
          el.removeEventListener("mouseenter", handleEnter);
          el.removeEventListener("mouseleave", handleLeave);
          el.classList.remove("diagram-edge", "diagram-highlight");
        });
      }

      teardown = () => {
        nodeCleanups.forEach((fn) => fn());
        edgeCleanups.forEach((fn) => fn());
      };
    }, 0);

    return () => {
      cancelled = true;
      clearTimeout(t);
      teardown?.();
    };
  }, [svgWithBaseUrl, diagram.nodes, diagram.edges, onNodeClick, onEdgeClick, contentSize, zoom]);

  if (!svgWithBaseUrl) {
    return (
      <div className={`flex items-center justify-center text-gray-500 ${className}`}>
        No diagram SVG returned
      </div>
    );
  }

  return (
    <div className={`diagram-viewer-interactive relative h-full min-h-0 flex flex-col ${className}`}>
      <style dangerouslySetInnerHTML={{ __html: DIAGRAM_STYLES }} />
      {/* Scrollable viewport: only this area scrolls; size is fixed by flex */}
      <div ref={containerRef} className="flex-1 min-h-0 overflow-auto relative">
        <div
          ref={zoomWrapperRef}
          className="inline-block min-w-full min-h-full"
          style={
            contentSize
              ? { width: contentSize.w * zoom, height: contentSize.h * zoom }
              : undefined
          }
        >
          <div
            className="origin-top-left"
            style={
              contentSize
                ? {
                    width: contentSize.w,
                    height: contentSize.h,
                    transform: `scale(${zoom})`,
                  }
                : undefined
            }
          >
            <div dangerouslySetInnerHTML={{ __html: svgWithBaseUrl }} />
          </div>
        </div>
      </div>
      {/* Zoom controls: fixed to viewport so they never move with zoom/scroll */}
      <div className="fixed bottom-4 right-4 z-30 flex flex-col gap-1 rounded-lg border border-[var(--dashboard-border)] bg-[var(--dashboard-card)] p-1 shadow-lg pointer-events-auto shrink-0">
          <button
            type="button"
            onClick={zoomIn}
            disabled={zoom >= ZOOM_MAX}
            className="p-2 rounded-md text-[var(--dashboard-muted)] hover:text-[var(--dashboard-text)] hover:bg-[var(--dashboard-surface)] disabled:opacity-40 disabled:pointer-events-none transition-colors"
            title="Zoom in (Ctrl+scroll)"
            aria-label="Zoom in"
          >
            <MagnifyingGlassPlusIcon className="w-5 h-5" />
          </button>
          <span className="text-center text-xs text-[var(--dashboard-muted)] px-1">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoom <= ZOOM_MIN}
            className="p-2 rounded-md text-[var(--dashboard-muted)] hover:text-[var(--dashboard-text)] hover:bg-[var(--dashboard-surface)] disabled:opacity-40 disabled:pointer-events-none transition-colors"
            title="Zoom out (Ctrl+scroll)"
            aria-label="Zoom out"
          >
            <MagnifyingGlassMinusIcon className="w-5 h-5" />
          </button>
      </div>
    </div>
  );
}
