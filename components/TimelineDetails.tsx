"use client";

import { Phase, Task, TimeRange } from "@/types/timeline";

interface TimelineDetailsProps {
  phases: Phase[];
  selectedRange: TimeRange | null;
  selectedItem: { type: "phase" | "task"; data: Phase | Task } | null;
  onCloseItem: () => void;
}

export default function TimelineDetails({ phases, selectedRange, selectedItem, onCloseItem }: TimelineDetailsProps) {
  // Filter phases and tasks within selected range
  const getItemsInRange = () => {
    if (!selectedRange) return { phases: [], tasks: [] };

    const phasesInRange: Phase[] = [];
    const tasksInRange: Task[] = [];

    phases.forEach((phase) => {
      const phaseStart = phase.startDate.getTime();
      const phaseEnd = phase.endDate.getTime();
      const rangeStart = selectedRange.start.getTime();
      const rangeEnd = selectedRange.end.getTime();

      // Check if phase overlaps with range
      if (phaseStart <= rangeEnd && phaseEnd >= rangeStart) {
        phasesInRange.push(phase);

        // Check tasks in this phase
        phase.tasks.forEach((task) => {
          const taskStart = task.startDate.getTime();
          const taskEnd = task.endDate.getTime();
          if (taskStart <= rangeEnd && taskEnd >= rangeStart) {
            tasksInRange.push(task);
          }
        });
      }
    });

    return { phases: phasesInRange, tasks: tasksInRange };
  };

  const { phases: phasesInRange, tasks: tasksInRange } = getItemsInRange();

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      planned: "bg-gray-600",
      "in-progress": "bg-blue-500",
      completed: "bg-green-500",
      blocked: "bg-red-500",
    };
    return colors[status] || "bg-gray-600";
  };

  const getStatusLabel = (status: string) => {
    return status
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // Show item details if an item is selected
  if (selectedItem) {
    const item = selectedItem.data;
    const isPhase = selectedItem.type === "phase";
    const phase = isPhase ? (item as Phase) : phases.find(p => p.tasks.some(t => t.id === (item as Task).id));
    
    return (
      <div 
        className="w-96 bg-gray-900 border-l border-gray-800 overflow-y-auto"
        style={{
          animation: 'slideInRight 0.3s ease-out',
        }}
      >
        <div className="p-6">
          {/* Header with close button */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="text-xs text-gray-400 uppercase mb-1">
                {isPhase ? "Campaign" : "Activity"}
              </div>
              <h3 className="text-xl font-bold text-white">{item.name}</h3>
            </div>
            <button
              onClick={onCloseItem}
              className="text-gray-400 hover:text-white transition-colors p-1"
              title="Close"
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

          {/* Status badge */}
          <div className="mb-6">
            <span
              className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                item.status
              )} text-white`}
            >
              {getStatusLabel(item.status)}
            </span>
          </div>

          {/* Description */}
          {item.description && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">Description</h4>
              <p className="text-sm text-gray-300 leading-relaxed">{item.description}</p>
            </div>
          )}

          {/* Dates */}
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">Timeline</h4>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Start Date</span>
                <span className="text-white font-medium">
                  {item.startDate.toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">End Date</span>
                <span className="text-white font-medium">
                  {item.endDate.toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm pt-2 border-t border-gray-700">
                <span className="text-gray-400">Duration</span>
                <span className="text-white font-medium">
                  {Math.ceil((item.endDate.getTime() - item.startDate.getTime()) / (1000 * 60 * 60 * 24))} days
                </span>
              </div>
            </div>
          </div>

          {/* Assignee (for tasks) */}
          {!isPhase && (item as Task).assignee && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">Assignee</h4>
              <p className="text-sm text-white">{(item as Task).assignee}</p>
            </div>
          )}

          {/* Parent campaign (for tasks) */}
          {!isPhase && phase && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-400 uppercase mb-2">Campaign</h4>
              <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
                <p className="text-sm font-medium text-white">{phase.name}</p>
                {phase.description && (
                  <p className="text-xs text-gray-400 mt-1">{phase.description}</p>
                )}
              </div>
            </div>
          )}

          {/* Tasks (for phases/campaigns) */}
          {isPhase && (item as Phase).tasks.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-400 uppercase mb-3">
                Activities ({(item as Phase).tasks.length})
              </h4>
              <div className="space-y-2">
                {(item as Phase).tasks.map((task) => (
                  <div
                    key={task.id}
                    className="bg-gray-800 rounded-lg p-3 border border-gray-700"
                  >
                    <div className="flex items-start justify-between mb-1">
                      <h6 className="font-medium text-white text-sm">{task.name}</h6>
                      <span
                        className={`w-2 h-2 rounded-full ${getStatusColor(task.status)}`}
                      />
                    </div>
                    {task.description && (
                      <p className="text-xs text-gray-400 mb-2">{task.description}</p>
                    )}
                    {task.assignee && (
                      <div className="text-xs text-gray-500 mb-1">Assignee: {task.assignee}</div>
                    )}
                    <div className="text-xs text-gray-500">
                      {task.startDate.toLocaleDateString()} - {task.endDate.toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Show overview if no item is selected
  if (!selectedRange) {
    return (
      <div className="w-80 bg-gray-900 border-l border-gray-800 p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Campaign Overview</h3>
        <p className="text-gray-400 text-sm">
          Click on a campaign or activity to view details, or select a time range to see items in that period.
        </p>
        <div className="mt-6 space-y-4">
          <div>
            <div className="text-sm font-semibold text-gray-400 mb-2">Total Campaigns</div>
            <div className="text-2xl font-bold text-white">{phases.length}</div>
          </div>
          <div>
            <div className="text-sm font-semibold text-gray-400 mb-2">Total Activities</div>
            <div className="text-2xl font-bold text-white">
              {phases.reduce((sum, phase) => sum + phase.tasks.length, 0)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-80 bg-gray-900 border-l border-gray-800 overflow-y-auto">
      <div className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-white mb-2">Selected Range</h3>
          <div className="text-sm text-gray-400">
            {selectedRange.start.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}{" "}
            -{" "}
            {selectedRange.end.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        </div>

        {/* Campaigns in range */}
        {phasesInRange.length > 0 && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-400 uppercase mb-3">
              Campaigns ({phasesInRange.length})
            </h4>
            <div className="space-y-3">
              {phasesInRange.map((phase) => (
                <div
                  key={phase.id}
                  className="bg-gray-800 rounded-lg p-4 border border-gray-700"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h5 className="font-semibold text-white">{phase.name}</h5>
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(
                        phase.status
                      )} text-white`}
                    >
                      {getStatusLabel(phase.status)}
                    </span>
                  </div>
                  {phase.description && (
                    <p className="text-sm text-gray-400 mb-3">{phase.description}</p>
                  )}
                  <div className="text-xs text-gray-500">
                    {phase.startDate.toLocaleDateString()} -{" "}
                    {phase.endDate.toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Activities in range */}
        {tasksInRange.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-400 uppercase mb-3">
              Activities ({tasksInRange.length})
            </h4>
            <div className="space-y-2">
              {tasksInRange.map((task) => (
                <div
                  key={task.id}
                  className="bg-gray-800 rounded-lg p-3 border border-gray-700"
                >
                  <div className="flex items-start justify-between mb-1">
                    <h6 className="font-medium text-white text-sm">{task.name}</h6>
                    <span
                      className={`w-2 h-2 rounded-full ${getStatusColor(task.status)}`}
                    />
                  </div>
                  {task.description && (
                    <p className="text-xs text-gray-400 mb-2">{task.description}</p>
                  )}
                  {task.assignee && (
                    <div className="text-xs text-gray-500 mb-1">Assignee: {task.assignee}</div>
                  )}
                  <div className="text-xs text-gray-500">
                    {task.startDate.toLocaleDateString()} - {task.endDate.toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {phasesInRange.length === 0 && tasksInRange.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-400 text-sm">
              No campaigns or activities found in the selected time range.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}


