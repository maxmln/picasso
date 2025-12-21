export interface Task {
  id: string;
  name: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  status: "planned" | "in-progress" | "completed" | "blocked";
  assignee?: string;
  dependencies?: string[]; // Task IDs this task depends on
}

export interface Phase {
  id: string;
  name: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  status: "planned" | "in-progress" | "completed" | "blocked";
  tasks: Task[];
  color?: string;
}

export interface Timeline {
  id: string;
  name: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  phases: Phase[];
}

export interface TimeRange {
  start: Date;
  end: Date;
}


