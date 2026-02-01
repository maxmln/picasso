/** Request body for POST /api/render */
export interface DiagramRenderRequest {
  name: string;
  direction?: "LR" | "RL" | "TB" | "BT";
  theme?: "neutral" | "pastel" | "blues" | "greens" | "orange";
  nodes: { id: string; label: string; image?: string }[];
  edges: { source: string; target: string; label?: string; direction?: string; color?: string; style?: string }[];
  clusters?: { name: string; nodeIds: string[] }[];
  /** When true, render with dark background and light text */
  dark?: boolean;
}

/** Response from POST /api/render - use as diagram data for the viewer */
export interface DiagramRenderResponse {
  name: string;
  direction: string;
  theme: string;
  nodes: { id: string; label: string; image?: string }[];
  edges: { source: string; target: string; label?: string; direction?: string; color?: string; style?: string }[];
  svg?: string;
  dark?: boolean;
}

/** Metadata for a diagram node (descriptions, API docs, data schema, etc.) */
export interface NodeMetadata {
  description?: string;
  /** Swagger/OpenAPI spec URL for API nodes */
  swaggerUrl?: string;
  /** API base URL or endpoint summary */
  apiEndpoints?: string[];
  /** Data schema or table description for DB/storage nodes */
  dataSchema?: string;
  /** Optional link to runbooks or docs */
  docsUrl?: string;
  [key: string]: string | string[] | undefined;
}

/** Metadata for a diagram edge (description, protocol, etc.) */
export interface EdgeMetadata {
  description?: string;
  protocol?: string;
  /** e.g. sync, async, event-driven */
  flowType?: string;
  [key: string]: string | undefined;
}

export function edgeMetadataKey(source: string, target: string): string {
  return `${source}::${target}`;
}
