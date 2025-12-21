export type ComponentType = "service" | "database" | "api" | "queue" | "cache" | "gateway" | "load-balancer";

export interface Component {
  id: string;
  type: ComponentType;
  name: string;
  description: string;
  api?: string;
  position: { x: number; y: number };
  connections: string[]; // IDs of connected components
  metadata?: Record<string, any>;
}

export interface Architecture {
  id: string;
  name: string;
  description: string;
  components: Component[];
  createdAt: Date;
  updatedAt: Date;
}


