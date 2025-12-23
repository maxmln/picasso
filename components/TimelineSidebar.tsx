"use client";

import { Phase, Task } from "@/types/timeline";
import { useState } from "react";

interface TimelineSidebarProps {
  phases: Phase[];
  onPhasesChange: (phases: Phase[]) => void;
  onItemClick?: (item: { type: "phase" | "task"; data: Phase | Task }) => void;
  collapsed?: boolean;
  onToggle?: () => void;
}

export default function TimelineSidebar({
  phases,
  onPhasesChange,
  onItemClick,
  collapsed = false,
  onToggle,
}: TimelineSidebarProps) {
  const [expandedPhases, setExpandedPhases] = useState<Set<string>>(
    new Set(phases.map((p) => p.id))
  );
  const [editingPhase, setEditingPhase] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<string | null>(null);

  const togglePhaseExpanded = (phaseId: string) => {
    const newExpanded = new Set(expandedPhases);
    if (newExpanded.has(phaseId)) {
      newExpanded.delete(phaseId);
    } else {
      newExpanded.add(phaseId);
    }
    setExpandedPhases(newExpanded);
  };

  const handleAddPhase = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const newPhase: Phase = {
      id: `phase-${Date.now()}`,
      name: "New Campaign",
      description: "",
      startDate: new Date(today),
      endDate: new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      status: "planned",
      color: "#3b82f6",
      tasks: [],
    };
    onPhasesChange([...phases, newPhase]);
    setEditingPhase(newPhase.id);
    setExpandedPhases(new Set([...expandedPhases, newPhase.id]));
  };

  const handleDeletePhase = (phaseId: string) => {
    if (confirm("Are you sure you want to delete this campaign?")) {
      onPhasesChange(phases.filter((p) => p.id !== phaseId));
      const newExpanded = new Set(expandedPhases);
      newExpanded.delete(phaseId);
      setExpandedPhases(newExpanded);
    }
  };

  const handleAddTask = (phaseId: string) => {
    const phase = phases.find((p) => p.id === phaseId);
    if (!phase) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const newTask: Task = {
      id: `task-${Date.now()}`,
      name: "New Activity",
      description: "",
      startDate: new Date(phase.startDate),
      endDate: new Date(phase.startDate.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days
      status: "planned",
    };

    const updatedPhases = phases.map((p) =>
      p.id === phaseId
        ? { ...p, tasks: [...p.tasks, newTask] }
        : p
    );
    onPhasesChange(updatedPhases);
    setEditingTask(newTask.id);
  };

  const handleDeleteTask = (phaseId: string, taskId: string) => {
    if (confirm("Are you sure you want to delete this activity?")) {
      const updatedPhases = phases.map((p) =>
        p.id === phaseId
          ? { ...p, tasks: p.tasks.filter((t) => t.id !== taskId) }
          : p
      );
      onPhasesChange(updatedPhases);
    }
  };

  const handlePhaseNameChange = (phaseId: string, name: string) => {
    const updatedPhases = phases.map((p) =>
      p.id === phaseId ? { ...p, name } : p
    );
    onPhasesChange(updatedPhases);
  };

  const handleTaskNameChange = (phaseId: string, taskId: string, name: string) => {
    const updatedPhases = phases.map((p) =>
      p.id === phaseId
        ? {
            ...p,
            tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, name } : t)),
          }
        : p
    );
    onPhasesChange(updatedPhases);
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      planned: "bg-gray-600",
      "in-progress": "bg-blue-500",
      completed: "bg-green-500",
      blocked: "bg-red-500",
    };
    return colors[status] || "bg-gray-600";
  };

  const totalTasks = phases.reduce((sum, phase) => sum + phase.tasks.length, 0);

  if (collapsed) {
    return (
      <div className="w-14 bg-gray-900 border-r border-gray-800 flex flex-col items-center h-full py-3 gap-4">
        <button
          onClick={onToggle}
          className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 transition-colors"
          title="Expand"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <div className="flex flex-col items-center gap-2">
          <div className="flex flex-col items-center">
            <span className="px-2 py-1 rounded-md bg-gray-800 border border-gray-700 text-[11px] font-semibold text-white">
              {phases.length}
            </span>
            <span className="text-[10px] text-gray-500 mt-0.5">Campaigns</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="px-2 py-1 rounded-md bg-gray-800 border border-gray-700 text-[11px] font-semibold text-white">
              {totalTasks}
            </span>
            <span className="text-[10px] text-gray-500 mt-0.5">Activities</span>
          </div>
        </div>

        <button
          onClick={handleAddPhase}
          className="p-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors mt-auto mb-2"
          title="Add Campaign"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div className="w-80 bg-gray-900 border-r border-gray-800 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-800 flex-shrink-0">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={onToggle}
              className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 transition-colors"
              title="Collapse"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h2 className="text-lg font-semibold text-white">Campaigns</h2>
          </div>
          <button
            onClick={handleAddPhase}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors flex items-center gap-1"
            title="Add Campaign"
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
                d="M12 4.5v15m7.5-7.5h-15"
              />
            </svg>
            Add
          </button>
        </div>
      </div>

      {/* Phases List - Scrollable */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-0">
        {phases.length === 0 ? (
          <div className="p-6 text-center text-gray-400 text-sm">
            No campaigns yet. Click "Add" to create one.
          </div>
        ) : (
          <div className="p-2">
            {phases.map((phase) => (
              <div
                key={phase.id}
                className="mb-2 bg-gray-800 rounded-lg border border-gray-700"
              >
                {/* Phase Header */}
                <div className="p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <button
                        onClick={() => togglePhaseExpanded(phase.id)}
                        className="text-gray-400 hover:text-white transition-colors flex-shrink-0"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                          className={`w-4 h-4 transition-transform ${
                            expandedPhases.has(phase.id) ? "rotate-90" : ""
                          }`}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M8.25 4.5l7.5 7.5-7.5 7.5"
                          />
                        </svg>
                      </button>
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: phase.color }}
                      />
                      {editingPhase === phase.id ? (
                        <input
                          type="text"
                          value={phase.name}
                          onChange={(e) =>
                            handlePhaseNameChange(phase.id, e.target.value)
                          }
                          onBlur={() => setEditingPhase(null)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              setEditingPhase(null);
                            }
                          }}
                          className="flex-1 bg-gray-700 text-white text-sm px-2 py-1 rounded border border-gray-600 focus:outline-none focus:border-blue-500"
                          autoFocus
                        />
                      ) : (
                        <button
                          onClick={() => {
                            setEditingPhase(phase.id);
                            onItemClick?.({ type: "phase", data: phase });
                          }}
                          className="flex-1 text-left text-white text-sm font-medium hover:text-blue-400 transition-colors truncate"
                        >
                          {phase.name}
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <span
                        className={`w-2 h-2 rounded-full ${getStatusColor(
                          phase.status
                        )}`}
                        title={phase.status}
                      />
                      <button
                        onClick={() => handleAddTask(phase.id)}
                        className="text-gray-400 hover:text-blue-400 transition-colors p-1"
                        title="Add Activity"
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
                            d="M12 4.5v15m7.5-7.5h-15"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeletePhase(phase.id)}
                        className="text-gray-400 hover:text-red-400 transition-colors p-1"
                        title="Delete Campaign"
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
                            d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Tasks List */}
                {expandedPhases.has(phase.id) && (
                  <div className="px-3 pb-2 space-y-1">
                    {phase.tasks.length === 0 ? (
                      <div className="text-xs text-gray-500 px-4 py-2">
                        No activities yet
                      </div>
                    ) : (
                      phase.tasks.map((task) => (
                        <div
                          key={task.id}
                          className="flex items-center justify-between gap-2 p-2 bg-gray-700/50 rounded hover:bg-gray-700 transition-colors"
                        >
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${getStatusColor(
                                task.status
                              )} flex-shrink-0`}
                            />
                            {editingTask === task.id ? (
                              <input
                                type="text"
                                value={task.name}
                                onChange={(e) =>
                                  handleTaskNameChange(
                                    phase.id,
                                    task.id,
                                    e.target.value
                                  )
                                }
                                onBlur={() => setEditingTask(null)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    setEditingTask(null);
                                  }
                                }}
                                className="flex-1 bg-gray-600 text-white text-xs px-2 py-1 rounded border border-gray-500 focus:outline-none focus:border-blue-500"
                                autoFocus
                              />
                            ) : (
                              <button
                                onClick={() => {
                                  setEditingTask(task.id);
                                  onItemClick?.({ type: "task", data: task });
                                }}
                                className="flex-1 text-left text-gray-300 text-xs hover:text-white transition-colors truncate"
                              >
                                {task.name}
                              </button>
                            )}
                          </div>
                          <button
                            onClick={() => handleDeleteTask(phase.id, task.id)}
                            className="text-gray-500 hover:text-red-400 transition-colors p-1 flex-shrink-0"
                            title="Delete Activity"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={2}
                              stroke="currentColor"
                              className="w-3 h-3"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                              />
                            </svg>
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

