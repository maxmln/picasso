"use client";

import { useState, useCallback } from "react";
import TimelineCanvas from "./TimelineCanvas";
import TimelineControls from "./TimelineControls";
import TimelineDetails from "./TimelineDetails";
import TimelineSidebar from "./TimelineSidebar";
import { Phase, Task, TimeRange } from "@/types/timeline";
import { useEffect } from "react";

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
    id: "campaign1",
    name: "Summer Product Launch",
    description: "Q3 product launch campaign targeting new customers",
    startDate: getDate(-30), // 30 days ago
    endDate: getDate(30), // 30 days from now
    status: "in-progress",
    color: "#3b82f6",
    tasks: [
      {
        id: "activity1",
        name: "Campaign Strategy & Planning",
        description: "Define target audience and campaign objectives",
        startDate: getDate(-30),
        endDate: getDate(-20),
        status: "completed",
        assignee: "Sarah Chen",
      },
      {
        id: "activity2",
        name: "Content Creation",
        description: "Create blog posts, social media content, and landing pages",
        startDate: getDate(-19),
        endDate: getDate(-5),
        status: "completed",
        assignee: "Mike Rodriguez",
      },
      {
        id: "activity3",
        name: "Social Media Campaign",
        description: "Launch social media posts across all platforms",
        startDate: getDate(-4),
        endDate: getDate(20),
        status: "in-progress",
        assignee: "Emma Thompson",
      },
      {
        id: "activity4",
        name: "Email Marketing",
        description: "Send email sequences to subscriber list",
        startDate: getDate(10),
        endDate: getDate(30),
        status: "planned",
        assignee: "David Kim",
      },
    ],
  },
  {
    id: "campaign2",
    name: "Holiday Promotion",
    description: "End-of-year holiday sales campaign",
    startDate: getDate(31),
    endDate: getDate(90),
    status: "planned",
    color: "#10b981",
    tasks: [
      {
        id: "activity5",
        name: "Promotional Content Design",
        description: "Design holiday-themed banners and graphics",
        startDate: getDate(31),
        endDate: getDate(50),
        status: "planned",
        assignee: "Lisa Park",
      },
      {
        id: "activity6",
        name: "Paid Advertising",
        description: "Launch Google Ads and Facebook Ads campaigns",
        startDate: getDate(45),
        endDate: getDate(75),
        status: "planned",
        assignee: "James Wilson",
      },
      {
        id: "activity7",
        name: "Influencer Partnerships",
        description: "Collaborate with influencers for product promotion",
        startDate: getDate(50),
        endDate: getDate(85),
        status: "planned",
        assignee: "Olivia Martinez",
      },
      {
        id: "activity8",
        name: "Analytics & Reporting",
        description: "Monitor campaign performance and generate reports",
        startDate: getDate(60),
        endDate: getDate(90),
        status: "planned",
        assignee: "Ryan Taylor",
      },
    ],
  },
  {
    id: "campaign3",
    name: "Brand Awareness Campaign",
    description: "Increase brand visibility and market presence",
    startDate: getDate(91),
    endDate: getDate(150),
    status: "planned",
    color: "#f59e0b",
    tasks: [
      {
        id: "activity9",
        name: "PR & Media Outreach",
        description: "Pitch stories to media outlets and publications",
        startDate: getDate(91),
        endDate: getDate(120),
        status: "planned",
        assignee: "Sophie Anderson",
      },
      {
        id: "activity10",
        name: "Podcast Appearances",
        description: "Schedule and prepare for podcast interviews",
        startDate: getDate(100),
        endDate: getDate(130),
        status: "planned",
        assignee: "Alex Johnson",
      },
      {
        id: "activity11",
        name: "Webinar Series",
        description: "Host educational webinars on industry topics",
        startDate: getDate(110),
        endDate: getDate(150),
        status: "planned",
        assignee: "Maria Garcia",
      },
    ],
  },
  {
    id: "campaign4",
    name: "Customer Retention Program",
    description: "Engage existing customers with loyalty programs",
    startDate: getDate(151),
    endDate: getDate(180),
    status: "planned",
    color: "#8b5cf6",
    tasks: [
      {
        id: "activity12",
        name: "Loyalty Program Design",
        description: "Design rewards and benefits structure",
        startDate: getDate(151),
        endDate: getDate(165),
        status: "planned",
        assignee: "Chris Lee",
      },
      {
        id: "activity13",
        name: "Customer Surveys",
        description: "Collect feedback and measure satisfaction",
        startDate: getDate(160),
        endDate: getDate(175),
        status: "planned",
        assignee: "Jennifer Brown",
      },
      {
        id: "activity14",
        name: "Retention Email Campaign",
        description: "Send personalized retention emails to customers",
        startDate: getDate(170),
        endDate: getDate(180),
        status: "planned",
        assignee: "Tom Davis",
      },
    ],
  },
];

export default function TimelineView() {
  // Calculate initial pan offset to show next 12 months from today
  // Today should be at the left edge (or slightly to the left)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Calculate initial zoom to show ~3 months (90 days)
  // This fits within the 1 week to 1 year constraint
  const canvasWidth = 1200; // approximate, will be adjusted
  const initialZoom = canvasWidth / (90 * 0.1); // Show 90 days initially
  
  // Initial pan offset: start at today (0 offset means today is at x=0)
  const [phases, setPhases] = useState<Phase[]>(mockPhases);
  const [zoomLevel, setZoomLevel] = useState(initialZoom);
  const [panOffset, setPanOffset] = useState(0);
  const [selectedRange, setSelectedRange] = useState<TimeRange | null>(null);
  const [visibleRange, setVisibleRange] = useState<{ start: Date; end: Date } | null>(null);
  const [selectedItem, setSelectedItem] = useState<{ type: "phase" | "task"; data: Phase | Task } | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);


  const handleZoomOut = useCallback(() => {
    // Zoom out: show more time (1 year max)
    const canvasWidth = 1200; // approximate
    const minZoom = (canvasWidth / (365 * 0.1)); // 1 year = most zoomed out
    setZoomLevel((prev) => Math.max(minZoom, prev - 1));
  }, []);

  const handleZoomIn = useCallback(() => {
    // Zoom in: show less time (1 week min)
    const canvasWidth = 1200; // approximate
    const maxZoom = (canvasWidth / (7 * 0.1)); // 1 week = most zoomed in
    setZoomLevel((prev) => Math.min(maxZoom, prev + 1));
  }, []);

  const handleZoomReset = useCallback(() => {
    // Reset to show ~3 months
    const canvasWidth = 1200;
    const threeMonthsZoom = (canvasWidth / (90 * 0.1));
    setZoomLevel(threeMonthsZoom);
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
    setSelectedItem(null);
  }, []);

  // Clear selection with Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedItem(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Prevent body scrolling
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col overflow-hidden h-screen">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Marketing Campaign Timeline</h1>
            <p className="text-gray-400 text-sm mt-1">
              Interactive timeline for marketing campaigns and activities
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
        {/* Left Sidebar */}
        <TimelineSidebar
          phases={phases}
          onPhasesChange={setPhases}
          onItemClick={setSelectedItem}
          collapsed={isSidebarCollapsed}
          onToggle={() => setIsSidebarCollapsed((prev) => !prev)}
        />

        {/* Timeline Canvas */}
        <div className="flex-1 relative">
          <TimelineCanvas
            phases={phases}
            selectedRange={selectedRange}
            onRangeSelect={setSelectedRange}
            zoomLevel={zoomLevel}
            onZoomChange={setZoomLevel}
            panOffset={panOffset}
            onPanChange={setPanOffset}
            onVisibleRangeChange={setVisibleRange}
            onItemClick={setSelectedItem}
            selectedItem={selectedItem}
            onCanvasClick={() => setSelectedItem(null)}
          />
        </div>

        {/* Details Panel */}
        {selectedItem && (
          <TimelineDetails 
            phases={phases} 
            selectedRange={selectedRange}
            selectedItem={selectedItem}
            onCloseItem={() => setSelectedItem(null)}
          />
        )}
      </div>
    </div>
  );
}

