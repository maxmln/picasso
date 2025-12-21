"use client";

import { TimeRange } from "@/types/timeline";

interface TimelineControlsProps {
  zoomLevel: number;
  visibleRange: { start: Date; end: Date } | null;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  onPanLeft: () => void;
  onPanRight: () => void;
  onPanReset: () => void;
  selectedRange: TimeRange | null;
  onClearSelection: () => void;
}

export default function TimelineControls({
  zoomLevel,
  visibleRange,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  onPanLeft,
  onPanRight,
  onPanReset,
  selectedRange,
  onClearSelection,
}: TimelineControlsProps) {
  const formatDateRange = (range: TimeRange) => {
    const start = range.start.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const end = range.end.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    return `${start} - ${end}`;
  };

  return (
    <div className="bg-gray-900 border-b border-gray-800 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Zoom controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={onZoomOut}
            className="px-3 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
            title="Zoom Out"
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
                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM13.5 10.5H6"
              />
            </svg>
          </button>
          <button
            onClick={onZoomIn}
            className="px-3 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
            title="Zoom In"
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
                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6"
              />
            </svg>
          </button>
        </div>

        {/* Pan controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={onPanLeft}
            className="px-3 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
            title="Pan Left"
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
                d="M15.75 19.5L8.25 12l7.5-7.5"
              />
            </svg>
          </button>
          <button
            onClick={onPanReset}
            className="px-3 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
            title="Reset Position"
          >
            Center
          </button>
          <button
            onClick={onPanRight}
            className="px-3 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
            title="Pan Right"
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
                d="M8.25 4.5l7.5 7.5-7.5 7.5"
              />
            </svg>
          </button>
        </div>

        {/* Selected range display */}
        {selectedRange && (
          <div className="flex items-center gap-3 px-4 py-2 bg-blue-500/20 border border-blue-500 rounded-lg">
            <div>
              <div className="text-xs text-gray-400 uppercase">Selected Range</div>
              <div className="text-sm text-white font-semibold">
                {formatDateRange(selectedRange)}
              </div>
            </div>
            <button
              onClick={onClearSelection}
              className="text-gray-400 hover:text-white transition-colors"
              title="Clear Selection"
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
        )}

        {/* Instructions */}
        <div className="text-xs text-gray-400">
          <div>Scroll to zoom • Drag to pan</div>
          <div>Shift+Click to select range</div>
        </div>
      </div>
    </div>
  );
}

