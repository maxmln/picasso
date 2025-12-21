"use client";

import { Phase, Task, TimeRange } from "@/types/timeline";

interface TimelineDetailsProps {
  phases: Phase[];
  selectedRange: TimeRange | null;
}

export default function TimelineDetails({ phases, selectedRange }: TimelineDetailsProps) {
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

  if (!selectedRange) {
    return (
      <div className="w-80 bg-gray-900 border-l border-gray-800 p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Timeline Overview</h3>
        <p className="text-gray-400 text-sm">
          Select a time range on the timeline to see phases and tasks for that period.
        </p>
        <div className="mt-6 space-y-4">
          <div>
            <div className="text-sm font-semibold text-gray-400 mb-2">Total Phases</div>
            <div className="text-2xl font-bold text-white">{phases.length}</div>
          </div>
          <div>
            <div className="text-sm font-semibold text-gray-400 mb-2">Total Tasks</div>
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

        {/* Phases in range */}
        {phasesInRange.length > 0 && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-400 uppercase mb-3">
              Phases ({phasesInRange.length})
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

        {/* Tasks in range */}
        {tasksInRange.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-400 uppercase mb-3">
              Tasks ({tasksInRange.length})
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
              No phases or tasks found in the selected time range.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}


