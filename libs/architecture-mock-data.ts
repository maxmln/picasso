import type { Architecture, Component } from "@/types/architecture";

function makeArchitecture(
  id: string,
  name: string,
  description: string,
  components: Component[],
  updatedAt: Date = new Date()
): Architecture {
  return {
    id,
    name,
    description,
    components,
    createdAt: updatedAt,
    updatedAt,
  };
}

function makeComponent(
  id: string,
  type: Component["type"],
  name: string,
  description: string,
  position: { x: number; y: number },
  connections: string[] = [],
  api?: string
): Component {
  return {
    id,
    type,
    name,
    description,
    position,
    connections,
    ...(api && { api }),
  };
}

// Full mock architectures with components for canvas. Keys must match ids used in dashboard project pages.
export const mockArchitecturesById: Record<string, Architecture> = {
  "arch-1-1": makeArchitecture(
    "arch-1-1",
    "Checkout Flow",
    "Payment gateway, order service, and inventory integration for checkout.",
    [
      makeComponent("n1", "gateway", "dns", "Route 53 / DNS", { x: 20, y: 100 }, ["n2"]),
      makeComponent("n2", "load-balancer", "load balancer", "ALB", { x: 120, y: 100 }, ["n3", "n4"]),
      makeComponent("n3", "service", "web1", "Web 1 (ECS)", { x: 220, y: 40 }, ["n5"]),
      makeComponent("n4", "service", "web2", "Web 2 (ECS)", { x: 220, y: 160 }, ["n5"]),
      makeComponent("n5", "service", "cart service", "Cart Service", { x: 340, y: 60 }, ["n9"]),
      makeComponent("n6", "service", "order service", "Order Service", { x: 340, y: 100 }, ["n9"]),
      makeComponent("n7", "service", "payment service", "Payment Service", { x: 340, y: 140 }, ["n9"]),
      makeComponent("n8", "service", "inventory service", "Inventory Service", { x: 340, y: 180 }, ["n9"]),
      makeComponent("n9", "api", "checkout API", "Checkout API (Lambda)", { x: 480, y: 100 }, ["n10", "n11", "n12", "n13"]),
      makeComponent("n10", "database", "primary db", "RDS Postgres", { x: 620, y: 40 }, []),
      makeComponent("n11", "cache", "cache", "Redis", { x: 620, y: 80 }, []),
      makeComponent("n12", "queue", "queue", "SQS", { x: 620, y: 120 }, ["n14"]),
      makeComponent("n13", "service", "uploads", "S3", { x: 620, y: 160 }, []),
      makeComponent("n14", "api", "notification", "Notification Lambda", { x: 760, y: 120 }, []),
    ]
  ),
  "arch-1-2": makeArchitecture(
    "arch-1-2",
    "Product Catalog",
    "Search, filters, and product detail services.",
    [
      makeComponent("c1", "gateway", "Catalog API", "Product and search endpoints", { x: 40, y: 100 }, ["c2", "c3"]),
      makeComponent("c2", "service", "Search Service", "Full-text search", { x: 300, y: 40 }, ["c4"], "/api/search"),
      makeComponent("c3", "service", "Product Service", "CRUD for products", { x: 300, y: 160 }, ["c4"], "/api/products"),
      makeComponent("c4", "database", "Products DB", "Product and inventory data", { x: 540, y: 100 }, []),
    ]
  ),
  "arch-1-3": makeArchitecture(
    "arch-1-3",
    "User & Auth",
    "Authentication, profile, and session management.",
    [
      makeComponent("c1", "gateway", "Auth Gateway", "Login and token validation", { x: 40, y: 80 }, ["c2", "c3"]),
      makeComponent("c2", "service", "Auth Service", "JWT and sessions", { x: 260, y: 40 }, ["c4"], "/api/auth"),
      makeComponent("c3", "service", "Profile Service", "User profile and preferences", { x: 260, y: 120 }, ["c4"], "/api/profile"),
      makeComponent("c4", "database", "Users DB", "User accounts and sessions", { x: 480, y: 80 }, []),
    ]
  ),
  "arch-2-1": makeArchitecture(
    "arch-2-1",
    "API Gateway",
    "Rate limiting, auth, and routing for mobile clients.",
    [
      makeComponent("c1", "load-balancer", "Load Balancer", "Distributes traffic", { x: 40, y: 80 }, ["c2"]),
      makeComponent("c2", "gateway", "API Gateway", "Rate limit and auth", { x: 240, y: 80 }, ["c3", "c4"]),
      makeComponent("c3", "cache", "Redis", "Rate limit and session cache", { x: 460, y: 40 }, []),
      makeComponent("c4", "api", "Backend Routes", "Microservices router", { x: 460, y: 120 }, []),
    ]
  ),
  "arch-2-2": makeArchitecture(
    "arch-2-2",
    "Realtime Layer",
    "WebSockets and push notifications.",
    [
      makeComponent("c1", "gateway", "WebSocket Gateway", "Connection management", { x: 40, y: 80 }, ["c2", "c3"]),
      makeComponent("c2", "queue", "Message Queue", "Event distribution", { x: 280, y: 40 }, ["c4"]),
      makeComponent("c3", "service", "Presence Service", "Online status", { x: 280, y: 120 }, ["c4"], "/api/presence"),
      makeComponent("c4", "database", "Events DB", "Message history", { x: 500, y: 80 }, []),
    ]
  ),
  "arch-3-1": makeArchitecture(
    "arch-3-1",
    "Data Pipeline",
    "Ingestion, transformation, and storage for analytics.",
    [
      makeComponent("c1", "api", "Ingestion API", "Event ingestion", { x: 40, y: 100 }, ["c2"], "/api/events"),
      makeComponent("c2", "queue", "Event Queue", "Buffers events", { x: 260, y: 100 }, ["c3"]),
      makeComponent("c3", "service", "Transform Service", "ETL and enrichment", { x: 460, y: 60 }, ["c4", "c5"]),
      makeComponent("c4", "database", "Warehouse", "Analytics storage", { x: 680, y: 40 }, []),
      makeComponent("c5", "cache", "Aggregation Cache", "Pre-computed metrics", { x: 680, y: 120 }, []),
    ]
  ),
  "arch-3-2": makeArchitecture(
    "arch-3-2",
    "Reporting API",
    "Aggregations and report generation.",
    [
      makeComponent("c1", "gateway", "Reports API", "Report endpoints", { x: 40, y: 80 }, ["c2", "c3"]),
      makeComponent("c2", "service", "Aggregation Service", "Metrics and rollups", { x: 260, y: 40 }, ["c4"], "/api/aggregate"),
      makeComponent("c3", "service", "Export Service", "PDF/CSV export", { x: 260, y: 120 }, ["c4"], "/api/export"),
      makeComponent("c4", "database", "Analytics DB", "Reporting data", { x: 480, y: 80 }, []),
    ]
  ),
  "arch-4-1": makeArchitecture(
    "arch-4-1",
    "Multi-tenant Core",
    "Tenant isolation, config, and RBAC.",
    [
      makeComponent("c1", "gateway", "Tenant Gateway", "Tenant context and routing", { x: 40, y: 100 }, ["c2", "c3"]),
      makeComponent("c2", "service", "Config Service", "Per-tenant config", { x: 280, y: 40 }, ["c4"], "/api/config"),
      makeComponent("c3", "service", "RBAC Service", "Roles and permissions", { x: 280, y: 160 }, ["c4"], "/api/rbac"),
      makeComponent("c4", "database", "Tenants DB", "Tenant and config storage", { x: 520, y: 100 }, []),
    ]
  ),
  "arch-4-2": makeArchitecture(
    "arch-4-2",
    "Content Delivery",
    "CDN, preview, and publish workflows.",
    [
      makeComponent("c1", "gateway", "Content API", "Read and publish", { x: 40, y: 80 }, ["c2", "c3"]),
      makeComponent("c2", "service", "Preview Service", "Draft rendering", { x: 260, y: 40 }, ["c4"], "/api/preview"),
      makeComponent("c3", "service", "Publish Service", "Publish to CDN", { x: 260, y: 120 }, ["c4", "c5"], "/api/publish"),
      makeComponent("c4", "database", "Content DB", "Drafts and metadata", { x: 480, y: 60 }, []),
      makeComponent("c5", "cache", "CDN Cache", "Edge cache", { x: 480, y: 140 }, []),
    ]
  ),
  "arch-5-1": makeArchitecture(
    "arch-5-1",
    "Legacy Adapter",
    "Adapters and sync for legacy systems.",
    [
      makeComponent("c1", "api", "Legacy API", "Legacy system facade", { x: 40, y: 100 }, ["c2", "c3"], "/api/legacy"),
      makeComponent("c2", "service", "Adapter Service", "Protocol translation", { x: 280, y: 50 }, ["c4"]),
      makeComponent("c3", "queue", "Sync Queue", "Event sync to new system", { x: 280, y: 150 }, ["c4"]),
      makeComponent("c4", "database", "Legacy DB", "Replicated legacy data", { x: 500, y: 100 }, []),
    ]
  ),
  "arch-5-2": makeArchitecture(
    "arch-5-2",
    "New Services",
    "Target microservices for migrated features.",
    [
      makeComponent("c1", "gateway", "Services Gateway", "New API gateway", { x: 40, y: 80 }, ["c2", "c3"]),
      makeComponent("c2", "service", "Order Service", "Order domain", { x: 260, y: 40 }, ["c4"], "/api/orders"),
      makeComponent("c3", "service", "Inventory Service", "Stock and catalog", { x: 260, y: 120 }, ["c4"], "/api/inventory"),
      makeComponent("c4", "database", "Domain DB", "New system storage", { x: 480, y: 80 }, []),
    ]
  ),
};

/** Get project id from architecture id (e.g. arch-1-1 -> 1). */
export function getProjectIdFromArchitectureId(archId: string): string | null {
  const match = archId.match(/^arch-(\d+)-\d+$/);
  return match ? match[1] : null;
}
