"use client";

import { useState, useRef, useEffect } from "react";
import { Component } from "@/types/architecture";

interface ArchitectureCanvasProps {
  components: Component[];
  selectedComponent: Component | null;
  onComponentClick: (component: Component) => void;
  isEditMode: boolean;
  onUpdateComponent?: (componentId: string, position: { x: number; y: number }) => void;
}

export default function ArchitectureCanvas({
  components,
  selectedComponent,
  onComponentClick,
  isEditMode,
  onUpdateComponent,
}: ArchitectureCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      service: "bg-blue-500",
      database: "bg-green-500",
      api: "bg-purple-500",
      queue: "bg-orange-500",
      cache: "bg-yellow-500",
      gateway: "bg-red-500",
      "load-balancer": "bg-indigo-500",
    };
    return colors[type] || "bg-gray-500";
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      service: "⚙️",
      database: "🗄️",
      api: "🔌",
      queue: "📬",
      cache: "💾",
      gateway: "🚪",
      "load-balancer": "⚖️",
    };
    return icons[type] || "📦";
  };

  const handleMouseDown = (e: React.MouseEvent, componentId: string) => {
    if (!isEditMode) return;
    e.preventDefault();
    const component = components.find((c) => c.id === componentId);
    if (!component) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    setDragging(componentId);
    setDragOffset({
      x: e.clientX - rect.left - component.position.x,
      y: e.clientY - rect.top - component.position.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging || !isEditMode || !onUpdateComponent) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const newX = e.clientX - rect.left - dragOffset.x;
    const newY = e.clientY - rect.top - dragOffset.y;

    onUpdateComponent(dragging, { x: Math.max(0, newX), y: Math.max(0, newY) });
  };

  const handleMouseUp = () => {
    setDragging(null);
  };

  // Draw connections
  const drawConnections = () => {
    const connections: JSX.Element[] = [];
    components.forEach((component) => {
      component.connections.forEach((targetId) => {
        const target = components.find((c) => c.id === targetId);
        if (!target) return;

        const x1 = component.position.x + 60;
        const y1 = component.position.y + 40;
        const x2 = target.position.x + 60;
        const y2 = target.position.y + 40;

        connections.push(
          <line
            key={`${component.id}-${targetId}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#4B5563"
            strokeWidth="2"
            markerEnd="url(#arrowhead)"
          />
        );
      });
    });
    return connections;
  };

  return (
    <div
      ref={canvasRef}
      className="relative w-full h-full bg-gray-950 overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
          >
            <polygon points="0 0, 10 3, 0 6" fill="#4B5563" />
          </marker>
        </defs>
        {drawConnections()}
      </svg>

      {components.map((component) => {
        const isSelected = selectedComponent?.id === component.id;
        const isDragging = dragging === component.id;

        return (
          <div
            key={component.id}
            className={`absolute ${isEditMode ? "cursor-move" : "cursor-pointer"} transition-all ${
              isSelected ? "ring-2 ring-blue-500 ring-offset-2 ring-offset-gray-950" : ""
            } ${isDragging ? "opacity-80" : ""}`}
            style={{
              left: `${component.position.x}px`,
              top: `${component.position.y}px`,
            }}
            onMouseDown={(e) => handleMouseDown(e, component.id)}
            onClick={() => !isEditMode && onComponentClick(component)}
          >
            <div
              className={`${getTypeColor(component.type)} rounded-lg p-4 min-w-[120px] shadow-lg ${
                isSelected ? "scale-105" : "hover:scale-105"
              } transition-transform`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{getTypeIcon(component.type)}</span>
                <div>
                  <div className="text-white font-semibold text-sm">{component.name}</div>
                  <div className="text-white/70 text-xs uppercase">{component.type}</div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

