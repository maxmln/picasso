"use client";

import { useRef, useState, useCallback, useEffect, useMemo } from "react";
import { Phase, Task, TimeRange } from "@/types/timeline";

interface TimelineCanvasProps {
  phases: Phase[];
  selectedRange: TimeRange | null;
  onRangeSelect: (range: TimeRange | null) => void;
  zoomLevel: number;
  onZoomChange: (zoom: number) => void;
  panOffset: number;
  onPanChange: (offset: number) => void;
  onVisibleRangeChange?: (range: { start: Date; end: Date } | null) => void;
  onItemClick?: (item: { type: "phase" | "task"; data: Phase | Task }) => void;
}

export default function TimelineCanvas({
  phases,
  selectedRange,
  onRangeSelect,
  zoomLevel,
  onZoomChange,
  panOffset,
  onPanChange,
  onVisibleRangeChange,
  onItemClick,
}: TimelineCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionStart, setSelectionStart] = useState<number | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<number | null>(null);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [touchPoints, setTouchPoints] = useState<Touch[]>([]);
  const [touchStartOffset, setTouchStartOffset] = useState<number>(0);
  const [initialPinchDistance, setInitialPinchDistance] = useState<number | null>(null);
  const [initialZoom, setInitialZoom] = useState<number>(5);
  const [isPinching, setIsPinching] = useState(false);

  // Calculate timeline bounds - always use today as reference
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Timeline starts from today
  const timelineStart = today;
  // Timeline extends 12 months from today by default
  const timelineEnd = new Date(today);
  timelineEnd.setMonth(timelineEnd.getMonth() + 12);

  const timelineDuration = timelineEnd.getTime() - timelineStart.getTime();
  const pixelsPerDay = Math.max(2, zoomLevel * 0.1);
  const timelineWidth = timelineDuration / (24 * 60 * 60 * 1000) * pixelsPerDay;

  // Convert date to pixel position
  const dateToPixel = useCallback(
    (date: Date) => {
      const daysFromStart = (date.getTime() - timelineStart.getTime()) / (24 * 60 * 60 * 1000);
      return daysFromStart * pixelsPerDay + panOffset;
    },
    [timelineStart, pixelsPerDay, panOffset]
  );

  // Convert pixel position to date
  const pixelToDate = useCallback(
    (pixel: number) => {
      const adjustedPixel = pixel - panOffset;
      const daysFromStart = adjustedPixel / pixelsPerDay;
      return new Date(timelineStart.getTime() + daysFromStart * 24 * 60 * 60 * 1000);
    },
    [timelineStart, pixelsPerDay, panOffset]
  );

  // Handle mouse down for panning or selection
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only left mouse button
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if clicking on timeline area (not on items or header)
    if (y > 20 && y < rect.height - 50) {
      if (e.shiftKey || e.ctrlKey || e.metaKey) {
        // Start range selection
        setIsSelecting(true);
        setSelectionStart(x);
        setSelectionEnd(x);
      } else {
        // Start panning
        setIsDragging(true);
        setDragStart({ x: e.clientX - panOffset, y: e.clientY });
      }
    }
  };

  // Handle mouse move - immediate updates for snappy interaction
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;

    if (isDragging) {
      // Direct update for immediate response
      const newOffset = e.clientX - dragStart.x;
      onPanChange(newOffset);
    } else if (isSelecting && selectionStart !== null) {
      setSelectionEnd(x);
    }
  }, [isDragging, isSelecting, selectionStart, dragStart, onPanChange]);

  // Handle mouse up
  const handleMouseUp = () => {
    if (isSelecting && selectionStart !== null && selectionEnd !== null) {
      const start = Math.min(selectionStart, selectionEnd);
      const end = Math.max(selectionStart, selectionEnd);
      const startDate = pixelToDate(start);
      const endDate = pixelToDate(end);
      onRangeSelect({ start: startDate, end: endDate });
    }
    setIsDragging(false);
    setIsSelecting(false);
    setSelectionStart(null);
    setSelectionEnd(null);
  };

  // Handle wheel for zooming - immediate updates with smooth scaling
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const canvasWidth = canvasRef.current?.clientWidth || 1200;
    // Calculate zoom limits: 
    // minZoom (most zoomed out) = show 1 year (365 days)
    // maxZoom (most zoomed in) = show 1 week (7 days)
    const minZoom = (canvasWidth / (365 * 0.1)); // 1 year = 365 days (most zoomed out)
    const maxZoom = (canvasWidth / (7 * 0.1)); // 1 week = 7 days (most zoomed in)
    
    // More sensitive zoom delta for faster scrolling
    const delta = e.deltaY > 0 ? -1.0 : 1.0;
    const newZoom = Math.max(minZoom, Math.min(maxZoom, zoomLevel + delta));
    onZoomChange(newZoom);
  }, [zoomLevel, onZoomChange]);

  // Calculate distance between two touch points
  const getTouchDistance = (touch1: Touch, touch2: Touch) => {
    const dx = touch2.clientX - touch1.clientX;
    const dy = touch2.clientY - touch1.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  // Handle touch start for two-finger panning and pinch zoom
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touches = Array.from(e.touches);
    
    if (touches.length === 2) {
      // Two fingers - prepare for panning or pinching
      e.preventDefault();
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      // Calculate initial distance for pinch detection
      const distance = getTouchDistance(touches[0], touches[1]);
      setInitialPinchDistance(distance);
      setInitialZoom(zoomLevel);
      
      // Calculate average X position of two touches for panning
      const avgX = (touches[0].clientX + touches[1].clientX) / 2;
      setTouchStartOffset(avgX - panOffset);
      
      setTouchPoints(touches);
      setIsDragging(true);
      setIsPinching(false); // Will be determined on move
    } else if (touches.length === 1) {
      // Single touch - could be selection or single finger pan
      const touch = touches[0];
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;

      // Check if touching timeline area (not on items or header)
      if (y > 20 && y < rect.height - 50) {
        // For single touch, we could allow selection or panning
        // For now, treat single touch as potential selection
        setTouchPoints(touches);
      }
    }
  }, [panOffset, zoomLevel]);

  // Handle touch move for two-finger panning and pinch zoom
  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    const touches = Array.from(e.touches);
    
    if (touches.length === 2 && isDragging && initialPinchDistance !== null) {
      e.preventDefault();
      
      // Calculate current distance between touches
      const currentDistance = getTouchDistance(touches[0], touches[1]);
      const distanceChange = Math.abs(currentDistance - initialPinchDistance);
      const distanceRatio = currentDistance / initialPinchDistance;
      
      // Determine if this is a pinch (distance changed significantly) or pan
      // If distance changed by more than 10px, treat it as a pinch
      const isPinchGesture = distanceChange > 10;
      
      if (isPinchGesture) {
        // Pinch to zoom - immediate update
        setIsPinching(true);
        
        // Calculate zoom limits:
        // minZoom (most zoomed out) = show 1 year (365 days)
        // maxZoom (most zoomed in) = show 1 week (7 days)
        const canvasWidth = canvasRef.current?.clientWidth || 1200;
        const minZoom = (canvasWidth / (365 * 0.1)); // 1 year = most zoomed out
        const maxZoom = (canvasWidth / (7 * 0.1)); // 1 week = most zoomed in
        
        // Calculate new zoom based on distance ratio
        const newZoom = initialZoom * distanceRatio;
        const clampedZoom = Math.max(minZoom, Math.min(maxZoom, newZoom));
        onZoomChange(clampedZoom);
      } else {
        // Pan the timeline - immediate update
        setIsPinching(false);
        
        // Calculate average X position of two touches
        const avgX = (touches[0].clientX + touches[1].clientX) / 2;
        const newOffset = avgX - touchStartOffset;
        onPanChange(newOffset);
      }
      
      setTouchPoints(touches);
    } else if (touches.length === 1 && touchPoints.length === 1) {
      // Single touch move - could be selection
      const touch = touches[0];
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;

      if (y > 20 && y < rect.height - 50) {
        // Could implement single-finger selection here if needed
        setTouchPoints(touches);
      }
    }
  }, [isDragging, touchStartOffset, touchPoints, initialPinchDistance, initialZoom, onPanChange, onZoomChange]);

  // Handle touch end
  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    const touches = Array.from(e.touches);
    
    if (touches.length === 0) {
      // All touches ended
      setIsDragging(false);
      setTouchPoints([]);
      setTouchStartOffset(0);
      setInitialPinchDistance(null);
      setIsPinching(false);
    } else if (touches.length === 1) {
      // One finger lifted, one remaining
      setTouchPoints(touches);
      setIsDragging(false);
      setInitialPinchDistance(null);
      setIsPinching(false);
    } else {
      // Still two fingers - update initial values for continued gesture
      const distance = getTouchDistance(touches[0], touches[1]);
      setInitialPinchDistance(distance);
      setInitialZoom(zoomLevel);
      const avgX = (touches[0].clientX + touches[1].clientX) / 2;
      setTouchStartOffset(avgX - panOffset);
      setTouchPoints(touches);
    }
  }, [zoomLevel, panOffset]);

  // Precompute vertical layout to avoid overlaps (simple fixed bands)
  const verticalLayout = useMemo(() => {
    const phaseHeight = 120;
    const taskHeight = 100;
    const gutter = 40;
    const layout: Record<string, { phaseTop: number }> = {};
    let cursor = 0;

    phases.forEach((phase) => {
      layout[phase.id] = { phaseTop: cursor };
      cursor += phaseHeight + phase.tasks.length * taskHeight + gutter;
    });

    return { layout, phaseHeight, taskHeight, totalHeight: cursor };
  }, [phases]);

  // Get visible items based on zoom level - memoized for performance
  const visibleItems = useMemo(() => {
    if (zoomLevel < 5) {
      // Show only phases
      return phases.map((phase) => ({
        type: "phase" as const,
        data: phase,
        x: dateToPixel(phase.startDate),
        width: dateToPixel(phase.endDate) - dateToPixel(phase.startDate),
      }));
    } else {
      // Show tasks
      const items: Array<{
        type: "phase" | "task";
        data: Phase | Task;
        x: number;
        width: number;
        phaseId?: string;
      }> = [];

      phases.forEach((phase) => {
        // Add phase as background
        items.push({
          type: "phase",
          data: phase,
          x: dateToPixel(phase.startDate),
          width: dateToPixel(phase.endDate) - dateToPixel(phase.startDate),
        });

        // Add tasks
        phase.tasks.forEach((task) => {
          items.push({
            type: "task",
            data: task,
            x: dateToPixel(task.startDate),
            width: dateToPixel(task.endDate) - dateToPixel(task.startDate),
            phaseId: phase.id,
          });
        });
      });

      return items;
    }
  }, [phases, zoomLevel, dateToPixel]);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      planned: "bg-gray-600",
      "in-progress": "bg-blue-500",
      completed: "bg-green-500",
      blocked: "bg-red-500",
    };
    return colors[status] || "bg-gray-600";
  };

  // Format visible period
  const formatVisiblePeriod = (range: { start: Date; end: Date } | null) => {
    if (!range) return "";
    return `${range.start.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })} - ${range.end.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })}`;
  };

  // Get visible date range - calculated directly for immediate updates
  const visibleRange = (() => {
    if (!canvasRef.current) return null;
    const width = canvasRef.current.clientWidth;
    const startDate = pixelToDate(0);
    const endDate = pixelToDate(width);
    return { start: startDate, end: endDate };
  })();

  // Notify parent of visible range changes - immediate updates
  useEffect(() => {
    if (onVisibleRangeChange && visibleRange) {
      onVisibleRangeChange(visibleRange);
    }
  }, [visibleRange, onVisibleRangeChange]);

  // Cleanup animation frame on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Generate time markers with smart spacing and logical boundaries
  // Only generate markers for visible viewport to prevent crashes
  // Memoized for performance
  const timeMarkers = useMemo(() => {
    const markers: Array<{ x: number; isMajor: boolean; date: Date }> = [];
    const canvasWidth = canvasRef.current?.clientWidth || 0;
    
    if (!canvasWidth) return markers;
    
    // Calculate visible date range first
    const visibleStartDate = pixelToDate(-200); // Buffer before viewport
    const visibleEndDate = pixelToDate(canvasWidth + 200); // Buffer after viewport
    
    // Minimum spacing between markers in pixels (to avoid clutter)
    const minMarkerSpacing = 40;
    
    // Determine marker strategy based on zoom level
    let showMonths = false;
    let showWeeks = false;
    let showDays = false;
    let showHours = false;
    
    if (zoomLevel < 2) {
      // Very zoomed out - show only month boundaries
      showMonths = true;
    } else if (zoomLevel < 5) {
      // Medium zoom - show months (major) and weeks (minor)
      showMonths = true;
      showWeeks = true;
    } else if (zoomLevel < 10) {
      // Zoomed in - show weeks (major) and days (minor)
      showWeeks = true;
      showDays = true;
    } else if (zoomLevel < 20) {
      // Very zoomed in - show days (major) and some hours
      showDays = true;
      showHours = true;
    } else {
      // Extremely zoomed in - show days and hours
      showDays = true;
      showHours = true;
    }

    // Helper to add marker if it's spaced properly
    const addMarker = (date: Date, isMajor: boolean) => {
      const x = dateToPixel(date);
      
      // Check if marker is in viewport and properly spaced
      if (x >= -200 && x <= canvasWidth + 200) {
        // Check minimum spacing from last marker
        if (markers.length === 0 || Math.abs(x - markers[markers.length - 1].x) >= minMarkerSpacing) {
          markers.push({ x, isMajor, date: new Date(date) });
          return true;
        }
      }
      return false;
    };

    // Start from beginning of visible range
    const start = new Date(visibleStartDate);
    start.setHours(0, 0, 0, 0);
    start.setMinutes(0, 0, 0);
    
    // Generate month boundaries (major markers)
    if (showMonths) {
      const monthStart = new Date(start);
      monthStart.setDate(1); // First day of month
      
      for (let d = new Date(monthStart); d <= visibleEndDate; ) {
        addMarker(d, true);
        // Move to next month
        d.setMonth(d.getMonth() + 1);
      }
    }
    
    // Generate week boundaries (major if no months, minor if months shown)
    if (showWeeks) {
      const weekStart = new Date(start);
      // Get to Monday of the week (day 1, where Sunday is 0)
      const dayOfWeek = weekStart.getDay();
      const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Monday is day 1
      weekStart.setDate(weekStart.getDate() + daysToMonday);
      weekStart.setHours(0, 0, 0, 0);
      
      for (let d = new Date(weekStart); d <= visibleEndDate; ) {
        const x = dateToPixel(d);
        // Only add if not too close to existing marker
        const tooClose = markers.some(m => Math.abs(m.x - x) < minMarkerSpacing);
        if (!tooClose) {
          addMarker(d, !showMonths); // Major if no months, minor if months shown
        }
        d.setDate(d.getDate() + 7); // Next week
      }
    }
    
    // Generate day boundaries
    if (showDays) {
      const dayStart = new Date(start);
      dayStart.setHours(0, 0, 0, 0);
      
      for (let d = new Date(dayStart); d <= visibleEndDate; ) {
        const x = dateToPixel(d);
        // Only add if not too close to existing marker
        const tooClose = markers.some(m => Math.abs(m.x - x) < minMarkerSpacing);
        if (!tooClose) {
          addMarker(d, !showWeeks && !showMonths); // Major only if no weeks/months
        }
        d.setDate(d.getDate() + 1); // Next day
      }
    }
    
    // Generate hour boundaries (only when very zoomed in)
    if (showHours && zoomLevel > 15) {
      const hourStart = new Date(start);
      hourStart.setMinutes(0, 0, 0);
      
      for (let d = new Date(hourStart); d <= visibleEndDate; ) {
        const x = dateToPixel(d);
        // Only add if not too close to existing marker
        const tooClose = markers.some(m => Math.abs(m.x - x) < minMarkerSpacing);
        if (!tooClose) {
          addMarker(d, false); // Always minor
        }
        d.setHours(d.getHours() + 1); // Next hour
      }
    }
    
    // Sort markers by x position
    markers.sort((a, b) => a.x - b.x);
    
    return markers;
  }, [zoomLevel, dateToPixel, pixelToDate]);

  return (
    <div
      ref={canvasRef}
      className="relative w-full h-full overflow-hidden bg-gray-950 cursor-grab active:cursor-grabbing touch-none"
      style={{
        willChange: isDragging || isPinching ? "transform" : "auto",
        transform: "translateZ(0)", // Force GPU acceleration
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Today indicator line - spans full canvas height */}
      {(() => {
        // Since timelineStart = today, dateToPixel(today) should be panOffset
        const todayPosition = dateToPixel(today);
        return (
          <div
            className="absolute top-0 bottom-0 pointer-events-none"
            style={{
              left: `${todayPosition}px`,
              width: '3px',
              backgroundColor: '#3b82f6',
              zIndex: 9999,
              boxShadow: '0 0 10px rgba(59, 130, 246, 1), 0 0 5px rgba(59, 130, 246, 0.8)',
            }}
          />
        );
      })()}

      {/* Visible period display - centered above ruler */}
      {visibleRange && (
        <div
          className="absolute top-0 left-0 right-0 h-6 bg-gray-900/95 border-b border-gray-700 z-10 flex items-center justify-center pointer-events-none"
        >
          <div className="text-xs font-semibold text-gray-300">
            {visibleRange.start.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}{" "}
            -{" "}
            {visibleRange.end.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        </div>
      )}

      {/* Time markers with date labels */}
      <div
        className={`absolute left-0 right-0 bg-gray-900/95 border-b border-gray-700 z-10 ${
          visibleRange ? "top-6 h-8" : "top-0 h-8"
        }`}
        style={{
          contain: "layout style paint",
          willChange: isDragging || isPinching ? "contents" : "auto",
        }}
      >
        {/* Timeline ruler line */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-500" />
        
        {(() => {
          // Format date based on zoom level - adapt granularity
          const formatDate = (date: Date, isMajor: boolean) => {
            if (zoomLevel < 0.5) {
              // Extremely zoomed out - show year only
              return date.toLocaleDateString("en-US", { year: "numeric" });
            } else if (zoomLevel < 1) {
              // Very zoomed out - show quarter and year (Q1 2024)
              const quarter = Math.floor(date.getMonth() / 3) + 1;
              const year = date.getFullYear();
              return `Q${quarter} ${year}`;
            } else if (zoomLevel < 2) {
              // Zoomed out - show month and year
              return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
            } else if (zoomLevel < 3) {
              // Medium zoom out - show month only
              return date.toLocaleDateString("en-US", { month: "short" });
            } else if (zoomLevel < 5) {
              // Medium zoom - show week (e.g., "Week of Jan 8")
              const weekStart = new Date(date);
              const dayOfWeek = weekStart.getDay();
              const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
              weekStart.setDate(weekStart.getDate() + daysToMonday);
              return `Week of ${weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
            } else {
              // Zoomed in - show month and day
              return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
            }
          };

          // Filter markers to show labels with better spacing for context
          // Minimum spacing between labels (reduced for more dates)
          const minLabelSpacing = 60;
          
          // Get only major markers for labels
          const majorMarkers = timeMarkers.filter(m => m.isMajor);
          
          // Filter to only show labels that have enough space
          const markersWithLabels: typeof majorMarkers = [];
          for (let i = 0; i < majorMarkers.length; i++) {
            const marker = majorMarkers[i];
            // Always include first marker
            if (markersWithLabels.length === 0) {
              markersWithLabels.push(marker);
            } else {
              // Check if there's enough space from the last label
              const lastLabelX = markersWithLabels[markersWithLabels.length - 1].x;
              if (Math.abs(marker.x - lastLabelX) >= minLabelSpacing) {
                markersWithLabels.push(marker);
              }
            }
          }

          // Safety check: limit rendering to prevent crashes
          const markersToRender = timeMarkers.length > 1000 
            ? timeMarkers.filter((m) => m.isMajor).slice(0, 500)
            : timeMarkers;

          return markersToRender.map((marker, idx) => {
            const shouldShowLabel = markersWithLabels.some(m => m.x === marker.x && m.date.getTime() === marker.date.getTime());
            
            return (
              <div
                key={idx}
                className="absolute top-0 h-full flex flex-col items-center pointer-events-none"
                style={{
                  transform: `translate3d(${marker.x}px, 0, 0)`,
                  willChange: 'transform',
                }}
              >
                {/* Marker line */}
                <div
                  className={`absolute bottom-0 ${
                    marker.isMajor
                      ? "w-0.5 h-6 bg-gray-300"
                      : "w-px h-2 bg-gray-600"
                  }`}
                  style={{
                    opacity: marker.isMajor ? 1 : 0.6,
                  }}
                />
                {/* Date label - only show on selected major markers with proper spacing */}
                {shouldShowLabel && (
                  <div 
                    className="absolute bottom-0 text-xs text-gray-300 font-medium whitespace-nowrap"
                    style={{
                      transform: 'translateX(-50%) translateY(100%)',
                      paddingTop: '2px',
                    }}
                  >
                    {formatDate(marker.date, marker.isMajor)}
                  </div>
                )}
              </div>
            );
          });
        })()}
        
        {/* Today indicator on ruler */}
        {(() => {
          const todayPixel = dateToPixel(today);
          return (
            <div
              className="absolute top-0 h-full flex flex-col items-center pointer-events-none"
              style={{
                transform: `translate3d(${todayPixel}px, 0, 0)`,
                zIndex: 30,
              }}
            >
              <div className="absolute bottom-0 w-1 h-6 bg-blue-500" style={{ boxShadow: '0 0 4px rgba(59, 130, 246, 0.8)' }} />
              <div 
                className="absolute bottom-0 text-xs text-blue-400 font-semibold whitespace-nowrap"
                style={{
                  transform: 'translateX(-50%) translateY(100%)',
                  paddingTop: '2px',
                }}
              >
                Today
              </div>
            </div>
          );
        })()}
      </div>

      {/* Timeline items area */}
      <div
        className={`absolute left-0 right-0 bottom-0 ${
          visibleRange ? "top-14" : "top-8"
        }`}
        style={{
          transform: "translateZ(0)", // Force GPU layer
          willChange: isDragging || isPinching ? "contents" : "auto",
        }}
      >
        {/* Selection overlay */}
        {isSelecting && selectionStart !== null && selectionEnd !== null && (
          <div
            className="absolute top-0 bottom-0 bg-purple-500/20 border-l-2 border-r-2 border-purple-500"
            style={{
              transform: `translate3d(${Math.min(selectionStart, selectionEnd)}px, 0, 0)`,
              width: `${Math.abs(selectionEnd - selectionStart)}px`,
              willChange: 'transform',
            }}
          />
        )}

        {/* Selected range overlay */}
        {selectedRange && !isSelecting && (
          <div
            className="absolute top-0 bottom-0 bg-purple-500/20 border-l-2 border-r-2 border-purple-500"
            style={{
              transform: `translate3d(${dateToPixel(selectedRange.start)}px, 0, 0)`,
              width: `${dateToPixel(selectedRange.end) - dateToPixel(selectedRange.start)}px`,
            }}
          />
        )}

        {/* Timeline items */}
        <div
          className="relative"
          style={{
            height: "100%",
            minHeight: `${verticalLayout.totalHeight + 80}px`,
            paddingTop: "20px",
            contain: "layout style paint",
            willChange: isDragging || isPinching ? "contents" : "auto",
          }}
        >
          {visibleItems.map((item, idx) => {
            const isPhase = item.type === "phase";
            const isTask = item.type === "task";
            const itemId = isPhase
              ? `phase-${(item.data as Phase).id}`
              : `task-${(item.data as Task).id}`;
            const isHovered = hoveredItem === itemId;

            // Calculate vertical position using precomputed vertical bands to avoid overlap
            let top = 0;
            let parentPhase: Phase | null = null;
            if (isPhase) {
              const phase = item.data as Phase;
              top = verticalLayout.layout[phase.id]?.phaseTop ?? 0;
            } else if (isTask) {
              const task = item.data as Task;
              parentPhase = phases.find((p) => p.tasks.some((t) => t.id === task.id)) || null;
              if (parentPhase) {
                const taskIndex = parentPhase.tasks.findIndex((t) => t.id === task.id);
                const phaseTop = verticalLayout.layout[parentPhase.id]?.phaseTop ?? 0;
                top = phaseTop + verticalLayout.phaseHeight + taskIndex * verticalLayout.taskHeight;
              }
            }

            // Get colors
            const phase = isPhase ? (item.data as Phase) : parentPhase;
            const campaignColor = phase?.color || "#3b82f6";
            
            // Convert hex to RGB for opacity variations
            const hexToRgb = (hex: string) => {
              const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
              return result
                ? {
                    r: parseInt(result[1], 16),
                    g: parseInt(result[2], 16),
                    b: parseInt(result[3], 16),
                  }
                : { r: 59, g: 130, b: 246 };
            };
            
            const rgb = hexToRgb(campaignColor);
            const phaseBgColor = isPhase 
              ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.3)`
              : `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.6)`;
            const phaseBorderColor = campaignColor;

            return (
              <div
                key={itemId}
                className={`absolute rounded-lg cursor-pointer ${isHovered ? "ring-2 ring-white/50" : ""}`}
                style={{
                  transform: `translate3d(${item.x}px, ${top}px, 0)`,
                  width: `${Math.max(60, item.width)}px`,
                  minHeight: isPhase ? 110 : 90,
                  willChange: isDragging || isPinching ? 'transform' : 'auto',
                  transition: isDragging || isPinching ? 'none' : 'transform 0.1s ease-out',
                  backgroundColor: phaseBgColor,
                  border: `2px solid ${phaseBorderColor}`,
                  boxShadow: isPhase ? `0 2px 4px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.2)` : 'none',
                }}
                onMouseEnter={() => setHoveredItem(itemId)}
                onMouseLeave={() => setHoveredItem(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isDragging && !isSelecting && onItemClick) {
                    onItemClick({
                      type: isPhase ? "phase" : "task",
                      data: item.data,
                    });
                  }
                }}
              >
                {/* Connecting line for tasks to show grouping */}
                {isTask && parentPhase && (
                  <div
                    className="absolute left-0 top-0 bottom-0 w-1"
                    style={{
                      backgroundColor: campaignColor,
                      transform: 'translateX(-4px)',
                      opacity: 0.5,
                    }}
                  />
                )}
                
                <div className="px-4 py-4 h-full flex items-start overflow-visible relative">
                  <div
                    className={`w-2 h-full rounded ${getStatusColor(
                      (item.data as Phase | Task).status
                    )} mr-3 flex-shrink-0`}
                  />
                  <div className="flex-1 min-w-0">
                    <div
                      className={`font-semibold text-white ${
                        zoomLevel < 5
                          ? "text-[11px]"
                          : zoomLevel < 10
                          ? "text-sm"
                          : "text-sm"
                      }`}
                      style={{
                        color: isPhase ? campaignColor : '#ffffff',
                        lineHeight: 1.3,
                        wordBreak: 'break-word',
                        whiteSpace: 'normal',
                      }}
                    >
                      {isPhase ? (item.data as Phase).name : (item.data as Task).name}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}

