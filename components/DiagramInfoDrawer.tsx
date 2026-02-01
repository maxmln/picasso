"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import type { DiagramRenderResponse, NodeMetadata, EdgeMetadata } from "@/types/diagram-api";
import { edgeMetadataKey } from "@/types/diagram-api";

type DiagramNode = DiagramRenderResponse["nodes"][number];
type DiagramEdge = DiagramRenderResponse["edges"][number];

interface DiagramInfoDrawerProps {
  node: DiagramNode | null;
  edge: DiagramEdge | null;
  resourceBaseUrl: string;
  nodeMetadata?: Record<string, NodeMetadata>;
  edgeMetadata?: Record<string, EdgeMetadata>;
  isOpen: boolean;
  onClose: () => void;
}

const DRAWER_DURATION_MS = 200;

export default function DiagramInfoDrawer({
  node,
  edge,
  resourceBaseUrl,
  nodeMetadata = {},
  edgeMetadata = {},
  isOpen,
  onClose,
}: DiagramInfoDrawerProps) {
  const isVisible = isOpen && (!!node || !!edge);
  const [entered, setEntered] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastContentRef = useRef<{ node: DiagramNode | null; edge: DiagramEdge | null }>({ node: null, edge: null });

  if (isVisible && (node || edge)) {
    lastContentRef.current = { node: node ?? null, edge: edge ?? null };
  }

  useEffect(() => {
    if (!isVisible) {
      setEntered(false);
      setIsClosing(false);
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
        closeTimeoutRef.current = null;
      }
      return;
    }
    setEntered(false);
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => setEntered(true));
    });
    return () => cancelAnimationFrame(raf);
  }, [isVisible]);

  const handleClose = useCallback(() => {
    setIsClosing((prev) => {
      if (prev) return prev;
      closeTimeoutRef.current = setTimeout(() => {
        closeTimeoutRef.current = null;
        onClose();
      }, DRAWER_DURATION_MS);
      return true;
    });
  }, [onClose]);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isVisible && !isClosing) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") handleClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isVisible, isClosing, handleClose]);

  if (!isVisible && !isClosing) return null;

  const base = resourceBaseUrl.replace(/\/$/, "");
  const displayNode = isClosing ? lastContentRef.current.node : node;
  const displayEdge = isClosing ? lastContentRef.current.edge : edge;
  const meta = displayNode
    ? nodeMetadata[displayNode.id]
    : displayEdge
      ? edgeMetadata[edgeMetadataKey(displayEdge.source, displayEdge.target)]
      : undefined;
  const slideOut = isClosing;

  return (
    <>
      {/* Backdrop: click outside closes drawer */}
      <div
        role="presentation"
        className="fixed inset-0 z-40 bg-black/40 transition-opacity duration-200 ease-out"
        style={{ opacity: entered && !slideOut ? 1 : 0 }}
        onClick={handleClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-label={node ? "Node details" : "Edge details"}
        className="fixed right-0 top-0 h-full w-96 bg-[var(--dashboard-surface)] border-l border-[var(--dashboard-border)] z-50 text-[var(--dashboard-text)] shadow-xl transition-transform duration-200 ease-out"
        style={{
          transform: slideOut ? "translateX(100%)" : entered ? "translateX(0)" : "translateX(100%)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
      <div className="p-6 border-b border-gray-700 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">
          {displayNode ? "Node" : "Edge"} Details
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="text-gray-400 hover:text-white transition-colors p-1"
          aria-label="Close"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="p-6 space-y-6 overflow-y-auto h-[calc(100%-80px)]">
        {displayNode && (
          <>
            <div className="flex items-center gap-3">
              {displayNode.image ? (
                <img
                  src={`${base}/resources/${displayNode.image}`}
                  alt=""
                  className="w-12 h-12 rounded-lg object-contain bg-gray-800"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-gray-700 flex items-center justify-center text-white font-bold text-lg">
                  {displayNode.label.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <h3 className="text-lg font-semibold text-white">{displayNode.label}</h3>
                <span className="text-xs text-gray-400 font-mono">id: {displayNode.id}</span>
              </div>
            </div>

            {(meta as NodeMetadata)?.description && (
              <div>
                <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">Description</h4>
                <p className="text-gray-200 text-sm leading-relaxed">{(meta as NodeMetadata).description}</p>
              </div>
            )}

            {(meta as NodeMetadata)?.apiEndpoints && (meta as NodeMetadata).apiEndpoints!.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">API Endpoints</h4>
                <ul className="space-y-1.5">
                  {(meta as NodeMetadata).apiEndpoints!.map((ep, i) => (
                    <li key={i}>
                      <code className="text-green-400 text-sm bg-gray-800 rounded px-2 py-1 block break-all">
                        {ep}
                      </code>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(meta as NodeMetadata)?.swaggerUrl && (
              <div>
                <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">Swagger / OpenAPI</h4>
                <a
                  href={(meta as NodeMetadata).swaggerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 text-sm break-all"
                >
                  {(meta as NodeMetadata).swaggerUrl}
                </a>
              </div>
            )}

            {(meta as NodeMetadata)?.dataSchema && (
              <div>
                <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">Data / Schema</h4>
                <pre className="text-amber-200 text-xs bg-gray-800 rounded p-3 overflow-x-auto whitespace-pre-wrap font-mono">
                  {(meta as NodeMetadata).dataSchema}
                </pre>
              </div>
            )}

            {(meta as NodeMetadata)?.docsUrl && (
              <div>
                <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">Docs</h4>
                <a
                  href={(meta as NodeMetadata).docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 text-sm break-all"
                >
                  {(meta as NodeMetadata).docsUrl}
                </a>
              </div>
            )}

            {displayNode.image && !(meta as NodeMetadata)?.description && (
              <div>
                <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">Image</h4>
                <code className="text-gray-400 text-sm break-all block bg-gray-800 rounded p-2">
                  {displayNode.image}
                </code>
              </div>
            )}
          </>
        )}

        {displayEdge && (
          <>
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase mb-2">Connection</h3>
              <p className="text-white font-medium">
                <span className="text-blue-400">{displayEdge.source}</span>
                <span className="text-gray-500 mx-2">→</span>
                <span className="text-blue-400">{displayEdge.target}</span>
              </p>
            </div>

            {(meta as EdgeMetadata)?.description && (
              <div>
                <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">Description</h4>
                <p className="text-gray-200 text-sm leading-relaxed">{(meta as EdgeMetadata).description}</p>
              </div>
            )}

            {((meta as EdgeMetadata)?.protocol || (meta as EdgeMetadata)?.flowType) && (
              <div className="space-y-2">
                {(meta as EdgeMetadata).protocol && (
                  <div>
                    <span className="text-xs font-medium text-gray-400 uppercase">Protocol</span>
                    <div><code className="text-cyan-400 text-sm bg-gray-800 rounded px-2 py-1">{(meta as EdgeMetadata).protocol}</code></div>
                  </div>
                )}
                {(meta as EdgeMetadata).flowType && (
                  <div>
                    <span className="text-xs font-medium text-gray-400 uppercase">Flow</span>
                    <div><code className="text-cyan-400 text-sm bg-gray-800 rounded px-2 py-1">{(meta as EdgeMetadata).flowType}</code></div>
                  </div>
                )}
              </div>
            )}

            {displayEdge.label && (
              <div>
                <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">Label</h4>
                <p className="text-gray-300 text-sm">{displayEdge.label}</p>
              </div>
            )}

            <div>
              <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">Edge ID</h4>
              <code className="text-gray-400 text-xs bg-gray-800 rounded px-2 py-1">
                {displayEdge.source} → {displayEdge.target}
              </code>
            </div>
          </>
        )}
      </div>
    </div>
    </>
  );
}
