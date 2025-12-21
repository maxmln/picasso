"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import ArchitectureCanvas from "@/components/ArchitectureCanvas";
import InfoDrawer from "@/components/InfoDrawer";
import { Component, Architecture } from "@/types/architecture";

// Mock data - in production, fetch from API
const mockArchitectures: Architecture[] = [
  {
    id: "1",
    name: "Microservices Architecture",
    description: "A scalable microservices setup with API gateway",
    components: [
      {
        id: "comp1",
        type: "gateway",
        name: "API Gateway",
        description: "Main entry point for all API requests",
        api: "https://api.example.com",
        position: { x: 300, y: 100 },
        connections: ["comp2", "comp3"],
      },
      {
        id: "comp2",
        type: "service",
        name: "User Service",
        description: "Handles user authentication and profile management",
        api: "https://api.example.com/users",
        position: { x: 100, y: 250 },
        connections: ["comp4"],
      },
      {
        id: "comp3",
        type: "service",
        name: "Order Service",
        description: "Manages order processing and fulfillment",
        api: "https://api.example.com/orders",
        position: { x: 500, y: 250 },
        connections: ["comp4", "comp5"],
      },
      {
        id: "comp4",
        type: "database",
        name: "PostgreSQL",
        description: "Primary relational database",
        position: { x: 200, y: 400 },
        connections: [],
      },
      {
        id: "comp5",
        type: "cache",
        name: "Redis Cache",
        description: "In-memory cache for fast data access",
        position: { x: 500, y: 400 },
        connections: [],
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export default function ArchitectureDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [architecture, setArchitecture] = useState<Architecture | null>(null);
  const [selectedComponent, setSelectedComponent] = useState<Component | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    // In production, fetch from API
    const arch = mockArchitectures.find((a) => a.id === params.id);
    if (arch) {
      setArchitecture(arch);
    }
  }, [params.id]);

  const handleComponentClick = (component: Component) => {
    setSelectedComponent(component);
    setIsDrawerOpen(true);
  };

  const handleUpdateComponent = (componentId: string, position: { x: number; y: number }) => {
    if (!architecture) return;

    setArchitecture({
      ...architecture,
      components: architecture.components.map((comp) =>
        comp.id === componentId ? { ...comp, position } : comp
      ),
    });
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedComponent(null);
  };

  if (!architecture) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
        <div>Architecture not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <button
              onClick={() => router.push("/dashboard")}
              className="text-gray-400 hover:text-white mb-2 text-sm"
            >
              ← Back to Architectures
            </button>
            <h1 className="text-2xl font-bold text-white">{architecture.name}</h1>
            <p className="text-gray-400 text-sm mt-1">{architecture.description}</p>
          </div>
          <div className="flex items-center gap-3">
            {isEditMode ? (
              <>
                <button
                  onClick={() => setIsEditMode(false)}
                  className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 flex items-center gap-2"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-4 h-4"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  View Mode
                </button>
                <button
                  onClick={() => {
                    // Save logic here
                    setIsEditMode(false);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-4 h-4"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Save
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditMode(true)}
                className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 flex items-center gap-2"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="w-4 h-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                  />
                </svg>
                Edit
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative" style={{ height: "calc(100vh - 120px)" }}>
        <InfoDrawer
          component={selectedComponent}
          isOpen={isDrawerOpen}
          onClose={handleCloseDrawer}
        />
        <div
          className="absolute left-0 top-0"
          style={{
            width: isDrawerOpen ? "calc(100% - 320px)" : "100%",
            height: "100%",
            transition: "width 0.3s ease-in-out",
          }}
        >
          <ArchitectureCanvas
            components={architecture.components}
            selectedComponent={selectedComponent}
            onComponentClick={handleComponentClick}
            isEditMode={isEditMode}
            onUpdateComponent={handleUpdateComponent}
          />
        </div>
      </div>
    </div>
  );
}

