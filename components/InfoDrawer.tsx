"use client";

import { Component } from "@/types/architecture";

interface InfoDrawerProps {
  component: Component | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function InfoDrawer({ component, isOpen, onClose }: InfoDrawerProps) {
  if (!isOpen || !component) return null;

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

  return (
    <div className="fixed right-0 top-0 h-full w-80 bg-gray-900 border-l border-gray-700 z-50">
      <div className="p-6 border-b border-gray-700 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">Component Details</h2>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
      <div className="p-6 space-y-6 overflow-y-auto h-[calc(100%-80px)]">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-12 h-12 rounded-lg ${getTypeColor(component.type)} flex items-center justify-center text-white font-bold`}>
              {component.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">{component.name}</h3>
              <span className="text-xs text-gray-400 uppercase">{component.type}</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">Description</h4>
          <p className="text-white text-sm">{component.description}</p>
        </div>

        {component.api && (
          <div>
            <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">API Endpoint</h4>
            <div className="bg-gray-800 rounded p-3">
              <code className="text-green-400 text-sm break-all">{component.api}</code>
            </div>
          </div>
        )}

        {component.connections.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">Connections</h4>
            <div className="space-y-2">
              {component.connections.map((connId) => (
                <div key={connId} className="bg-gray-800 rounded p-2 text-sm text-gray-300">
                  {connId}
                </div>
              ))}
            </div>
          </div>
        )}

        {component.metadata && Object.keys(component.metadata).length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">Additional Info</h4>
            <div className="space-y-2">
              {Object.entries(component.metadata).map(([key, value]) => (
                <div key={key} className="bg-gray-800 rounded p-2">
                  <span className="text-xs text-gray-400 uppercase">{key}:</span>
                  <span className="text-white text-sm ml-2">{String(value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

