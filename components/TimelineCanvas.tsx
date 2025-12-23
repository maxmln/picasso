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
  selectedItem?: { type: "phase" | "task"; data: Phase | Task } | null;
  onCanvasClick?: () => void;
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
  selectedItem,
  onCanvasClick,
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
  const [headerWidth, setHeaderWidth] = useState<number>(1200);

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

  // Convert date to pixel position without pan (for header)
  const dateToPixelBase = useCallback(
    (date: Date) => {
      const daysFromStart = (date.getTime() - timelineStart.getTime()) / (24 * 60 * 60 * 1000);
      return daysFromStart * pixelsPerDay;
    },
    [timelineStart, pixelsPerDay]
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

  // Convert pixel (no pan) to date
  const pixelToDateBase = useCallback(
    (pixel: number) => {
      const daysFromStart = pixel / pixelsPerDay;
      return new Date(timelineStart.getTime() + daysFromStart * 24 * 60 * 60 * 1000);
    },
    [timelineStart, pixelsPerDay]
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

  // Get visible items - only tasks (phase boxes removed)
  const visibleItems = useMemo(() => {
    const items: Array<{
      type: "task";
      data: Task;
      x: number;
      width: number;
      phaseId: string;
    }> = [];

    phases.forEach((phase) => {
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
  }, [phases, dateToPixel]);

  // Global lane packing (no swimlanes): pack tasks into vertical lanes based on overlap
  const packedItems = useMemo(() => {
    const itemsWithWidth = visibleItems.map((item) => ({
      ...item,
      effWidth: Math.max(40, item.width),
    }));

    const sorted = [...itemsWithWidth].sort((a, b) => a.x - b.x);
    const lanes: Array<typeof itemsWithWidth> = [];

    sorted.forEach((item) => {
      const itemStart = item.x;
      const itemEnd = item.x + (item as any).effWidth;
      let laneIndex = 0;
      while (true) {
        const lane = lanes[laneIndex];
        const overlaps = lane?.some((l) => {
          const lStart = l.x;
          const lEnd = l.x + (l as any).effWidth;
          return itemStart < lEnd && itemEnd > lStart;
        });
        if (!overlaps) {
          if (!lanes[laneIndex]) lanes[laneIndex] = [];
          lanes[laneIndex].push(item as any);
          (item as any).lane = laneIndex;
          break;
        }
        laneIndex += 1;
      }
    });

    const laneCount = lanes.length || 1;
    return {
      items: sorted as Array<(typeof itemsWithWidth)[number] & { lane: number }>,
      laneCount,
    };
  }, [visibleItems]);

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

  // Generate time markers (base positions, no pan). Regenerate based on visible range for infinite scrolling.
  const timeMarkers = useMemo(() => {
    const markers: Array<{ x: number; isMajor: boolean; date: Date }> = [];
    const canvasWidth = canvasRef.current?.clientWidth || 1200;
    const buffer = canvasWidth * 2; // Larger buffer for infinite scrolling
    
    // Calculate visible date range (accounts for panOffset)
    const visibleStartPixel = -buffer;
    const visibleEndPixel = canvasWidth + buffer;
    const visibleStartDate = pixelToDate(visibleStartPixel);
    const visibleEndDate = pixelToDate(visibleEndPixel);
    
    // Minimum spacing between markers in pixels (to avoid clutter)
    const minMarkerSpacing = 40;
    
    // Strategy: always show months, and exactly 3 week markers between months.
    // Do not add extra markers when zooming in (no days/hours).
    const showMonths = true;
    const showWeeks = true;
    const showDays = false;
    const showHours = false;

    // Helper to add marker if it's spaced properly
    const addMarker = (date: Date, isMajor: boolean) => {
      // Use base position (without pan) for marker x, then translate with panOffset in render
      const x = dateToPixelBase(date);
      
      // Check if marker date is within buffered visible range
      if (date >= visibleStartDate && date <= visibleEndDate) {
        // Check minimum spacing from last marker
        if (markers.length === 0 || Math.abs(x - markers[markers.length - 1].x) >= minMarkerSpacing) {
          markers.push({ x, isMajor, date: new Date(date) });
          return true;
        }
      }
      return false;
    };

    // Extend range for infinite scrolling - generate months before and after visible range
    const extendedStart = new Date(visibleStartDate);
    extendedStart.setMonth(extendedStart.getMonth() - 2); // 2 months before
    extendedStart.setDate(1);
    extendedStart.setHours(0, 0, 0, 0);
    
    const extendedEnd = new Date(visibleEndDate);
    extendedEnd.setMonth(extendedEnd.getMonth() + 2); // 2 months after
    extendedEnd.setDate(1);
    extendedEnd.setHours(0, 0, 0, 0);
    
    // Generate month boundaries (major markers) - infinite scrolling
    if (showMonths) {
      const monthStart = new Date(extendedStart);
      monthStart.setDate(1); // First day of month
      
      for (let d = new Date(monthStart); d <= extendedEnd; ) {
        addMarker(d, true);
        // Move to next month
        d.setMonth(d.getMonth() + 1);
      }
    }
    
    // Generate week boundaries (major if no months, minor if months shown)
    // Only show 3 week markers between consecutive months
    if (showWeeks && showMonths) {
      // Get all month boundaries in extended range
      const monthBoundaries: Date[] = [];
      const monthStart = new Date(extendedStart);
      monthStart.setDate(1);
      for (let d = new Date(monthStart); d <= extendedEnd; ) {
        monthBoundaries.push(new Date(d));
        d.setMonth(d.getMonth() + 1);
      }
      
      // For each pair of consecutive months, add 3 week markers
      for (let i = 0; i < monthBoundaries.length - 1; i++) {
        const monthStartDate = new Date(monthBoundaries[i]);
        const monthEndDate = new Date(monthBoundaries[i + 1]);
        
        // Find the first Monday after the month start
        let weekDate = new Date(monthStartDate);
        const dayOfWeek = weekDate.getDay();
        const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
        weekDate.setDate(weekDate.getDate() + daysToMonday);
        weekDate.setHours(0, 0, 0, 0);
        
        // Add exactly 3 week markers between months
        let weekCount = 0;
        while (weekDate < monthEndDate && weekCount < 3) {
        const x = dateToPixelBase(weekDate);
          const tooClose = markers.some(m => Math.abs(m.x - x) < minMarkerSpacing);
          if (!tooClose) {
            addMarker(weekDate, false); // Minor markers between months
          }
          weekDate.setDate(weekDate.getDate() + 7); // Next week
          weekCount += 1;
        }
      }
    } else if (showWeeks && !showMonths) {
      // If no months shown, show weeks normally
      const weekStart = new Date(extendedStart);
      const dayOfWeek = weekStart.getDay();
      const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
      weekStart.setDate(weekStart.getDate() + daysToMonday);
      weekStart.setHours(0, 0, 0, 0);
      
      for (let d = new Date(weekStart); d <= extendedEnd; ) {
        const x = dateToPixelBase(d);
        const tooClose = markers.some(m => Math.abs(m.x - x) < minMarkerSpacing);
        if (!tooClose) {
          addMarker(d, true); // Major if no months
        }
        d.setDate(d.getDate() + 7);
      }
    }
    
    // Generate day boundaries
    if (showDays) {
      const dayStart = new Date(extendedStart);
      dayStart.setHours(0, 0, 0, 0);
      
      for (let d = new Date(dayStart); d <= extendedEnd; ) {
        const x = dateToPixelBase(d);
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
      const hourStart = new Date(extendedStart);
      hourStart.setMinutes(0, 0, 0);
      
      for (let d = new Date(hourStart); d <= extendedEnd; ) {
        const x = dateToPixelBase(d);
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
  }, [zoomLevel, panOffset, dateToPixelBase, dateToPixel, pixelToDate]);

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
      onClick={() => {
        if (!isDragging && !isSelecting) {
          onCanvasClick?.();
        }
      }}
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
          visibleRange ? "top-6 h-14" : "top-0 h-14"
        }`}
        style={{
          contain: "layout style paint",
          willChange: "transform",
          overflow: "hidden",
          backgroundImage:
            "linear-gradient(180deg, rgba(17,24,39,0.85) 0%, rgba(17,24,39,0.65) 100%)",
        }}
      >
        {/* Soft edge fades */}
        <div className="absolute left-0 top-0 bottom-0 w-10 pointer-events-none" style={{background: "linear-gradient(90deg, rgba(17,24,39,0.95), rgba(17,24,39,0))"}} />
        <div className="absolute right-0 top-0 bottom-0 w-10 pointer-events-none" style={{background: "linear-gradient(270deg, rgba(17,24,39,0.95), rgba(17,24,39,0))"}} />

        {/* Timeline ruler line */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-500" />
        
        <div
          className="absolute top-0 bottom-0"
          style={{
            transform: `translate3d(${panOffset}px, 0, 0)`,
            willChange: "transform",
          }}
        >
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

          // Track months and years for subtle indicators
          let lastMonth = -1;
          let lastYear = -1;
          const monthYearLabels: Array<{ x: number; month: number; year: number; date: Date }> = [];
          const yearLabels: Array<{ x: number; year: number; date: Date }> = [];

          // Identify where months and years change
          markersWithLabels.forEach((marker) => {
            const date = marker.date;
            const month = date.getMonth();
            const year = date.getFullYear();
            
            // Check if year changed
            if (year !== lastYear) {
              monthYearLabels.push({ x: marker.x, month, year, date: new Date(date) });
              yearLabels.push({ x: marker.x, year, date: new Date(date) });
              lastYear = year;
              lastMonth = month;
            }
            // Check if month changed (and year hasn't changed)
            else if (month !== lastMonth) {
              monthYearLabels.push({ x: marker.x, month, year, date: new Date(date) });
              lastMonth = month;
            }
          });

          // Safety check: limit rendering to prevent crashes
          const markersToRender = timeMarkers.length > 1000 
            ? timeMarkers.filter((m) => m.isMajor).slice(0, 500)
            : timeMarkers;

          // Only label major markers (months) for clarity
          return (
            <>
              {/* Year Indicators (top row) */}
              {yearLabels.map((label, idx) => (
                <div
                  key={`year-${idx}`}
                  className="absolute pointer-events-none"
                  style={{
                    transform: `translate3d(${label.x}px, 2px, 0)`,
                    willChange: 'transform',
                    zIndex: 25,
                  }}
                >
                  <span className="px-1.5 py-0.5 text-[9px] font-semibold text-gray-300 tracking-widest uppercase bg-gray-800/60 border border-gray-700/50 rounded-full shadow-sm">
                    {label.year}
                  </span>
                </div>
              ))}

              {/* Month Indicators (with vertical dash) */}
              {monthYearLabels.map((label, idx) => {
                const monthName = label.date.toLocaleDateString("en-US", { month: "short" });
                const year = label.year;
                const isYearChange = idx === 0 || monthYearLabels[idx - 1].year !== year;
                
                return (
                  <div
                    key={`month-year-${idx}`}
                    className="absolute pointer-events-none"
                    style={{
                      transform: `translate3d(${label.x}px, 0, 0)`,
                      willChange: 'transform',
                      zIndex: 22,
                    }}
                  >
                    <div
                      className={`absolute flex flex-col items-center ${
                        isYearChange ? 'top-4' : 'top-2'
                      }`}
                      style={{
                        transform: 'translateX(-50%)',
                      }}
                    >
                      <span className={`text-[10px] font-semibold ${
                        isYearChange 
                          ? 'text-gray-100' 
                          : 'text-gray-200'
                      } tracking-wide`}>
                        {monthName}
                      </span>
                      <span className="mt-0.5 w-[2px] h-7 bg-gray-300/80 rounded-full shadow-sm" />
                    </div>
                  </div>
                );
              })}

              {/* Date markers */}
              {markersToRender.map((marker, idx) => {
                const showLabel = marker.isMajor && markersWithLabels.some(m => m.x === marker.x && m.date.getTime() === marker.date.getTime());
                const date = marker.date;
                const isMonthStart = date.getDate() === 1;
                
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
                          ? isMonthStart
                            ? "w-0.5 h-8 bg-gray-200"
                            : "w-0.5 h-6 bg-gray-300"
                          : "w-px h-2 bg-gray-600/60"
                      }`}
                      style={{
                        opacity: marker.isMajor ? 0.6 : 0.35,
                      }}
                    />
                    {/* Date label - only show major markers with spacing */}
                    {showLabel && (
                      <div 
                        className="absolute bottom-0 text-[10px] text-gray-400 font-light whitespace-nowrap"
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
              })}
            </>
          );
        })()}
        </div>
        
      </div>

      {/* Timeline items area */}
      <div
        className="absolute left-0 right-0 bottom-0"
        style={{
          top: visibleRange ? '72px' : '48px',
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
            minHeight: `${packedItems.laneCount * 60 + 80}px`,
            paddingTop: "20px",
            contain: "layout style paint",
            willChange: isDragging || isPinching ? "contents" : "auto",
          }}
        >
          {packedItems.items.map((item, idx) => {
            const isPhase = false;
            const isTask = true;
            const itemId = `task-${(item.data as Task).id}`;
            const isHovered = hoveredItem === itemId;
            const isSelected = selectedItem && (
              (selectedItem.type === "task" && (selectedItem.data as Task).id === (item.data as Task).id) ||
              (selectedItem.type === "phase" && (selectedItem.data as Phase).id === (item.data as Phase).id)
            );

            // Global lane-based vertical position
            const top = (item as any).lane * 60;
            const parentPhase = phases.find((p) => p.tasks.some((t) => t.id === (item.data as Task).id)) || null;

            // Get colors
            const phase = parentPhase;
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
                className={`absolute rounded-lg cursor-pointer ${
                  isSelected 
                    ? "ring-4 ring-blue-400 ring-offset-2 ring-offset-gray-950" 
                    : isHovered 
                    ? "ring-2 ring-white/70" 
                    : ""
                }`}
                style={{
                  transform: `translate3d(${item.x}px, ${top}px, 0)`,
                  width: `${(item as any).effWidth}px`,
                  height: '50px',
                  willChange: isDragging || isPinching ? 'transform' : 'auto',
                  transition: isDragging || isPinching ? 'none' : 'all 0.2s ease-out',
                  backgroundColor: isSelected 
                    ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.8)` 
                    : isHovered 
                    ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${isPhase ? 0.4 : 0.7})` 
                    : phaseBgColor,
                  border: `2px solid ${
                    isSelected 
                      ? '#60a5fa' 
                      : isHovered 
                      ? `rgba(${Math.min(255, rgb.r + 30)}, ${Math.min(255, rgb.g + 30)}, ${Math.min(255, rgb.b + 30)}, 0.9)` 
                      : phaseBorderColor
                  }`,
                  boxShadow: isSelected 
                    ? `0 0 0 2px rgba(96, 165, 250, 0.3), 0 4px 12px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.4)` 
                    : isHovered
                    ? `0 2px 8px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)`
                    : isPhase 
                    ? `0 2px 4px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.2)` 
                    : 'none',
                  zIndex: isSelected ? 20 : isHovered ? 10 : 1,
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
                <div className="px-3 py-2 h-full flex items-center overflow-hidden relative">
                  <div className="flex-1 min-w-0 overflow-hidden">
                    <div
                      className="font-semibold text-white text-xs truncate"
                      style={{
                        color: isPhase ? campaignColor : '#ffffff',
                        lineHeight: 1.2,
                      }}
                      title={isPhase ? (item.data as Phase).name : (item.data as Task).name}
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

