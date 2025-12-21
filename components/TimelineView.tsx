"use client";

import { useState, useCallback } from "react";
import TimelineCanvas from "./TimelineCanvas";
import TimelineControls from "./TimelineControls";
import TimelineDetails from "./TimelineDetails";
import { Phase, TimeRange } from "@/types/timeline";

// Mock data - in production, fetch from API
// Helper to create dates relative to today
const getDate = (daysFromToday: number) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  date.setHours(0, 0, 0, 0);
  return date;
};

const mockPhases: Phase[] = [
  {
    id: "phase1",
    name: "Planning & Design",
    description: "Initial planning and system design phase",
    startDate: getDate(-30), // 30 days ago
    endDate: getDate(15), // 15 days from now
    status: "completed",
    color: "#3b82f6",
      tasks: [
      {
        id: "task1",
        name: "Requirements Gathering",
        description: "Collect and document all requirements",
        startDate: getDate(-30),
        endDate: getDate(-15),
        status: "completed",
        assignee: "John Doe",
      },
      {
        id: "task2",
        name: "System Architecture Design",
        description: "Design the overall system architecture",
        startDate: getDate(-14),
        endDate: getDate(0),
        status: "completed",
        assignee: "Jane Smith",
      },
      {
        id: "task3",
        name: "UI/UX Design",
        description: "Create wireframes and design mockups",
        startDate: getDate(1),
        endDate: getDate(15),
        status: "completed",
        assignee: "Bob Johnson",
      },
    ],
  },
  {
    id: "phase2",
    name: "Development",
    description: "Core development phase",
    startDate: getDate(16),
    endDate: getDate(120),
    status: "in-progress",
    color: "#10b981",
      tasks: [
      {
        id: "task4",
        name: "Backend API Development",
        description: "Build RESTful APIs and database",
        startDate: getDate(16),
        endDate: getDate(60),
        status: "completed",
        assignee: "John Doe",
      },
      {
        id: "task5",
        name: "Frontend Development",
        description: "Build user interface components",
        startDate: getDate(30),
        endDate: getDate(90),
        status: "in-progress",
        assignee: "Jane Smith",
      },
      {
        id: "task6",
        name: "Integration Testing",
        description: "Test integration between frontend and backend",
        startDate: getDate(91),
        endDate: getDate(105),
        status: "planned",
        assignee: "Bob Johnson",
      },
      {
        id: "task7",
        name: "Performance Optimization",
        description: "Optimize application performance",
        startDate: getDate(106),
        endDate: getDate(120),
        status: "planned",
        assignee: "Alice Williams",
      },
    ],
  },
  {
    id: "phase3",
    name: "Testing & QA",
    description: "Comprehensive testing and quality assurance",
    startDate: getDate(121),
    endDate: getDate(180),
    status: "planned",
    color: "#f59e0b",
      tasks: [
      {
        id: "task8",
        name: "Unit Testing",
        description: "Write and execute unit tests",
        startDate: getDate(121),
        endDate: getDate(150),
        status: "planned",
        assignee: "Bob Johnson",
      },
      {
        id: "task9",
        name: "Integration Testing",
        description: "Test system integration",
        startDate: getDate(151),
        endDate: getDate(165),
        status: "planned",
        assignee: "Alice Williams",
      },
      {
        id: "task10",
        name: "User Acceptance Testing",
        description: "Conduct UAT with stakeholders",
        startDate: getDate(166),
        endDate: getDate(180),
        status: "planned",
        assignee: "John Doe",
      },
    ],
  },
  {
    id: "phase4",
    name: "Deployment & Launch",
    description: "Deploy to production and launch",
    startDate: getDate(181),
    endDate: getDate(240),
    status: "planned",
    color: "#8b5cf6",
      tasks: [
      {
        id: "task11",
        name: "Production Setup",
        description: "Set up production infrastructure",
        startDate: getDate(181),
        endDate: getDate(210),
        status: "planned",
        assignee: "Jane Smith",
      },
      {
        id: "task12",
        name: "Deployment",
        description: "Deploy application to production",
        startDate: getDate(211),
        endDate: getDate(225),
        status: "planned",
        assignee: "John Doe",
      },
      {
        id: "task13",
        name: "Monitoring Setup",
        description: "Set up monitoring and alerting",
        startDate: getDate(226),
        endDate: getDate(240),
        status: "planned",
        assignee: "Bob Johnson",
      },
    ],
  },
];

export default function TimelineView() {
  // Calculate initial pan offset to show next 12 months from today
  // Today should be at the left edge (or slightly to the left)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Calculate initial zoom to show ~12 months nicely
  const initialZoom = 5;
  const pixelsPerDay = Math.max(2, initialZoom * 0.1);
  
  // Initial pan offset: start at today (0 offset means today is at x=0)
  const [zoomLevel, setZoomLevel] = useState(initialZoom);
  const [panOffset, setPanOffset] = useState(0);
  const [selectedRange, setSelectedRange] = useState<TimeRange | null>(null);
  const [visibleRange, setVisibleRange] = useState<{ start: Date; end: Date } | null>(null);

  const handleZoomIn = useCallback(() => {
    setZoomLevel((prev) => Math.min(100, prev + 1));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoomLevel((prev) => Math.max(1, prev - 1));
  }, []);

  const handleZoomReset = useCallback(() => {
    setZoomLevel(5);
  }, []);

  const handlePanLeft = useCallback(() => {
    setPanOffset((prev) => prev - 100);
  }, []);

  const handlePanRight = useCallback(() => {
    setPanOffset((prev) => prev + 100);
  }, []);

  const handlePanReset = useCallback(() => {
    setPanOffset(0);
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectedRange(null);
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Project Timeline</h1>
            <p className="text-gray-400 text-sm mt-1">
              Interactive timeline for project phases and task communication
            </p>
          </div>
        </div>
      </header>

      {/* Controls */}
      <TimelineControls
        zoomLevel={zoomLevel}
        visibleRange={visibleRange}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onZoomReset={handleZoomReset}
        onPanLeft={handlePanLeft}
        onPanRight={handlePanRight}
        onPanReset={handlePanReset}
        selectedRange={selectedRange}
        onClearSelection={handleClearSelection}
      />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Timeline Canvas */}
        <div className="flex-1 relative">
          <TimelineCanvas
            phases={mockPhases}
            selectedRange={selectedRange}
            onRangeSelect={setSelectedRange}
            zoomLevel={zoomLevel}
            onZoomChange={setZoomLevel}
            panOffset={panOffset}
            onPanChange={setPanOffset}
            onVisibleRangeChange={setVisibleRange}
          />
        </div>

        {/* Details Panel */}
        <TimelineDetails phases={mockPhases} selectedRange={selectedRange} />
      </div>
    </div>
  );
}

