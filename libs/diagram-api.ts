import config from "@/config";
import type {
  DiagramRenderRequest,
  DiagramRenderResponse,
  NodeMetadata,
  EdgeMetadata,
} from "@/types/diagram-api";
import { edgeMetadataKey } from "@/types/diagram-api";
import type { Architecture, Component } from "@/types/architecture";

function getBaseUrl(): string {
  const base = config.diagramApiBaseUrl || "http://localhost:8000";
  return base.replace(/\/$/, "");
}

/**
 * Health check for diagram API. GET {BASE_URL}/health returns { status: "ok" }.
 */
export async function diagramApiHealthCheck(): Promise<boolean> {
  try {
    const res = await fetch(`${getBaseUrl()}/health`, { method: "GET" });
    if (!res.ok) return false;
    const data = await res.json();
    return data?.status === "ok";
  } catch {
    return false;
  }
}

/**
 * Call diagram render API. POST {BASE_URL}/api/render with JSON body.
 * Returns the viewer-format response (name, direction, theme, nodes, edges, svg?).
 */
export async function renderDiagram(
  body: DiagramRenderRequest
): Promise<DiagramRenderResponse> {
  const baseUrl = getBaseUrl();
  const res = await fetch(`${baseUrl}/api/render`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Diagram render failed (${res.status}): ${text || res.statusText}`);
  }

  return res.json() as Promise<DiagramRenderResponse>;
}

/** Base URL for diagram API (e.g. for resource paths). */
export function getDiagramApiBaseUrl(): string {
  return getBaseUrl();
}

/** Map component type to optional icon path under resources/ (API serves at {BASE_URL}/resources/...). */
const componentTypeToImage: Record<Component["type"], string | undefined> = {
  gateway: "aws/network/elastic-load-balancing.png",
  "load-balancer": "aws/network/elastic-load-balancing.png",
  service: "aws/compute/elastic-container-service.png",
  api: "aws/compute/lambda.png",
  database: "aws/database/rds.png",
  queue: "aws/integration/simple-queue-service-sqs.png",
  cache: "aws/database/elasticache.png",
};

/**
 * Checkout Flow (E-Commerce) – complex architecture: no title, more nodes/edges/clusters.
 * Use for arch-1-1.
 */
const CHECKOUT_FLOW_RENDER_PAYLOAD: DiagramRenderRequest = {
  name: "",
  direction: "LR",
  theme: "neutral",
  dark: true,
  nodes: [
    { id: "n1", label: "dns", image: "aws/network/route-53.png" },
    { id: "n2", label: "load balancer", image: "aws/network/elastic-load-balancing.png" },
    { id: "n3", label: "web1", image: "aws/compute/elastic-container-service.png" },
    { id: "n4", label: "web2", image: "aws/compute/elastic-container-service.png" },
    { id: "n5", label: "cart service", image: "aws/compute/elastic-container-service.png" },
    { id: "n6", label: "order service", image: "aws/compute/elastic-container-service.png" },
    { id: "n7", label: "payment service", image: "aws/compute/elastic-container-service.png" },
    { id: "n8", label: "inventory service", image: "aws/compute/elastic-container-service.png" },
    { id: "n9", label: "checkout API", image: "aws/compute/lambda.png" },
    { id: "n10", label: "primary db", image: "aws/database/rds.png" },
    { id: "n11", label: "cache", image: "aws/database/elasticache.png" },
    { id: "n12", label: "queue", image: "aws/application-integration/simple-queue-service-sqs.png" },
    { id: "n13", label: "uploads", image: "aws/storage/simple-storage-service-s3.png" },
    { id: "n14", label: "notification", image: "aws/compute/lambda.png" },
  ],
  edges: [
    { source: "n1", target: "n2" },
    { source: "n2", target: "n3" },
    { source: "n2", target: "n4" },
    { source: "n3", target: "n5" },
    { source: "n4", target: "n5" },
    { source: "n5", target: "n9" },
    { source: "n6", target: "n9" },
    { source: "n7", target: "n9" },
    { source: "n8", target: "n9" },
    { source: "n9", target: "n10" },
    { source: "n9", target: "n11" },
    { source: "n9", target: "n12" },
    { source: "n9", target: "n13" },
    { source: "n12", target: "n14" },
  ],
  clusters: [
    { name: "Gateway", nodeIds: ["n1", "n2"] },
    { name: "Web", nodeIds: ["n3", "n4"] },
    { name: "Services", nodeIds: ["n5", "n6", "n7", "n8", "n9"] },
    { name: "Data", nodeIds: ["n10", "n11", "n12", "n13"] },
    { name: "Notifications", nodeIds: ["n14"] },
  ],
};

/** Metadata for Checkout Flow nodes and edges (descriptions, swagger, data schema, etc.) */
export const CHECKOUT_FLOW_METADATA: {
  nodes: Record<string, NodeMetadata>;
  edges: Record<string, EdgeMetadata>;
} = {
  nodes: {
    n1: {
      description: "Route 53 – DNS and traffic policy. Resolves checkout.example.com and health checks.",
      docsUrl: "https://docs.aws.amazon.com/route53/",
    },
    n2: {
      description: "Application Load Balancer – TLS termination, path-based routing to web tier. Health checks on /health.",
      docsUrl: "https://docs.aws.amazon.com/elasticloadbalancing/",
    },
    n3: { description: "Web container 1 – Next.js SSR. Serves cart and checkout UI. Stateless, scales horizontally." },
    n4: { description: "Web container 2 – Next.js SSR. Same as web1 for high availability and load distribution." },
    n5: {
      description: "Cart Service – manages basket, quantities, and coupons. Exposes REST API for add/update/remove.",
      apiEndpoints: ["GET/POST /api/cart", "PATCH /api/cart/items/:id", "DELETE /api/cart/items/:id"],
      swaggerUrl: "/api/cart/swagger.json",
    },
    n6: {
      description: "Order Service – creates and updates orders. Validates inventory and payment before persisting.",
      apiEndpoints: ["POST /api/orders", "GET /api/orders/:id", "PATCH /api/orders/:id/status"],
      swaggerUrl: "/api/orders/swagger.json",
    },
    n7: {
      description: "Payment Service – Stripe integration. Charges, refunds, and payment-method management.",
      apiEndpoints: ["POST /api/payments/intent", "POST /api/payments/confirm", "POST /api/payments/refund"],
      swaggerUrl: "/api/payments/swagger.json",
    },
    n8: {
      description: "Inventory Service – stock levels and reservations. Locks inventory during checkout.",
      apiEndpoints: ["GET /api/inventory/:sku", "POST /api/inventory/reserve", "POST /api/inventory/release"],
      swaggerUrl: "/api/inventory/swagger.json",
    },
    n9: {
      description: "Checkout API (Lambda) – orchestrates cart → order → payment → inventory. Idempotent with idempotency keys.",
      apiEndpoints: ["POST /api/checkout", "GET /api/checkout/status/:id"],
      swaggerUrl: "/api/checkout/swagger.json",
    },
    n10: {
      description: "Primary DB (RDS Postgres) – orders, order_items, payments, inventory snapshots. ACID transactions.",
      dataSchema: "orders, order_items, payments, inventory_reservations, idempotency_keys",
    },
    n11: {
      description: "ElastiCache Redis – session cart cache, rate limiting, idempotency key store. TTL 24h.",
      dataSchema: "cart:{sessionId}, idempotency:{key}, ratelimit:{client}",
    },
    n12: {
      description: "SQS – order confirmation and notification events. Async processing after checkout success.",
      dataSchema: "checkout_events.fifo, notification_events.fifo",
    },
    n13: {
      description: "S3 – receipts PDFs, invoices, and order attachments. Lifecycle to Glacier after 90 days.",
      dataSchema: "bucket: checkout-docs, prefix: receipts/ | invoices/",
    },
    n14: {
      description: "Notification Lambda – sends email (SES) and optional SMS. Triggered by SQS messages.",
      apiEndpoints: ["Invoked by SQS only"],
    },
  },
  edges: {
    [edgeMetadataKey("n1", "n2")]: { description: "DNS resolution to ALB.", protocol: "HTTPS", flowType: "sync" },
    [edgeMetadataKey("n2", "n3")]: { description: "LB forwards to web1.", protocol: "HTTP/1.1", flowType: "sync" },
    [edgeMetadataKey("n2", "n4")]: { description: "LB forwards to web2.", protocol: "HTTP/1.1", flowType: "sync" },
    [edgeMetadataKey("n3", "n5")]: { description: "Web calls cart API for basket.", protocol: "REST", flowType: "sync" },
    [edgeMetadataKey("n4", "n5")]: { description: "Web calls cart API.", protocol: "REST", flowType: "sync" },
    [edgeMetadataKey("n5", "n9")]: { description: "Cart summary and items sent to checkout.", protocol: "REST", flowType: "sync" },
    [edgeMetadataKey("n6", "n9")]: { description: "Order service creates order record.", protocol: "gRPC", flowType: "sync" },
    [edgeMetadataKey("n7", "n9")]: { description: "Payment confirmation to checkout.", protocol: "REST", flowType: "sync" },
    [edgeMetadataKey("n8", "n9")]: { description: "Inventory reserve/release.", protocol: "gRPC", flowType: "sync" },
    [edgeMetadataKey("n9", "n10")]: { description: "Persist order and payment.", protocol: "SQL", flowType: "sync" },
    [edgeMetadataKey("n9", "n11")]: { description: "Cache idempotency and session.", protocol: "Redis", flowType: "sync" },
    [edgeMetadataKey("n9", "n12")]: { description: "Publish order-confirmed event.", protocol: "SQS", flowType: "async" },
    [edgeMetadataKey("n9", "n13")]: { description: "Upload receipt PDF.", protocol: "S3 API", flowType: "sync" },
    [edgeMetadataKey("n12", "n14")]: { description: "Trigger notification on new message.", protocol: "SQS", flowType: "async" },
  },
};

/**
 * Build diagram render request from our Architecture (nodes, edges, optional clusters).
 * For Checkout Flow (arch-1-1) returns the new-service-style payload; otherwise derives from components.
 */
export function architectureToRenderRequest(
  architecture: Architecture,
  options?: { direction?: DiagramRenderRequest["direction"]; theme?: DiagramRenderRequest["theme"] }
): DiagramRenderRequest {
  if (architecture.id === "arch-1-1") {
    return {
      ...CHECKOUT_FLOW_RENDER_PAYLOAD,
      name: "", // no title on graph
      direction: options?.direction ?? CHECKOUT_FLOW_RENDER_PAYLOAD.direction,
      theme: options?.theme ?? CHECKOUT_FLOW_RENDER_PAYLOAD.theme,
    };
  }

  const { components } = architecture;
  const nodes = components.map((c) => ({
    id: c.id,
    label: c.name,
    image: componentTypeToImage[c.type],
  }));
  const edges: DiagramRenderRequest["edges"] = [];
  components.forEach((c) => {
    c.connections.forEach((targetId) => {
      edges.push({ source: c.id, target: targetId });
    });
  });
  return {
    name: architecture.name,
    direction: options?.direction ?? "LR",
    theme: options?.theme ?? "neutral",
    dark: true,
    nodes,
    edges,
    clusters: [],
  };
}
